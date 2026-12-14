import { atom, update } from 'claude-code'
import { hostClockSleep, hostEnvGet, hostFsRead, hostPluginRoot, hostUiInvalidate, hostUiOpen, hostUiScroll } from './api.js'
import { CLOSE_REDRAW_MS, NARROW_COLUMNS, NARROW_PANE_ROWS, PANE, PICTURES_BUMP_MS, PICTURES_BUMP_STALE_MS } from './constants.js'
import { homeOf, messageOf } from './format.js'
import { modLog } from './log.js'

export const state = {
  view: 'list',
  docs: [],
  docsRun: 0,
  docsLoading: null,
  cwd: '',
  docsFrom: { cwd: '', isHome: false, scanCutAtDepth: 0, settingsNote: '' },
  home: '',
  now: 0,
  filter: '',
  heavyOnly: false,
  collapsed: {},
  current: null,
  lastDoc: null,
  raw: '',
  text: '',
  meta: [],
  showMeta: false,
  status: '',
  error: '',
  selected: [],
  showDone: false,
  showDecisions: false,
  tokenCounter: null,
  tokenCounterFailedAt: 0,
  tokensCounting: null,
  skillOrder: 'name',
  decisionOpen: '',
  decisionSection: -1,
  decisionListAt: -1,
  decisionTexts: {},
  isOpen: false,
  changedAt: '',
  stop: null,
  diagrams: {},
  confirm: null,
  disabled: false,
  reopen: null,
  changes: { repo: '', entries: [], hasHead: false, error: '', raw: '', loaded: false },
  changeCount: 0,
  changesCollapsed: {},
  changeFile: null,
  changeDiff: null,
  diffBack: 'changes',
  docBack: null,
  allDiffs: {},
  allSig: {},
  allOpen: {},
  desktop: false,
  moshi: null,
  whatsapp: null,
  multiplexer: null,
  screenColumns: 0,
  showMore: false,
  allScroll: { view: '', offset: 0, body: 0 },
  expandItems: false,
  windowAt: 0,
  topShown: false,
  stickyShown: false,
  stickyTop: null,
  stickySection: null,
  windowed: false,
  noTopFloat: false,
  listNameWidth: 0,
  redrawEveryScroll: false,
  repoFound: [],
  repoManual: [],
  repoHidden: {},
  repoCounts: {},
  repoRoot: '',
  repoForm: false,
  repoPath: '',
  repoNote: '',
  pollTick: 0,
  polling: false,
  allLoaded: false,
  allStatus: '',
  diffGen: 0,
  allFull: {},
  diffSectionClosed: {},
  images: [],
  galleryRestore: null,
  changeFocus: '',
  wide: false,
  enhance: { phase: 'idle', original: '', filled: '', docs: [], pending: '', abort: null, stage: '' },
  version: '',
  typst: null,
  look: null,
  typeset: {},
  textView: false,
  answerPics: {},
  wrapup: {
    asked: [],
    active: [],
    running: [],
    agents: [],
    startedAt: 0,
    branch: '',
    pushedAt: 0,
    shipAt: 0,
    background: false,
    commitIntents: 0,
    commitIntentUntil: 0,
    turnOpen: false,
    resyncCount: false,
    doneAt: 0,
    doneEditAt: 0,
    editAt: 0,
    commitAt: 0,
    startHead: null,
    head: null,
    upstream: false,
    ahead: 0,
    lastCount: 0,
  },
}

export async function loadVersion($) {
  try {
    const manifest = JSON.parse(await hostFsRead($, hostPluginRoot($) + '/.claude-plugin/plugin.json'))
    state.version = String(manifest.version || '')
  } catch (error) {
    modLog($, 'version read failed: ' + messageOf(error).slice(0, 200))
  }
}

export function invalidatePane($) {
  if (state.isOpen) hostUiInvalidate($, 'ui.render')
}

export function resetPaneScroll($) {
  state.allScroll = { view: '', offset: 0, body: state.allScroll.body }
  Promise.resolve()
    .then(() => hostUiScroll($, { in: PANE, to: 'start', block: 'start' }))
    .catch(() => {})
}

export function scrollPaneToTop($) {
  return hostUiScroll($, { in: PANE, to: 'start', block: 'start' }).then(() => hostUiInvalidate($, 'ui.render'))
}

export async function cachedHome($) {
  if (!state.home) state.home = (await homeOf($)) || ''
  return state.home
}

export async function cachedMultiplexer($) {
  if (typeof state.multiplexer === 'boolean') return state.multiplexer
  try {
    state.multiplexer = ((await hostEnvGet($, 'TERM_PROGRAM')) || '') === 'herdr'
  } catch {
    return false
  }
  return state.multiplexer
}

export function noteScreen(e) {
  state.screenColumns = (e.surface !== 'desktop' && e.viewport && e.viewport.columns) || 0
}

export function isNarrowScreen() {
  return state.screenColumns > 0 && state.screenColumns < NARROW_COLUMNS
}

export function paneRequest() {
  return { id: PANE, title: 'syafiqkit', focus: true, closeOnEscape: true, columns: 110, ...(isNarrowScreen() ? { placement: 'full', rows: NARROW_PANE_ROWS } : {}) }
}

export async function openPaneWindow($, label) {
  try {
    const opened = await hostUiOpen($, paneRequest())
    if (!opened || !opened.isPlaced) modLog($, 'open ' + label + ': not placed')
  } catch (error) {
    modLog($, 'open ' + label + ' failed: ' + messageOf(error).slice(0, 200))
    state.isOpen = false
    hostUiInvalidate($, 'ui.render')
    throw error
  }
}

export async function redrawBandAfterClose($) {
  try {
    await hostClockSleep($, CLOSE_REDRAW_MS)
    if (!state.isOpen) hostUiInvalidate($, 'ui.render')
  } catch (error) {
    modLog($, 'close redraw failed: ' + messageOf(error).slice(0, 200))
  }
}

const picturesTick = atom({ plugin: 'syafiqkit', key: 'picturesTick' }, 0)

let picturesBumpDue = false
let picturesBumpAt = 0

export async function bumpPictures($) {
  if (picturesBumpDue && Date.now() - picturesBumpAt < PICTURES_BUMP_STALE_MS) return
  picturesBumpDue = true
  picturesBumpAt = Date.now()
  try {
    await hostClockSleep($, PICTURES_BUMP_MS)
  } catch {}
  picturesBumpDue = false
  try {
    await update($, picturesTick, (tick) => (tick ?? 0) + 1)
  } catch {}
}
