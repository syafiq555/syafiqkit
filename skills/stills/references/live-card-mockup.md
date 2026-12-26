# A mock-up of an unbuilt change, shown on the real card {#live-card-mockup}

Read when a team thread needs to picture a change that is not built yet (a background behind a product photo, a campaign ribbon, a badge) and a drawn tile would look fake. The card, its fonts, prices and buttons are the product's own; only the proposed change is added by script, and the image is captioned "example for discussion". A client would read it as the product, so it goes to an internal thread only (unenforced; `../SKILL.md` § 2).

## Open the reference first {#open-the-reference}

An ask's words describe a picture loosely. When it copies something the client or a teammate showed (a competitor's tile, a screenshot in the thread), the real reference is their attachment, so download and view it before drawing a line. 10/12/2026: "border with the word 12.12" was drawn as a full frame, then as a rounded pill that read as a button beside the card's own + button; the Shopee screenshots in the thread showed a flush corner ribbon at the photo's bottom-left.

## Capture the card {#capture-the-card}

- Playwright script outside the repo. Scroll the whole page first, since cards below the fold render lazily.
- Pick the card by its visible text (`Add <name> to cart`) rather than a price, since formatted prices carry a non-breaking space.
- Clone its `article` into a `position:fixed` overlay at card width (320 px at a 2x scale factor). A clone left in a carousel stretches to the carousel's height, and a sticky header lands on top of the shot.
- Change the clone only where the proposal changes it (a frame background, an extra badge), then `locator.screenshot()` each variant.

## Cut a real photo out {#cut-out}

A transparent product needs a cut-out. On macOS, Vision does it without installing anything; python `Vision` and `rembg` are not installed by default.

```swift
import Foundation
import Vision
import CoreImage
import AppKit
import CoreGraphics
let url = URL(fileURLWithPath: CommandLine.arguments[1])
let out = URL(fileURLWithPath: CommandLine.arguments[2])
let img = CIImage(contentsOf: url)!
let req = VNGenerateForegroundInstanceMaskRequest()
let h = VNImageRequestHandler(ciImage: img)
try h.perform([req])
guard let r = req.results?.first else { print("no mask"); exit(1) }
let buf = try r.generateMaskedImage(ofInstances: r.allInstances, from: h, croppedToInstancesExtent: true)
let ctx = CIContext()
try ctx.writePNGRepresentation(of: CIImage(cvPixelBuffer: buf), to: out, format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
print("ok")
```

`swiftc cut.swift -o cut && ./cut in.png out.png`. Convert a webp source to PNG first. Open the result: a photo cropped at its own edge keeps that edge.

## Label and compose {#label-and-compose}

ImageMagick installs often have no fonts, so annotating fails. Put the variant shots side by side in an HTML page with captions and screenshot that with Playwright, then open the result.

## Deliver {#deliver}

Gmail's phone app shows Chat attachments as "You'll need to update Gmail", so check a sent image in the Chat app or on a laptop. On a phone viewer, `SendUserFile` shows the image itself.
