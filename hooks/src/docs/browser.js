import { safeExists, safeList } from './discovery.js'

const INSTALLED = [
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/brave-browser',
  '/usr/bin/google-chrome',
]
const PLAYWRIGHT_CACHES = ['/Library/Caches/ms-playwright', '/.cache/ms-playwright']
const PLAYWRIGHT_BUILD = /^chromium_headless_shell-(\d+)$/
const PLAYWRIGHT_BINARIES = ['chrome-headless-shell', 'headless_shell']
const LAUNCH_FAILURE = /Could not find chrome|Failed to launch the browser|Browser was not found|waiting for the WS endpoint|Target closed/i
const DIAGRAM_FAULT = /Parse error|Lexical error|UnknownDiagramError/i

async function playwrightBrowser($, home) {
  for (const cache of PLAYWRIGHT_CACHES) {
    const root = home + cache
    const builds = (await safeList($, root))
      .map((entry) => PLAYWRIGHT_BUILD.exec(entry.name))
      .filter(Boolean)
      .sort((a, b) => Number(b[1]) - Number(a[1]))
    for (const [build] of builds) {
      for (const platform of await safeList($, root + '/' + build)) {
        for (const binary of PLAYWRIGHT_BINARIES) {
          const path = root + '/' + build + '/' + platform.name + '/' + binary
          if (await safeExists($, path)) return path
        }
      }
    }
  }
  return ''
}

export async function findBrowsers($, home) {
  const found = []
  for (const path of INSTALLED) {
    if (await safeExists($, path)) found.push(path)
  }
  const playwright = await playwrightBrowser($, home)
  if (playwright) found.push(playwright)
  return found
}

export function isDiagramFault(output) {
  return DIAGRAM_FAULT.test(output)
}

export function diagramError(output) {
  if (LAUNCH_FAILURE.test(output)) return 'no browser could draw it: install Brave or Google Chrome, then start a new session'
  const lines = output.split('\n').map((line) => line.trim()).filter((line) => line && !line.startsWith('at '))
  const start = lines.findIndex((line) => /^\w*Error\b/.test(line))
  return lines.slice(Math.max(start, 0), Math.max(start, 0) + 3).join(' ') || 'mermaid-cli failed'
}
