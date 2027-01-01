import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parent / "join_units.py"


class JoinUnits(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name).resolve()
        self.work = self.root / "work"

    def write(self, name, text):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
        return path

    def run_script(self, *args):
        return subprocess.run([sys.executable, "-I", str(SCRIPT), *map(str, args)], capture_output=True, text=True)

    def skill(self):
        return [self.write("demo/SKILL.md", "# Demo {#demo}\n"), self.write("demo/references/a.md", "# A {#a}\n")]

    def join_unchanged(self, files):
        joined = self.run_script("join", self.work, *files)
        self.assertEqual(joined.returncode, 0, joined.stderr)
        shutil.copytree(self.work / "original", self.work / "out", dirs_exist_ok=True)

    def test_untouched_skill_with_references_passes(self):
        self.join_unchanged(self.skill())
        self.assertTrue((self.work / "out/references/a.md").exists())
        result = self.run_script("check", self.work)
        self.assertEqual(result.returncode, 0, result.stdout)
        self.assertNotIn("CHANGED", result.stdout)

    def test_same_named_files_join(self):
        self.join_unchanged([self.write("repo/CLAUDE.md", "root\n"), self.write("repo/hooks/CLAUDE.md", "hooks\n")])
        self.assertIn("SOURCE: hooks/CLAUDE.md", (self.work / "joined.md").read_text())
        self.assertEqual(self.run_script("check", self.work).returncode, 0)

    def test_frontmatter_stays_on_top_and_the_pass_check_accepts_it(self):
        front = "---\nname: demo\n---\n"
        files = [self.write("docs/notes.md", "# A {#a}\n"), self.write("demo/SKILL.md", front + "# Demo {#demo}\n")]
        self.join_unchanged(files)
        joined = (self.work / "joined.md").read_text()
        self.assertTrue(joined.startswith(front + "\n<!-- SOURCE: demo/SKILL.md -->"))
        after = self.write("after.md", front + "# Demo {#demo}\n# A {#a}\n")
        check = SCRIPT.parent / "check_after.py"
        result = subprocess.run([sys.executable, str(check), "--joined", str(self.work / "joined.md"), str(after)],
                                capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_changed_source_fails(self):
        files = self.skill()
        self.join_unchanged(files)
        files[1].write_text("# A {#a}\npeer edit\n")
        result = self.run_script("check", self.work)
        self.assertEqual(result.returncode, 1)
        self.assertIn("CHANGED SINCE JOIN", result.stdout)

    def test_lost_anchor_in_a_reference_fails(self):
        self.join_unchanged(self.skill())
        (self.work / "out/references/a.md").write_text("# A\n")
        result = self.run_script("check", self.work)
        self.assertEqual(result.returncode, 1)
        self.assertIn("LOST ANCHORS: {#a}", result.stdout)

    def test_part_of_a_skill_stops(self):
        result = self.run_script("join", self.work, self.skill()[0])
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("references/a.md", result.stderr)
        self.assertFalse(self.work.exists())

    def test_output_in_the_wrong_folder_fails(self):
        files = self.skill() + [self.write("docs/x.md", "# X\n")]
        self.assertEqual(self.run_script("join", self.work, *files).returncode, 0)
        (self.work / "out/SKILL.md").write_text("# Demo {#demo} {#a}\n")
        result = self.run_script("check", self.work)
        self.assertEqual(result.returncode, 1)
        self.assertIn("WRONG FOLDER", result.stdout)

    def test_new_file_is_marked_with_its_destination(self):
        self.join_unchanged(self.skill())
        (self.work / "out/references/b.md").write_text("# B\n")
        result = self.run_script("check", self.work)
        self.assertEqual(result.returncode, 0, result.stdout)
        self.assertIn(f"{self.root / 'demo/references/b.md'}  (new)", result.stdout)

    def split(self, plan, text):
        self.work.mkdir(parents=True, exist_ok=True)
        (self.work / "original").mkdir(exist_ok=True)
        document = self.write("doc.md", text)
        return self.run_script("split", self.work, document, self.write("plan.json", plan))

    def test_split_rewrites_pointers_and_leaves_code_alone(self):
        text = ("---\nname: demo\n---\n## Start {#start}\n`#2fa` [x](#2fa) `run #2fa` `references/b.md#start`\n"
                "```\n## not {#z}\n#2fa\n```\n## Two {#2fa}\n`#start` `references/b.md#2fa`\n")
        result = self.split('{"SKILL.md": ["start"], "references/b.md": ["2fa"]}', text)
        self.assertEqual(result.returncode, 0, result.stderr)
        first = (self.work / "out/SKILL.md").read_text()
        second = (self.work / "out/references/b.md").read_text()
        self.assertTrue(first.startswith("---\nname: demo\n---\n"))
        self.assertIn("`references/b.md#2fa` [x](references/b.md#2fa) `run #2fa` `#start`", first)
        self.assertIn("```\n## not {#z}\n#2fa\n```", first)
        self.assertIn("`../SKILL.md#start` `#2fa`", second)

    def test_split_refuses_a_plan_that_would_misplace_or_escape(self):
        text = "---\nname: demo\n---\n## Start {#start}\n## Two {#two}\n"
        for plan, said in (('{"references/b.md": ["two"], "SKILL.md": ["start"]}', "SKILL.md first"),
                           ('{"../x.md": ["start"]}', "relative to out/"), ("{}", "plan must be")):
            result = self.split(plan, text)
            self.assertNotEqual(result.returncode, 0)
            self.assertIn(said, result.stderr)

    def test_mistyped_path_leaves_nothing_behind(self):
        result = self.run_script("join", self.work, self.root / "nope.md")
        self.assertIn("no such file", result.stderr)
        self.assertFalse(self.work.exists())


if __name__ == "__main__":
    unittest.main()
