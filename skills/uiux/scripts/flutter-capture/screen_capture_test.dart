// Copy into <app>/test/zz_screen_capture_test.dart (scratch: never commit it).
// Run: export PATH="$HOME/develop/flutter/bin:$PATH";
//      CAPTURE_OUT=/tmp/<app>-pass/before flutter test test/zz_screen_capture_test.dart
// Then re-run with CAPTURE_OUT=.../after once the edits are in, and lay both
// sets side by side with uiux's scripts/contact-sheet.mjs.
//
// Fill in the three TODOs: the app theme, how the app wraps a screen
// (ProviderScope overrides, BlocProvider, a fake repository), and the screens.
// Every provider a screen's build touches needs a fake: a real database,
// secure storage, network call or platform channel fails or hangs the test.
//
// A state reached by a tap (a bottom sheet, its working state after a second
// tap): pump a host screen with a button that opens the sheet through
// captureScreen, then `await tester.tap(find.text('Open'))`, pump a few
// 200 ms frames, and call `snapshot(tester, 'sheet.png')`. Repeat tap, pump,
// snapshot for each later state. Hold a loading state by giving the sheet's
// async work a never-completing `Completer().future`.

import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

// TODO(theme): import the app's theme, e.g.
// import 'package:my_app/theme/app_theme.dart';
ThemeData appTheme() => ThemeData.dark(useMaterial3: true);

final _out = Platform.environment['CAPTURE_OUT'] ?? '/tmp/screen-capture/before';
final _fonts =
    '${Platform.environment['HOME']}/develop/flutter/bin/cache/artifacts/material_fonts';

Future<void> _loadFont(String family, List<String> files) async {
  final loader = FontLoader(family);
  for (final file in files) {
    loader.addFont(Future.value(ByteData.view(File(file).readAsBytesSync().buffer)));
  }
  await loader.load();
}

/// The test default font draws every glyph as a box. Loading Roboto is not
/// enough on its own: bold and medium text keep drawing boxes until the
/// theme's text themes and a DefaultTextStyle name the family too.
Future<void> _loadFonts(WidgetTester tester) => tester.runAsync(() async {
      await _loadFont('Roboto', [
        for (final weight in ['Regular', 'Medium', 'Bold']) '$_fonts/Roboto-$weight.ttf',
      ]);
      await _loadFont('MaterialIcons', ['$_fonts/MaterialIcons-Regular.otf']);
    });

ThemeData _withRoboto(ThemeData base) => base.copyWith(
      textTheme: base.textTheme.apply(fontFamily: 'Roboto'),
      primaryTextTheme: base.primaryTextTheme.apply(fontFamily: 'Roboto'),
    );

/// Renders [screen] on a 390-point-wide phone and writes `$_out/$file`.
///
/// [wrap] puts the app's dependency layer around the MaterialApp (for
/// Riverpod: `(app) => ProviderScope(overrides: [...], child: app)`).
/// [heightPx] is physical pixels at 3x: 2532 is a 390x844 phone, 2001 a
/// 375x667 small phone, a taller value draws a whole scrolling page.
/// [scrollBy] drags the last scrollable up before the capture, to see a
/// collapsed header or the bottom of a page.
Future<void> captureScreen(
  WidgetTester tester,
  String file,
  Widget screen, {
  Widget Function(Widget app) wrap = _noWrap,
  double heightPx = 2532,
  double? scrollBy,
}) async {
  await _loadFonts(tester);
  tester.view.physicalSize = Size(1170, heightPx);
  tester.view.devicePixelRatio = 3;
  const insets = FakeViewPadding(top: 141, bottom: 102);
  tester.view.padding = insets;
  tester.view.viewPadding = insets;
  addTearDown(tester.view.reset);

  final boundary = GlobalKey();
  await tester.pumpWidget(
    RepaintBoundary(
      key: boundary,
      child: wrap(
        MaterialApp(
          debugShowCheckedModeBanner: false,
          theme: _withRoboto(appTheme()),
          builder: (context, child) => DefaultTextStyle.merge(
            style: const TextStyle(fontFamily: 'Roboto'),
            child: child!,
          ),
          home: screen,
        ),
      ),
    ),
  );
  for (var i = 0; i < 6; i++) {
    await tester.pump(const Duration(milliseconds: 200));
  }

  if (scrollBy != null) {
    await tester.drag(find.byType(Scrollable).last, Offset(0, -scrollBy));
    for (var i = 0; i < 6; i++) {
      await tester.pump(const Duration(milliseconds: 200));
    }
  }

  _boundary = boundary;
  await snapshot(tester, file);
}

GlobalKey? _boundary;

/// Writes `$_out/$file` from the outer RepaintBoundary as it is now. Call it
/// after captureScreen, once a tap has opened a sheet or changed a state.
Future<void> snapshot(WidgetTester tester, String file) async {
  await tester.runAsync(() async {
    final render = _boundary!.currentContext!.findRenderObject()! as RenderRepaintBoundary;
    final image = await render.toImage(pixelRatio: 1);
    final png = await image.toByteData(format: ui.ImageByteFormat.png);
    final target = File('$_out/$file');
    await target.parent.create(recursive: true);
    await target.writeAsBytes(png!.buffer.asUint8List());
  });

  final error = tester.takeException();
  if (error != null) fail('$file rendered with an exception: $error');
}

Widget _noWrap(Widget app) => app;

void main() {
  // A screen that listens to a plugin's event channel (share intents, sensors)
  // throws MissingPluginException on teardown, and it fails the NEXT test, not
  // its own. Mock each such channel by name (an EventChannel cancels through a
  // MethodChannel of the same name):
  // setUp(() => TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
  //     .setMockMethodCallHandler(const MethodChannel('<plugin>/events'), (_) async => null));

  // TODO(screens): one test per screen and state, extremes included:
  // empty, one item, 20+ items, the longest title a form allows, a failure,
  // a loading state, and a small phone (heightPx: 2001).
  testWidgets('placeholder screen', (tester) async {
    await captureScreen(
      tester,
      'placeholder.png',
      const Scaffold(body: Center(child: Text('Replace with a real screen'))),
      // TODO(wrap): wrap: (app) => ProviderScope(overrides: [...], child: app),
    );
  });
}
