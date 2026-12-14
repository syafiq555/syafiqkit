import { hostUiResolve } from '../core/api.js'
import { childFilesOf } from '../core/format.js'
import { invalidatePane, resetPaneScroll, state } from '../core/state.js'
import { loadDoc, readDecision, submitPrompt } from '../docs/reader.js'

export function paneContext($, e) {
  const atoms = hostUiResolve($, e)
  const redraw = () => invalidatePane($)

  const goto = (view) => {
    state.view = view
    state.showMore = false
    state.allScroll = { view: '', offset: 0, body: state.allScroll.body }
    redraw()
  }

  const open = async (doc) => {
    state.docBack = null
    await loadDoc($, doc)
    redraw()
  }

  const openDecision = async (index) => {
    const file = childFilesOf(state.current)[index]
    if (!file) return
    state.decisionOpen = file.path
    state.decisionSection = -1
    state.decisionListAt = -1
    state.showMore = false
    state.view = 'decision'
    resetPaneScroll($)
    redraw()
    if (state.decisionTexts[file.path] === undefined) {
      state.decisionTexts[file.path] = await readDecision($, file)
      redraw()
    }
  }

  const openChild = async (doc, path) => {
    await open(doc)
    const index = childFilesOf(doc).findIndex((file) => file.path === path)
    if (index >= 0) await openDecision(index)
  }

  const sendNow = (title, text, reopen) => {
    if (reopen) state.reopen = reopen
    return submitPrompt($, text, 'Sent: ' + title.toLowerCase())
  }

  const bindField = (field) => (value) => {
    state[field] = value
    redraw()
  }

  return { e, ...atoms, redraw, goto, open, openDecision, openChild, sendNow, bindField }
}
