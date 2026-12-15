#!/usr/bin/env python3
"""Build a Flutter app's Android bundle and send it to Google Play.

Usage (run from the Flutter app folder, or pass --app-dir):
  play_release.py internal [--purchases] [--notes TEXT]
  play_release.py alpha [--notes TEXT]
  play_release.py sharing [--purchases]
  play_release.py check

  internal  internal testing track
  alpha     closed testing track (Play's default closed track id)
  sharing   internal app sharing: prints an install link, no review, no track
  check     opens an edit, lists the tracks, discards the edit (publishes nothing)

  --purchases  builds with the purchases switch on; internal and sharing only,
               since other tracks reach testers who would pay real money
  --aab PATH   uploads an existing bundle instead of building one
  --notes TEXT release notes for the track (en-US)
  --app-dir    the Flutter app folder holding pubspec.yaml and play-release.json

play-release.json (in the app folder):
  package          Play package name
  service_account  JSON key of a service account with "Release apps to testing tracks"
  sdk_key_file     file holding the billing SDK's public key (optional)
  sdk_key_define   --dart-define name the app reads the key from (optional)
  purchases_file   file holding the compile-time purchases switch (optional)
  purchases_off    exact switch text when purchases are off (optional)
  purchases_on     exact switch text when purchases are on (optional)

Needs Python 3.10+ with google-api-python-client and google-auth, and flutter on
PATH or in FLUTTER (default ~/develop/flutter/bin/flutter).
"""

import argparse
import json
import os
import re
import shutil
import signal
import subprocess
import sys
import tempfile
import zipfile
from dataclasses import dataclass
from pathlib import Path

from google.auth.exceptions import GoogleAuthError
from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
from googleapiclient.http import MediaFileUpload
from httplib2 import HttpLib2Error

TARGETS = ("internal", "alpha", "sharing", "check")
PURCHASE_TARGETS = ("internal", "sharing")
UPLOAD_RETRIES = 3
LIBAPP = "base/lib/arm64-v8a/libapp.so"


@dataclass(frozen=True)
class App:
    folder: Path
    package: str
    service_account: Path
    sdk_key: str
    sdk_key_define: str
    purchases_file: Path | None
    purchases_off: str
    purchases_on: str

    @property
    def pubspec(self):
        return self.folder / "pubspec.yaml"

    @property
    def bundle(self):
        return self.folder / "build/app/outputs/bundle/release/app-release.aab"


def load_app(folder):
    config_path = folder / "play-release.json"
    if not config_path.is_file():
        sys.exit(f"Missing {config_path}")
    config = json.loads(config_path.read_text())

    def path(key):
        return Path(config[key]).expanduser() if config.get(key) else None

    key_file = path("sdk_key_file")
    purchases_file = config.get("purchases_file")
    return App(
        folder=folder,
        package=config["package"],
        service_account=path("service_account"),
        sdk_key=key_file.read_text().strip() if key_file and key_file.exists() else "",
        sdk_key_define=config.get("sdk_key_define", ""),
        purchases_file=folder / purchases_file if purchases_file else None,
        purchases_off=config.get("purchases_off", ""),
        purchases_on=config.get("purchases_on", ""),
    )


def write_atomic(path, text):
    with tempfile.NamedTemporaryFile("w", dir=path.parent, delete=False) as handle:
        handle.write(text)
    try:
        os.chmod(handle.name, path.stat().st_mode)
        os.replace(handle.name, path)
    except BaseException:
        os.unlink(handle.name)
        raise


def publisher(app):
    credentials = service_account.Credentials.from_service_account_file(
        str(app.service_account),
        scopes=["https://www.googleapis.com/auth/androidpublisher"],
    )
    return build("androidpublisher", "v3", credentials=credentials, cache_discovery=False)


def flutter():
    configured = os.environ.get("FLUTTER") or shutil.which("flutter")
    return configured or str(Path.home() / "develop/flutter/bin/flutter")


def bump_version_code(app):
    text = app.pubspec.read_text()
    match = re.search(r"^version: (\S+)\+(\d+)$", text, re.MULTILINE)
    if not match:
        sys.exit("pubspec.yaml has no 'version: x.y.z+N' line")
    name, code = match.group(1), int(match.group(2)) + 1
    write_atomic(app.pubspec, text.replace(match.group(0), f"version: {name}+{code}"))
    return name, code


def bundle_has_key(aab, key):
    with zipfile.ZipFile(aab) as bundle:
        return bool(key) and key.encode() in bundle.read(LIBAPP)


def require_key_in_bundle(aab, key):
    if not bundle_has_key(aab, key):
        sys.exit(f"The SDK key is missing from {aab.name}; nothing was uploaded")


def refuse_purchases_bundle(aab, key):
    if bundle_has_key(aab, key):
        sys.exit(f"{aab.name} has purchases on (the SDK key is inside); nothing was uploaded")


