# Google Play screenshots from an Android emulator

Not here: store sizes and content rules → `../../motion-clip/references/store-presets.md#google-play-screenshots`; golden-test captures → `../../motion-clip/references/capture-real-ui.md`.

Real screens from the app running on an emulator, signed in as a demo account, framed into 1080x1920 store images.

## Build and reach the local server {#build}

- The emulator reaches the Mac at `10.0.2.2`. Android blocks plain `http` from API 28, so a debug build against an `http` server needs `<application android:usesCleartextTraffic="true"/>` in `android/app/src/debug/AndroidManifest.xml`; revert it after.
- An installed build signed with another key (a Play or release build) blocks installing a debug build, so it has to go with `adb uninstall <package>`, which takes its app data too: tell the user it is gone (unenforced).
- A permission granted before capture (`adb shell pm grant <package> android.permission.RECORD_AUDIO`) keeps the system dialog out of the shot.

## Data {#data}

Shoot from a demo account only, seeded on the local server with fictional people and meetings, with fake provider keys so nothing paid can run. A real action in the app (stopping a recording, an upload) still reaches the server and may queue jobs, so delete that row and its jobs right after the capture.

## A clean status bar {#status-bar}

```bash
a(){ adb -s emulator-5554 shell "$@"; }
a settings put global sysui_demo_allowed 1
a am broadcast -a com.android.systemui.demo -e command enter
a am broadcast -a com.android.systemui.demo -e command clock -e hhmm 0930
a am broadcast -a com.android.systemui.demo -e command battery -e level 100 -e plugged false
a am broadcast -a com.android.systemui.demo -e command network -e wifi show -e level 4 -e fully true
a am broadcast -a com.android.systemui.demo -e command notifications -e visible false
adb -s emulator-5554 exec-out screencap -p > shot.png
```

`-e fully true` drops the "no internet" mark on the wifi icon. Demo mode hides notifications, so exit it (`-e command exit`) for a recording that must show one (a foreground-service demo). Cover unrelated emulator notifications in such a video (a contacts sync count, a password alert) with ffmpeg `drawbox=...:t=fill:enable='between(t,a,b)'`, and check the frames.

## Framing {#framing}

A 1080x1920 canvas in the app's own colours: a headline and one short line on top, under 20% of the height (Play's tagline limit), and the real screen cropped to the part the headline names, in a rounded card that bleeds off the bottom edge. Crop away the status bar and anything the claim doesn't need, and shrink a long headline to fit rather than letting it touch the edges. PIL is enough when no HTML template is wanted. No output is done until it has been opened and looked at.

## Uploading {#upload}

Play's asset slot keeps files in the order their uploads finish, not the order picked. To reorder, remove them from the slot (the library keeps them), then multi-select in the library panel in the wanted order and add.
