export type BlockVerdict = 'blocked' | 'login_wall' | 'not_found'

export interface PageSignature {
  id: string
  verdict: BlockVerdict
  title?: RegExp
  body?: RegExp
  thinOnly: boolean
}

export const THIN_TEXT = 400
export const SHORT_PAGE = 2000

export const BLOCK_STATUS: Record<number, BlockVerdict> = {
  202: 'blocked',
  401: 'login_wall',
  403: 'blocked',
  405: 'blocked',
}

export const SIGNATURES: PageSignature[] = [
  { id: 'access-denied-title', verdict: 'blocked', title: /^\s*access to this page has been denied/i, thinOnly: false },
  { id: 'cloudflare-interstitial', verdict: 'blocked', title: /^\s*(just a moment|attention required)/i, thinOnly: false },
  { id: 'prove-your-humanity', verdict: 'blocked', title: /^\s*(reddit\s*[-:|]\s*)?prove your humanity/i, thinOnly: false },
  { id: 'reddit-login-wall', verdict: 'login_wall', title: /^\s*welcome to reddit\s*$/i, thinOnly: false },
  { id: 'robot-check-title', verdict: 'blocked', title: /^\s*(are you a (robot|human)|verify you are (a )?human|robot or human|pardon our interruption|security check|access denied|request blocked)/i, thinOnly: true },
  { id: 'login-title', verdict: 'login_wall', title: /^\s*(log ?in|sign ?in)\b/i, thinOnly: true },
  { id: 'social-crawler-notice', verdict: 'blocked', body: /has been identified as a social crawler/i, thinOnly: false },
  { id: 'anubis', verdict: 'blocked', body: /id=["']anubis_version["']/i, thinOnly: false },
  { id: 'imperva-sec-cpt', verdict: 'blocked', body: /id=["']sec-if-cpt-container["']/i, thinOnly: false },
  { id: 'cloudflare-challenge', verdict: 'blocked', body: /cf-chl|__cf_chl_/i, thinOnly: true },
  { id: 'captcha', verdict: 'blocked', body: /g-recaptcha|h-captcha|hcaptcha|cf-turnstile|px-captcha|captcha-delivery|captcha[-_]?(container|wrapper|form|challenge)|id=["']captcha|solve the captcha|complete the captcha/i, thinOnly: true },
  { id: 'enable-javascript', verdict: 'blocked', body: /(enable javascript and cookies to continue|please enable javascript to (view|continue|use))/i, thinOnly: true },
  { id: 'soft-404-title', verdict: 'not_found', title: /^\s*(404\b|page not found|not found\b|error 404)/i, thinOnly: true },
]

export const LOGIN_PATH = /\/(accounts\/login|login|signin|sign-in|sign_in|users\/sign_in|i\/flow\/login|auth\/login|sso\/login)(\/|$|\?)/i

export interface SignatureHit {
  id: string
  verdict: BlockVerdict
}

export function matchSignature(title: string, html: string, textChars: number): SignatureHit | null {
  const thin = textChars < SHORT_PAGE
  for (const sig of SIGNATURES) {
    if (sig.thinOnly && !thin) continue
    if (sig.title && sig.title.test(title)) return { id: sig.id, verdict: sig.verdict }
    if (sig.body && sig.body.test(html)) return { id: sig.id, verdict: sig.verdict }
  }
  return null
}
