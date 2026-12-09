# Rare Branches

Open the section whose heading matches the moment. The rules these sections support stay in SKILL.md.

## Device test procedure

Use this when a fix has to be verified on a phone and you need the connection steps.

- Connect the phone over USB, run the dev server on `0.0.0.0`, open it by the machine's LAN IP.
- iOS: Safari → Develop → the device. Android: `chrome://inspect`.
- Test on a phone that's a few years old, not the newest one on your desk. Test with the keyboard open. Test in landscape once.
- Test as an installed PWA if that's a target; standalone mode changes viewport, safe areas, and status bar behavior.

The Xcode Simulator is a step up from emulation but still misses touch feel.

## Installed PWA theme colour

For an installed PWA, set the manifest's `theme_color`/`background_color` to the same colors; `apple-mobile-web-app-status-bar-style` picks `default`, `black`, or `black-translucent`.

## Native-scroll carousel

If the carousel is native scroll rather than a JS gesture, prefer `scroll-snap-type: x mandatory` on the track and `scroll-snap-align: start` on slides — the browser's own physics beat a hand-rolled spring, and `touch-action` becomes unnecessary.

## Scrolling document overscroll

Drop `overscroll-behavior: none` from `html` if the app is a scrolling document where pull-to-refresh is welcome.
