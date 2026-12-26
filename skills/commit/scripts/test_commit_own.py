import os
import subprocess
import sys
import tempfile
import unittest

SCRIPT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "commit-own.py")
BASE = "".join(f"line {n}\n" for n in range(1, 21))
MINE = BASE.replace("line 2\n", "line 2 mine\n")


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
        path = os.path.join(self.repo, name)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w") as handle:
            handle.write(content)

    def read(self, name):
        with open(os.path.join(self.repo, name)) as handle:
            return handle.read()

    def run_script(self, *args):
        message = os.path.join(self.folder.name, "msg")
        with open(message, "w") as handle:
            handle.write("mine\n")
        return subprocess.run([sys.executable, SCRIPT, "-F", message, *args], cwd=self.repo, capture_output=True, text=True)

    def copy_of(self, path="shared.txt"):
        message = subprocess.run([sys.executable, SCRIPT, "--copy", path], cwd=self.repo, check=True, capture_output=True, text=True)
        return message.stdout.strip().split("=", 1)[1]

    def content(self, text, peer_line="line 19"):
        copy = self.copy_of()
        with open(copy, "w") as handle:
            handle.write(text)
        self.write("shared.txt", text.replace(peer_line + "\n", peer_line + " peer\n"))
        return ["--content", f"shared.txt={copy}"]

    def commits(self):
        return self.git("log", "--oneline").count("\n")

    def test_leaves_a_peer_line_and_staged_work(self):
        args = self.content(MINE)
        self.git("mv", "peer.txt", "moved.txt")
        done = self.run_script(*args)
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertEqual(self.git("show", "HEAD:shared.txt"), MINE)
        self.assertEqual(self.git("status", "--porcelain"), "R  peer.txt -> moved.txt\n M shared.txt\n")

    def test_takes_a_line_right_next_to_the_peers(self):
        done = self.run_script(*self.content(MINE, peer_line="line 3"))
        self.assertEqual(done.returncode, 0, done.stdout + done.stderr)
        self.assertEqual(self.git("show", "HEAD:shared.txt"), MINE)
        self.assertIn("line 3 peer", self.read("shared.txt"))

    def test_keeps_a_peer_line_already_staged_without_a_false_alarm(self):
        args = self.content(MINE, peer_line="line 3")
        self.git("add", "shared.txt")
        done = self.run_script(*args)
        self.assertEqual(done.returncode, 0, done.stdout + done.stderr)
        self.assertIn("+line 3 peer", self.git("diff", "--cached"))
        self.assertNotIn("-line 2 mine", self.git("diff", "--cached"))

    def test_adds_new_and_deleted_files_of_mine(self):
        self.write("new [1] file.txt", "new\n")
        os.remove(os.path.join(self.repo, "peer.txt"))
        done = self.run_script("--add", "new [1] file.txt", "peer.txt")
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertEqual(self.git("ls-tree", "--name-only", "HEAD"), "new [1] file.txt\nshared.txt\n")
        self.assertEqual(self.git("status", "--porcelain"), "")

    def test_refuses_a_folder_and_a_shared_file_given_whole(self):
        self.write("d/mine.txt", "a\n")
        self.assertNotEqual(self.run_script("--add", "d").returncode, 0)
        self.assertNotEqual(self.run_script(*self.content(MINE), "--add", "shared.txt").returncode, 0)
        self.assertEqual(self.commits(), 1)

    def test_says_so_when_a_hook_widens_the_commit(self):
        hook = os.path.join(self.repo, ".git", "hooks", "pre-commit")
        with open(hook, "w") as handle:
            handle.write("#!/bin/sh\necho made > gen.txt\ngit add gen.txt\n")
        os.chmod(hook, 0o755)
        done = self.run_script(*self.content(MINE))
        self.assertEqual(done.returncode, 2, done.stdout + done.stderr)
        self.assertIn("gen.txt", done.stdout)
        self.assertEqual(self.git("diff", "--cached"), "")

    def test_reports_a_commit_that_landed_while_the_index_is_locked(self):
        args = self.content(MINE)
        open(os.path.join(self.repo, ".git", "index.lock"), "w").close()
        done = self.run_script(*args)
        self.assertEqual(done.returncode, 2, done.stdout + done.stderr)
        self.assertIn("COMMITTED", done.stdout)
        self.assertEqual(self.commits(), 2)

    def test_refuses_a_copy_older_than_the_last_commit(self):
        args = self.content(MINE)
        self.git("commit", "-q", "-am", "peer")
        done = self.run_script(*args)
        self.assertEqual(done.returncode, 1, done.stdout + done.stderr)
        self.assertIn("committed since your copy", done.stderr)
        self.assertEqual(self.commits(), 2)

    def test_refuses_a_path_that_is_not_the_copied_file(self):
        copy = self.copy_of()
        self.assertEqual(self.run_script("--content", f"sub/shared.txt={copy}").returncode, 1)
        self.assertEqual(self.commits(), 1)

    def test_warns_when_the_working_file_lacks_your_line(self):
        args = self.content(MINE)
        self.write("shared.txt", BASE.replace("line 19\n", "line 19 peer\n"))
        self.git("add", "shared.txt")
        done = self.run_script(*args)
        self.assertEqual(done.returncode, 2, done.stdout + done.stderr)
        self.assertIn("LACKS YOUR LINES", done.stdout)

    def test_hooks_still_select_files_by_pattern(self):
        hook = os.path.join(self.repo, ".git", "hooks", "pre-commit")
        with open(hook, "w") as handle:
            handle.write("#!/bin/sh\ntest -z \"$(git diff --cached --name-only -- '*.txt')\"\n")
        os.chmod(hook, 0o755)
        self.assertEqual(self.run_script(*self.content(MINE)).returncode, 1)
        self.assertEqual(self.commits(), 1)

    def test_keeps_windows_line_endings(self):
        self.git("config", "core.autocrlf", "true")
        with open(os.path.join(self.repo, "crlf.txt"), "wb") as handle:
            handle.write(b"a\r\nb\r\n")
        self.git("-c", "core.autocrlf=false", "add", "crlf.txt")
        self.git("commit", "-q", "-m", "crlf")
        copy = self.copy_of("crlf.txt")
        with open(copy, "wb") as handle:
            handle.write(b"a\r\nb mine\r\n")
        with open(os.path.join(self.repo, "crlf.txt"), "wb") as handle:
            handle.write(b"a\r\nb mine\r\n")
        done = self.run_script("--content", f"crlf.txt={copy}")
        self.assertEqual(done.returncode, 0, done.stdout + done.stderr)
        self.assertIn("1 insertion", self.git("show", "--stat", "HEAD"))

    def test_drops_a_staged_line_you_took_out_of_your_own_file(self):
        self.write("peer.txt", "mine\ntoken\n")
        self.git("add", "peer.txt")
        self.write("peer.txt", "mine\n")
        done = self.run_script("--add", "peer.txt")
        self.assertEqual(done.returncode, 0, done.stdout + done.stderr)
        self.assertEqual(self.git("status", "--porcelain"), "")

    def test_takes_every_repeated_add(self):
        self.write("a.txt", "a\n")
        self.write("b.txt", "b\n")
        self.assertEqual(self.run_script("--add", "a.txt", "--add", "b.txt").returncode, 0)
        self.assertEqual(self.git("status", "--porcelain"), "")

    def test_a_moved_line_reaches_a_staged_shared_file(self):
        copy = self.copy_of()
        moved = BASE.replace("line 2\n", "").replace("line 5\n", "line 5\nline 2\n")
        with open(copy, "w") as handle:
            handle.write(moved)
        self.write("shared.txt", moved.replace("line 19\n", "line 19 peer\n"))
        self.write("staged", BASE.replace("line 19\n", "line 19 peer\n"))
        sha = self.git("hash-object", "-w", "staged").strip()
        os.remove(os.path.join(self.repo, "staged"))
        self.git("update-index", "--cacheinfo", f"100644,{sha},shared.txt")
        done = self.run_script("--content", f"shared.txt={copy}")
        self.assertEqual(done.returncode, 0, done.stdout + done.stderr)
        self.assertEqual(self.git("show", ":shared.txt"), moved.replace("line 19\n", "line 19 peer\n"))

    def test_dry_run_commits_nothing(self):
        done = self.run_script(*self.content(MINE), "--dry-run")
        self.assertIn("+line 2 mine", done.stdout)
        self.assertNotIn("peer", done.stdout)
        self.assertEqual(self.commits(), 1)


if __name__ == "__main__":
    unittest.main()
