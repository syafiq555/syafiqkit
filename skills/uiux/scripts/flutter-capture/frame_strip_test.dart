// Frame strip of one animated widget, for judging motion without a device.
//
// Copy into the app's test/ as a zz_ scratch file, fill the TODOs, run
// `flutter test test/zz_frame_strip_test.dart`, open /tmp/frame_strip_*.png,
// then delete the copy. It is a picture, not a regression test.
//
// The RepaintBoundary wraps the fixed-size cell, never a full-view Center:
// a view-wide boundary makes every frame view-wide, and pasting them side by
// side paints each over the last (a working check animation read as broken).

import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

// TODO: import the widget under test and the app's colour tokens.

const _cell = Size(120, 120);
const _pixelRatio = 2.0;
const _background = Color(0xFF12100E); // TODO: the app's background token.

final _boundary = GlobalKey();

Future<void> _strip(
  WidgetTester tester,
  String name,
  Widget Function() build,
  List<int> atMs, {
  bool reduced = false,
}) async {
  tester.view.physicalSize = Size(
    _cell.width * _pixelRatio * 2,
    _cell.height * _pixelRatio * 2,
  );
  tester.view.devicePixelRatio = _pixelRatio;
  addTearDown(tester.view.reset);

  await tester.pumpWidget(
    MaterialApp(
      debugShowCheckedModeBanner: false,
      home: MediaQuery(
        data: MediaQueryData(disableAnimations: reduced),
        child: ColoredBox(
          color: _background,
          child: Center(
            child: RepaintBoundary(
              key: _boundary,
              child: ColoredBox(
                color: _background,
                child: SizedBox.fromSize(
                  size: _cell,
                  child: Center(child: build()),
                ),
              ),
            ),
          ),
        ),
      ),
    ),
  );

  final frames = <ui.Image>[];
  var elapsed = 0;

  for (final ms in atMs) {
    await tester.pump(Duration(milliseconds: ms - elapsed));
    await tester.pump();
    elapsed = ms;
    final boundary =
        _boundary.currentContext!.findRenderObject()! as RenderRepaintBoundary;
    frames.add(
      (await tester.runAsync(() => boundary.toImage(pixelRatio: _pixelRatio)))!,
    );
  }

  await tester.runAsync(() async {
    final width = (_cell.width * _pixelRatio).round();
    final height = (_cell.height * _pixelRatio).round();
    final recorder = ui.PictureRecorder();
    final canvas = Canvas(recorder);

    for (var i = 0; i < frames.length; i++) {
      canvas.drawImage(frames[i], Offset(width * i.toDouble(), 0), Paint());
    }

    final image = await recorder
        .endRecording()
        .toImage(width * frames.length, height);
    final bytes = await image.toByteData(format: ui.ImageByteFormat.png);
    File('/tmp/frame_strip_$name.png')
        .writeAsBytesSync(bytes!.buffer.asUint8List());
  });

  await tester.pumpAndSettle();
  // A one-shot graphic must come to rest; delete this line for a loop.
  expect(tester.hasRunningAnimations, isFalse);
}

void main() {
  testWidgets('frame strips', (tester) async {
    // TODO: one call per moment, frames at the times that show its phases.
    await _strip(
      tester,
      'example',
      () => const FlutterLogo(size: 64),
      [0, 120, 260, 380, 520],
    );
    await _strip(
      tester,
      'example_reduced',
      () => const FlutterLogo(size: 64),
      [0, 16],
      reduced: true,
    );
  });
}