def build_bundle(app, purchases):
    switch = app.purchases_file
    if purchases and not (switch and app.purchases_off and app.purchases_on and app.sdk_key):
        sys.exit("--purchases needs purchases_file, purchases_off, purchases_on and sdk_key_file in play-release.json")
    if switch and app.purchases_off and app.purchases_off not in switch.read_text():
        sys.exit(
            f"{switch.name} must contain '{app.purchases_off}' before a build; "
            f"an interrupted --purchases build may have left it on (git diff {switch})"
        )

    name, code = bump_version_code(app)
    print(f"Building {name}+{code}{' with purchases on' if purchases else ''}")
    command = [flutter(), "build", "appbundle", "--release"]
    if app.sdk_key and app.sdk_key_define:
        command.append(f"--dart-define={app.sdk_key_define}={app.sdk_key}")
    try:
        if purchases:
            write_atomic(switch, switch.read_text().replace(app.purchases_off, app.purchases_on))
        subprocess.run(command, cwd=app.folder, check=True)
    finally:
        if purchases:
            write_atomic(switch, switch.read_text().replace(app.purchases_on, app.purchases_off))

    if purchases:
        require_key_in_bundle(app.bundle, app.sdk_key)
    return app.bundle


def bundle_media(aab):
    return MediaFileUpload(str(aab), mimetype="application/octet-stream", resumable=True)


def publish_release(service, app, aab, track, notes, status):
    edits = service.edits()
    edit_id = edits.insert(packageName=app.package, body={}).execute()["id"]
    try:
        print(f"Uploading {aab.name} ({aab.stat().st_size / 1_000_000:.1f} MB)")
        upload = edits.bundles().upload(packageName=app.package, editId=edit_id, media_body=bundle_media(aab))
        code = upload.execute(num_retries=UPLOAD_RETRIES)["versionCode"]
        release = {"versionCodes": [str(code)], "status": status}
        if notes:
            release["releaseNotes"] = [{"language": "en-US", "text": notes}]
        edits.tracks().update(
            packageName=app.package, editId=edit_id, track=track, body={"track": track, "releases": [release]}
        ).execute()
        edits.commit(packageName=app.package, editId=edit_id).execute()
    except BaseException:
        try:
            edits.delete(packageName=app.package, editId=edit_id).execute()
        except Exception:
            pass
        raise
    return code


def is_draft_app_refusal(error):
    return error.status_code == 400 and "draft app" in str(error)


def upload_to_track(service, app, aab, track, notes):
    status = "completed"
    try:
        code = publish_release(service, app, aab, track, notes, status)
    except HttpError as error:
        if not is_draft_app_refusal(error):
            raise
        status = "draft"
        print("Play accepts only draft releases until the app is published; uploading again as a draft.")
        code = publish_release(service, app, aab, track, notes, status)
    print(f"Version code {code} is on the '{track}' track ({status}).")
    if status == "draft":
        print("Play keeps releases of a never-published app as drafts: roll it out in Play Console.")


def upload_to_sharing(service, app, aab):
    print(f"Uploading {aab.name} to internal app sharing")
    upload = service.internalappsharingartifacts().uploadbundle(packageName=app.package, media_body=bundle_media(aab))
    print(f"Install link: {upload.execute(num_retries=UPLOAD_RETRIES)['downloadUrl']}")


def check(service, app):
    edit_id = service.edits().insert(packageName=app.package, body={}).execute()["id"]
    try:
        tracks = service.edits().tracks().list(packageName=app.package, editId=edit_id).execute().get("tracks", [])
    finally:
        try:
            service.edits().delete(packageName=app.package, editId=edit_id).execute()
        except Exception:
            pass
    for track in tracks:
        codes = [c for r in track.get("releases", []) for c in r.get("versionCodes", [])]
        print(f"{track['track']}: {', '.join(codes) or 'no release'}")
    print("The service account can open edits (release permission shows only at commit).")


def exit_on_signal(signum, _frame):
    raise SystemExit(f"Stopped by signal {signum}")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("target", choices=TARGETS)
    parser.add_argument("--purchases", action="store_true")
    parser.add_argument("--aab", type=lambda value: Path(value).expanduser().resolve())
    parser.add_argument("--notes")
    parser.add_argument("--app-dir", type=lambda value: Path(value).expanduser().resolve(), default=Path.cwd())
    args = parser.parse_args()

    if args.purchases and args.target not in PURCHASE_TARGETS:
        parser.error(f"--purchases is only for {' and '.join(PURCHASE_TARGETS)}: other tracks reach testers who would pay")
    if args.aab and not args.aab.is_file():
        parser.error(f"--aab {args.aab} does not exist")
    app = load_app(args.app_dir)
    if not app.service_account or not app.service_account.is_file():
        sys.exit(f"Missing service account key {app.service_account}")
    for signum in (signal.SIGTERM, signal.SIGHUP):
        signal.signal(signum, exit_on_signal)
    service = publisher(app)

    if args.target == "check":
        check(service, app)
        return

    if args.aab and args.purchases:
        require_key_in_bundle(args.aab, app.sdk_key)
    aab = args.aab or build_bundle(app, args.purchases)
    if not args.purchases:
        refuse_purchases_bundle(aab, app.sdk_key)
    if args.target == "sharing":
        upload_to_sharing(service, app, aab)
    else:
        upload_to_track(service, app, aab, args.target, args.notes)


if __name__ == "__main__":
    try:
        main()
    except HttpError as error:
        sys.exit(f"Google Play refused: {error.status_code} {error.reason}")
    except subprocess.CalledProcessError as error:
        sys.exit(f"flutter build failed (exit {error.returncode})")
    except (OSError, ValueError, KeyError, zipfile.BadZipFile, HttpLib2Error, GoogleAuthError) as error:
        sys.exit(f"{type(error).__name__}: {error}")
