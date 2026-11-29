import importlib.util
import os
import shutil
import subprocess
import tempfile
import unittest

spec = importlib.util.spec_from_file_location("skill_limits", os.path.join(os.path.dirname(__file__), "skill-limits.py"))
skill_limits = importlib.util.module_from_spec(spec)
spec.loader.exec_module(skill_limits)


def exact(tokens):
    return lambda text: (tokens, True)


def estimate(tokens):
    return lambda text: (tokens, False)


def skill(description, extra=""):
    return "---\nname: x\ndescription: " + description + "\n" + extra + "---\n\n# Body\n"


class DescriptionChars(unittest.TestCase):
    def test_plain_value(self):
        self.assertEqual(skill_limits.description_chars(skill("a" * 40)), 40)

    def test_folded_block_joins_lines_with_spaces(self):
        text = "---\nname: x\ndescription: >\n  first line\n  second\n---\n"
        self.assertEqual(skill_limits.description_chars(text), len("first line second"))

    def test_when_to_use_counts_toward_the_cap(self):
        self.assertEqual(skill_limits.description_chars(skill("a" * 10, "when_to_use: " + "b" * 5 + "\n")), 15)

    def test_quoted_value_and_crlf(self):
        text = '﻿---\r\nname: x\r\ndescription: "say \\"hi\\""\r\n---\r\n'
        self.assertEqual(skill_limits.description_chars(text), len('say "hi"'))

    def test_no_frontmatter(self):
        self.assertEqual(skill_limits.description_chars("# Just a doc\n"), 0)


class Report(unittest.TestCase):
    def test_exact_over_the_token_limit(self):
        line, over, unsure = skill_limits.report("a", skill("d"), exact(5300))
        self.assertTrue(over)
        self.assertFalse(unsure)
        self.assertIn("OVER: the last 300 tokens", line)

    def test_exact_near_is_not_over(self):
        line, over, unsure = skill_limits.report("a", skill("d"), exact(4500))
        self.assertFalse(over)
        self.assertIn("near the token limit", line)

    def test_estimate_is_never_over_but_may_be(self):
        line, over, unsure = skill_limits.report("a", skill("d"), estimate(5600))
        self.assertFalse(over)
        self.assertTrue(unsure)
        self.assertIn("~5600/5000", line)
        self.assertIn("may be over", line)

    def test_description_over_the_cap(self):
        line, over, unsure = skill_limits.report("a", skill("a" * 1600), exact(100))
        self.assertTrue(over)
        self.assertIn("description is cut at 1536", line)

    def test_healthy_skill_has_no_notes(self):
        line, over, unsure = skill_limits.report("a", skill("short"), exact(1200))
        self.assertEqual(line, "a: 1200/5000 tokens, description 5/1536")

    def test_description_over_the_listing_share(self):
        line, over, unsure = skill_limits.report("a", skill("a" * 400), exact(100))
        self.assertFalse(over)
        self.assertIn("long: description past 350", line)

    def test_hidden_skill_may_run_long(self):
        line, over, unsure = skill_limits.report("a", skill("a" * 400, "disable-model-invocation: true\n"), exact(100))
        self.assertFalse(over)


class ListingTotal(unittest.TestCase):
    def test_sums_listed_entries_and_skips_hidden(self):
        texts = [skill("a" * 100), skill("b" * 50), skill("c" * 999, "disable-model-invocation: true\n")]
        self.assertEqual(skill_limits.listing_total(texts), (150, 2))

    def test_total_line_flags_over(self):
        self.assertNotIn("OVER", skill_limits.total_line(21000, 60))
        self.assertIn("OVER", skill_limits.total_line(23000, 60))


class Summary(unittest.TestCase):
    def test_nothing_changed(self):
        self.assertEqual(skill_limits.summary(0, 0, 0, True), "No SKILL.md changed in this release.")

    def test_estimates_never_read_as_clean(self):
        text = skill_limits.summary(2, 0, 1, False)
        self.assertIn("estimates", text)
        self.assertIn("1 skill(s) may be over", text)

    def test_over_is_counted(self):
        self.assertTrue(skill_limits.summary(3, 2, 0, True).startswith("2 skill(s) over a limit."))


class ChangedSkills(unittest.TestCase):
    def setUp(self):
        self.root = tempfile.mkdtemp()
        self.run_git("init", "-q")
        self.write("skills/kept/SKILL.md", skill("kept"))
        self.write("skills/edited/SKILL.md", skill("before"))
        self.write("notes/SKILL.md", skill("not a skill folder"))
        self.run_git("add", ".")
        self.run_git("-c", "user.email=t@t", "-c", "user.name=t", "commit", "-qm", "base")

    def tearDown(self):
        shutil.rmtree(self.root)

    def run_git(self, *arguments):
        subprocess.run(["git", *arguments], cwd=self.root, check=True, capture_output=True)

    def write(self, path, text):
        full = os.path.join(self.root, path)
        os.makedirs(os.path.dirname(full), exist_ok=True)
        with open(full, "w", encoding="utf-8") as handle:
            handle.write(text)

    def names(self):
        paths, note = skill_limits.changed_skills(self.root)
        return sorted(os.path.relpath(os.path.realpath(path), os.path.realpath(self.root)) for path in paths), note

    def test_runs_from_a_subfolder_of_the_repo(self):
        self.write("skills/edited/SKILL.md", skill("after"))
        paths, note = skill_limits.changed_skills(os.path.join(self.root, "skills"))
        self.assertEqual([os.path.basename(os.path.dirname(path)) for path in paths], ["edited"])

    def test_edited_and_new_untracked_skills_are_listed_and_unchanged_ones_are_not(self):
        self.write("skills/edited/SKILL.md", skill("after"))
        self.write("skills/brand-new/SKILL.md", skill("new"))
        self.write("notes/SKILL.md", skill("changed but outside skills/"))
        paths, note = self.names()
        self.assertEqual(paths, ["skills/brand-new/SKILL.md", "skills/edited/SKILL.md"])

    def test_nothing_changed(self):
        self.assertEqual(self.names()[0], [])

    def test_outside_a_repo_reports_the_git_failure(self):
        outside = tempfile.mkdtemp()
        try:
            paths, note = skill_limits.changed_skills(outside)
        finally:
            shutil.rmtree(outside)
        self.assertIsNone(paths)
        self.assertIn("Could not list changed skills", note)


if __name__ == "__main__":
    unittest.main()
