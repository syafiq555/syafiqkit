# Reading the branch that actually renders

What's designed is the branch that returns on the route you're designing for, so trace a component to that branch before describing or redesigning its layout.

A component holds several layouts (conditional render, feature flag, route check), and the page you're redesigning may be the desktop master-detail while the first layout in the file is mobile grid. An import name, component name and file's opening JSX all describe what exists, never what ships on this route, which is why designing from them produces careful redesigns of surfaces no user sees, and why a layout inferred from a name is still untraced.

Where a surface genuinely has two live branches, users reach both, so design both and say so.

The same holds one layer up: confirm a framework or library from the entry point that loads it, since a manifest that declares it doesn't show that anything loads it.
