# The real page with made-up props {#lab}

Open this when layout options must render on the app's real screen, when a state needs data the database doesn't hold (25 rows, the longest name, every save failing), or when judges must click a page while builders are still changing the repo. It mounts the real page component with props you write, so nobody's record is on screen and nothing is saved. A state a saved login already reaches needs none of this (`design-pass-details.md` § Finding the page); judge links, server answers and the finished flow on the real app. It suits a page that saves in the background (`axios`, `fetch`): an Inertia form (`useForm`, `router`) sends its own request past the stubs, so show such a page here and submit its forms on the real app.

Worked on a Laravel, Inertia and React app (16/12/2026): three layouts beside today's page, then every later build and its score-loop judges, from one folder.

## Set it up {#set-up}

A detached worktree keeps it out of the repo and out of every builder's way. Replace `<app>` throughout:

```bash
git worktree add --detach /tmp/<app>-lab HEAD
ln -s "$PWD/node_modules" /tmp/<app>-lab/node_modules
mkdir /tmp/<app>-lab/lab
```

Three files in `lab/`. `index.html` holds `<div id="app"></div>`, the app's own font links, and `<script type="module" src="./main.tsx"></script>`. `vite.config.mjs`, for a React, Vite and Tailwind 3 app (leave out the framework's own Vite plugin, and copy any other alias):

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';

const root = '/tmp/<app>-lab';
process.chdir(root);
export default defineConfig({
  root: root + '/lab', publicDir: root + '/public', plugins: [react()],
  resolve: { alias: { '@': root + '/resources/js' }, preserveSymlinks: true },
  css: { postcss: { plugins: [tailwindcss({ config: root + '/tailwind.config.js' }), autoprefixer()] } },
  server: { port: 5199, strictPort: true, fs: { strict: false } },
});
```

- Give Tailwind the config's path: importing the config yourself fails on `tailwindcss/defaultTheme`.
- Add `./lab/**/*.tsx` to the worktree's Tailwind `content`, or classes only the options use are missing.

Start it from the worktree with `node_modules/.bin/vite --config lab/vite.config.mjs` and wait until the port answers; the first start can take several seconds.

`main.tsx` imports the app's stylesheet (`../resources/css/app.css`), stubs what the page expects from the server, and mounts the real page inside its real layout and providers:

```tsx
window.route = (name, params) => (name === undefined ? { current: () => 'dashboard' } : `#${name}:${[params].flat().join(':')}`);
window.axios = { post: (url, body) => new Promise((ok, no) => setTimeout(() => (fail ? no(new Error('offline')) : ok({ data: answerFor(url, body) })), 250)), /* patch, delete */ };
createInertiaApp({
  page: { component: 'Dashboard', props, url: '/dashboard' + location.search, version: null },
  resolve: () => Dashboard,
  setup: ({ el, App, props }) => createRoot(el).render(<ThemeProvider><App {...props} /></ThemeProvider>),
});
```

`props` is the page's own plus what the layout reads on every page: open the layout for it (`auth.user` with its role, `flash`, `errors`). Inertia sets the address to `url`, so without `location.search` the switches below vanish from it.

A page outside Inertia is simpler: render its component with props and the same stubs. `answerFor` keeps the rows in memory and returns what the server would, so taps, undo and counts behave; a stub that always answers the same hides the bugs that matter.

## Use it {#use}

- **One URL per thing to look at**: `?v=today|a|b|c` for options beside today's page, `?state=busy|many|one|empty` (the longest name and note go in `many`), `?fail=1`, `?dark=1`. Options stay in the worktree; the picked one is rebuilt in the repo from the app's atoms.
- **Invent all names, phones and ICs**, with lengths taken from the real extremes, since these renders get shown around and nobody's record belongs on them.
- **Every later build**: `rsync -a --delete resources/js/ /tmp/<app>-lab/resources/js/` and copy the stylesheet. Adjust the stub when the contract gains a field, or the page shows `undefined`.
- **Capture the viewport or the element, not the full page,** when the app has a fixed bar: a full-page shot paints the bar over the middle of the content.
- **Judges get the URLs** and the worktree as the folder to run Playwright from. They can't disturb the repo, and a builder can't change the page under them until you sync.
- **It proves the screen, not the server.** On the first run the lab was green while the real database broke Undo; the browser suite against the real app still decides.
- **Afterwards**: removing the worktree takes its folder and renders for good, so save the picked render to the task doc first, then stop Vite and `git worktree remove --force /tmp/<app>-lab`.
