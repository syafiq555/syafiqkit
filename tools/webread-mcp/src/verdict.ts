import type { Extracted } from './extract.ts'
import { BLOCK_STATUS, LOGIN_PATH, SHORT_PAGE, THIN_TEXT, matchSignature } from './signatures.ts'

export type Verdict = 'real' | 'login_wall' | 'blocked' | 'too_thin' | 'not_found' | 'rate_limited' | 'error'

export interface Facts {
  status: number
  kind: 'html' | 'text' | 'pdf' | 'binary'
  requestedUrl: string
  finalUrl: string
  html: string
  extracted: Extracted | null
  textChars: number
}

export interface Judgement {
  verdict: Verdict
  reason: string
}

const SHELL_SCRIPTS = 5

function loginRedirect(requestedUrl: string, finalUrl: string): boolean {
  try {
    const wanted = new URL(requestedUrl)
    const landed = new URL(finalUrl)
    return LOGIN_PATH.test(landed.pathname + landed.search) && !LOGIN_PATH.test(wanted.pathname + wanted.search)
  } catch {
    return false
  }
}

export function judge(facts: Facts): Judgement {
  const { status, kind, extracted, html, textChars } = facts
  if (status === 429) return { verdict: 'rate_limited', reason: 'The site answered 429 Too Many Requests' }
  if (status >= 500) return { verdict: 'error', reason: `The site answered ${status}` }

  if (kind === 'html' && extracted) {
    const hit = matchSignature(extracted.title, html, textChars)
    if (hit && hit.verdict !== 'not_found') return { verdict: hit.verdict, reason: `Matched block signature ${hit.id}` }
  }
  if (status === 404 || status === 410) return { verdict: 'not_found', reason: `The site answered ${status}` }
  const byStatus = BLOCK_STATUS[status]
  if (byStatus) return { verdict: byStatus, reason: `The site answered ${status}` }
  if (status >= 400) return { verdict: 'error', reason: `The site answered ${status}` }

  if (kind === 'binary') return { verdict: 'error', reason: 'Not a page: binary content that cannot be read as text' }
  if (kind !== 'html' || !extracted) {
    return textChars === 0 ? { verdict: 'too_thin', reason: 'The body is empty' } : { verdict: 'real', reason: 'Text or PDF body' }
  }

  const hit = matchSignature(extracted.title, html, textChars)
  if (hit) return { verdict: hit.verdict, reason: `Matched signature ${hit.id}` }
  if (loginRedirect(facts.requestedUrl, facts.finalUrl)) return { verdict: 'login_wall', reason: 'Redirected to a login page' }
  if (extracted.hasPasswordInput && textChars < SHORT_PAGE) return { verdict: 'login_wall', reason: 'A password form dominates the page' }
  if (textChars < THIN_TEXT && (extracted.scriptCount > 0 || extracted.ogTitle)) {
    const why = extracted.scriptCount > 0 ? `beside ${extracted.scriptCount} scripts: the page builds itself in JavaScript` : 'beside og tags: a link-preview stub, not the page'
    return { verdict: 'too_thin', reason: `Only ${textChars} characters of text ${why}` }
  }
  if (!extracted.ogTitle && extracted.scriptCount >= SHELL_SCRIPTS && textChars < SHORT_PAGE) {
    return { verdict: 'too_thin', reason: 'A script shell with no og:title and little text' }
  }
  return { verdict: 'real', reason: 'Page text extracted' }
}
