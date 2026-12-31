# One shared component from the versions an app already has {#component-inventory}

For an app where the same part (button, input, card, chip) looks or behaves differently between screens, or one that is starting a shared set of parts. The goal is one component that covers every real use, so no screen loses something when it moves over. Method after the on-screen steps in a reel by Sushrut ([glean_ux](https://www.instagram.com/reel/Db8OLbphM5b/)).

A master designed from memory or from one screen misses the versions it never saw, and those screens then style around it. So collect before designing:

1. **List the parts.** Walk the screens at phone and desktop width and name every part, grouped small to large (a button; a search bar made of parts; a whole header). `scripts/probe-design-system.mjs` gives the shared components already in the code and how often each is used; the hand-rolled copies show only on the screens and in a search for their markup. Each part gets a status, so a later session knows what is left.
2. **Gather one part's versions.** Start with the part that differs most or is used most. Capture every version from the real screens into one place, with the screen it came from, including the states only an action reveals (focus, error, disabled, loading, long text).
3. **Name what differs.** Sort the differences into kinds (type, colour role, size, state). A difference that changes what the user can do or understand becomes a named variant. One that is only drift is folded into the master, and the report names the screens that will look different.
4. **Build one master and its variants** in the app's own component layer, on its tokens.
5. **Show them all on one labelled page**, every variant in every state, in the app's existing style-guide or gallery page where it has one. This is what the user reviews and what the next screen copies from.

Done when every version gathered in step 2 maps to a variant or to a named, intended change, and the screens using the part render from the master. A part with many callers is a module-wide change: `../SKILL.md` § Scope and Blast Radius.
