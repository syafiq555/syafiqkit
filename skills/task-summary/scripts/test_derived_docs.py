"""Run: python3 -I test_derived_docs.py"""
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent


class DerivedDocs(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.top = Path(self.tmp.name).resolve()
        self.repo = self.top / "my repo"
        self.repo.mkdir()
        subprocess.run(["git", "init", "-q", str(self.repo)], check=True)

    def tearDown(self):
        self.tmp.cleanup()

    def put(self, path, text, base=None):
        target = (base or self.repo) / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text + "\n", encoding="utf-8")

    def run_script(self, *args, name="derived_docs.py"):
        done = subprocess.run([sys.executable, "-I", str(HERE / name), *map(str, args)], capture_output=True, text=True)
        return done.returncode, done.stdout + done.stderr

    def search(self, *terms):
        return self.run_script(self.repo, *terms)[1]

    def test_planned_line_is_found_from_a_longer_name(self):
        self.put("docs/sub/ARCHITECTURE.md", "| `Integrations/Jodoo` | Push client | Planned |")
        self.assertIn("NOT-BUILT docs/sub/ARCHITECTURE.md:1", self.search("Jodoo nightly sync"))

    def test_rarest_word_finds_the_old_rule(self):
        self.put(".claude/agents/a.md", "New MAs start unentitled")
        self.assertIn(".claude/agents/a.md:1", self.search("not entitled"))

    def test_month_matches_only_months(self):
        self.put("docs/PRD.md", "Smart market decided\nlive 18 Nov 2026\nfrom 1 Sept 2027")
        self.assertIn("'March': 0 lines", self.search("March"))
        self.assertIn("docs/PRD.md:2", self.search("18 November"))
        self.assertIn("docs/PRD.md:3", self.search("1 September"))

    def test_linked_folders_nested_links_and_loops(self):
        self.put("deep/x", "", self.top / "shared")
        self.put("ARCHITECTURE.md", "Foo planned", self.top / "far")
        self.put("real/agents/b.md", "Foo old rule")
        (self.repo / "docs").mkdir()
        (self.repo / ".claude").mkdir()
        os.symlink(self.top / "shared", self.repo / "docs/shared")
        os.symlink(self.top / "far", self.top / "shared/deep/more")
        os.symlink(self.repo, self.top / "shared/loop")
        os.symlink("../real/agents", self.repo / ".claude/agents")
        out = self.search("Foo")
        self.assertIn("docs/shared/deep/more/ARCHITECTURE.md:1", out)
        self.assertIn(".claude/agents/b.md:1", out)
        self.assertIn("DERIVED DOCS: 2 files", out)

    def test_unreadable_files_are_named(self):
        self.put("docs/PRD.md", "Foo")
        os.symlink("nowhere", self.repo / "PRD-broken.md")
        out = self.search("Foo")
        self.assertIn("not read: PRD-broken.md", out)
        self.assertIn("docs/PRD.md:1", out)

    def test_ignored_third_party_docs_stay_out(self):
        self.put(".gitignore", "wp/\ndocs/private/")
        self.put("wp/plugin/architecture.md", "Foo")
        self.put("docs/private/PRD.md", "Foo")
        out = self.search("Foo")
        self.assertNotIn("wp/", out)
        self.assertIn("docs/private/PRD.md:1", out)

    def test_nothing_moved_prints_one_line(self):
        self.put("docs/PRD.md", "Foo is planned")
        self.assertEqual(1, len(self.search().strip().splitlines()))

    def test_bad_options_exit_2(self):
        self.put("docs/PRD.md", "Foo")
        for args in (["--also"], ["--also", "nope.md"], ["--bogus"]):
            self.assertEqual(2, self.run_script(self.repo, "Foo", *args)[0])

    def test_checker_lists_unbuilt_lines_and_keeps_its_exit_code(self):
        self.put("tasks/shop/current.md", "# Shop")
        self.put("docs/PRD.md", "Shop is not yet supported\nShop [TBD]\nsee tasks/shop/x planned")
        code, out = self.run_script(self.repo / "tasks/shop", name="doc_contract.py")
        self.assertEqual(1, code)
        self.assertIn("[shop] docs/PRD.md:1", out)
        self.assertNotIn("docs/PRD.md:2", out)
        self.assertNotIn("docs/PRD.md:3", out)


if __name__ == "__main__":
    unittest.main()
