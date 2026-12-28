import importlib.util
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parent / "screen-timeline.py"
sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location("screen_timeline", SCRIPT)
timeline = importlib.util.module_from_spec(spec)
spec.loader.exec_module(timeline)


def seen(address, *rules):
    return timeline.name_of(address, [timeline.page_rule(rule) for rule in rules])


class PageNames(unittest.TestCase):
    def test_unnamed_page_on_a_named_domain_is_unreadable(self):
        for shown, named in [
            ("app.example.com/payments", "app.example.com/patients"),
            ("app.example.com/staff", "app.example.com/stock"),
            ("system.yourcompany.com.my/reports", "system.yourcompany.com.my/orders"),
            ("app.example.com/inbox", "app.example.com/index"),
            ("app.example.com/clinic/payments", "app.example.com/clinic/patients"),
            ("stock.example.com/staff", "stock.example.com/stock"),
            ("admin.example.com/login", "admin.example.com/admin"),
        ]:
            self.assertEqual(seen(shown, f"Named={named}"), timeline.UNREAD, shown)

    def test_named_page_is_found_through_a_misread(self):
        for shown in ["https://app.example.com/calendar?week=2", "app.exarnple.com/calendar", "app.example.com/ca1endar"]:
            self.assertEqual(seen(shown, "Calendar=app.example.com/calendar"), "Calendar", shown)

    def test_page_named_like_its_site_is_found(self):
        self.assertEqual(seen("https://stock.example.com/stock?page=2", "Stock=stock.example.com/stock"), "Stock")

    def test_pasted_address_with_scheme(self):
        for pasted in ["https://app.example.com/calendar", "HTTPS://www.app.example.com/calendar", "www.app.example.com/calendar"]:
            self.assertEqual(seen("app.example.com/calendar", f"Calendar={pasted}"), "Calendar", pasted)

    def test_heading_of_an_app_with_no_address_bar(self):
        self.assertEqual(seen("9:41 My Cart Edit", "Cart=My Cart", "Orders=My Orders"), "Cart")

    def test_longest_match_wins(self):
        rules = ["Orders=app.example.com/orders", "Refunds=app.example.com/orders/refunds"]
        self.assertEqual(seen("app.example.com/orders/refunds", *rules), "Refunds")
        self.assertEqual(seen("app.example.com/orders", *rules), "Orders")

    def test_pattern_rule(self):
        self.assertEqual(seen("mail.example.com/u/0", r"Mail=re:mail\.example"), "Mail")

    def test_bad_rules_stop_with_a_message(self):
        for rule in ["X=---", "X=/", "X=", "Cal=re:(calendar", "X=re:"]:
            with self.assertRaises(SystemExit, msg=rule) as stopped:
                timeline.page_rule(rule)
            self.assertIn("--page", str(stopped.exception))


@unittest.skipUnless(shutil.which("ffmpeg") and shutil.which("ffprobe"), "ffmpeg not installed")
class VideoLength(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.folder = Path(folder.name)

    def live_recording(self, *offset):
        video = self.folder / "live.webm"
        with open(video, "wb") as out:
            subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "testsrc=d=12:s=160x120:r=5",
                            "-c:v", "libvpx", *offset, "-f", "webm", "-live", "1", "-"], stdout=out, check=True)
        stored = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(video)],
                                capture_output=True, text=True).stdout.strip()
        self.assertEqual(stored, "N/A")
        self.assertAlmostEqual(timeline.length_of(str(video)), 12, delta=1)

    def test_recording_with_no_stored_length(self):
        self.live_recording()

    def test_recording_whose_clock_does_not_start_at_zero(self):
        self.live_recording("-output_ts_offset", "1000")

    def test_broken_file_stops_with_a_message(self):
        video = self.folder / "broken.mp4"
        video.write_bytes(b"not a video")
        with self.assertRaises(SystemExit) as stopped:
            timeline.length_of(str(video))
        self.assertIn("Could not read a length", str(stopped.exception))


if __name__ == "__main__":
    unittest.main()
