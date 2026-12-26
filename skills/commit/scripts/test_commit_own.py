import os
import subprocess
import sys
import tempfile
import unittest

SCRIPT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "commit-own.py")
BASE = "".join(f"line {n}\n" for n in range(1, 21))


class CommitOwn(unittest.TestCase):
    def setUp(self):
        self.folder = tempfile.TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.repo = os.path.join(self.folder.name, "repo")
        os.mkdir(self.repo)
        self.git("init", "-q")
        self.git("config", "user.email", "t@example.com")
        self.git("config", "user.name", "t")
        self.write("shared.txt", BASE)
        self.write("peer.txt", "peer\n")
        self.git("add", "-A")
        self.git("commit", "-q", "-m", "base")

    def git(self, *args):
        return subprocess.run(["git", *args], cwd=self.repo, check=True, capture_output=True, text=True).stdout

    def write(self, name, content):
        with open(os.path.join(self.repo, name), "w") as handle:
            handle.write(content)

    def read(self, name):
        with open(os.path.join(self.repo, name)) as handle:
            return handle.read()

    def run_script(self, *args):
        message = os.path.join(self.folder.name, "msg")
        with open(message, "w") as handle:
            handle.write("mine\n")
        return subprocess.run([sys.executable, SCRIPT, "-F", message, *args], cwd=self.repo, capture_output=True, text=True)

    def patch_of_mine(self):
        self.write("shared.txt", BASE.replace("line 2\n", "line 2 mine\n"))
        path = os.path.join(self.folder.name, "own.patch")
        with open(path, "w") as handle:
            handle.write(self.git("diff", "HEAD", "--", "shared.txt"))
        self.write("shared.txt", self.read("shared.txt").replace("line 19\n", "line 19 peer\n"))
        return path

    def assert_only_mine_committed(self):
        self.assertEqual(self.git("show", "HEAD:shared.txt"), BASE.replace("line 2\n", "line 2 mine\n"))
        self.assertIn("line 19 peer", self.read("shared.txt"))

    def test_leaves_a_peer_hunk_and_staged_work(self):
        patch = self.patch_of_mine()
        self.git("mv", "peer.txt", "moved.txt")
        done = self.run_script("--patch", patch)
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assert_only_mine_committed()
        self.assertEqual(self.git("status", "--porcelain"), "R  peer.txt -> moved.txt\n M shared.txt\n")

    def test_keeps_a_peer_hunk_already_staged(self):
        patch = self.patch_of_mine()
        self.git("add", "shared.txt")
        done = self.run_script("--patch", patch)
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assert_only_mine_committed()
        self.assertEqual(self.git("diff", "--cached", "--stat").count("shared.txt"), 1)
        self.assertNotIn("-line 2 mine", self.git("diff", "--cached"))
        self.assertIn("+line 19 peer", self.git("diff", "--cached"))

    def test_adds_new_and_deleted_files_of_mine(self):
        self.write("new file.txt", "new\n")
        os.remove(os.path.join(self.repo, "peer.txt"))
        done = self.run_script("--add", "new file.txt", "peer.txt")
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertEqual(self.git("ls-tree", "--name-only", "HEAD"), "new file.txt\nshared.txt\n")
        self.assertEqual(self.git("status", "--porcelain"), "")

    def test_dry_run_commits_nothing(self):
        done = self.run_script("--patch", self.patch_of_mine(), "--dry-run")
        self.assertIn("+line 2 mine", done.stdout)
        self.assertNotIn("peer", done.stdout)
        self.assertEqual(self.git("log", "--oneline").count("\n"), 1)


if __name__ == "__main__":
    unittest.main()
