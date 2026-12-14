import { hostFsExists, hostFsRead, hostFsWrite, hostProcessRun } from '../core/api.js'
import { MOSHI_HOOK, MOSHI_SKILL, MOSHI_MAX_BASE64, WHATSAPP_CREDS, MOSHI_STEPS, MOSHI_VISUALS, PREVIEW_TIMEOUT_MS } from '../core/constants.js'
import { homeOf, messageOf } from '../core/format.js'
import { modLog } from '../core/log.js'
import { state } from '../core/state.js'
import { hashOf } from '../docs/images.js'

export async function hasMoshi($) {
  if (typeof state.moshi === 'boolean') return state.moshi
  try {
    const home = await homeOf($)
    if (!home || home.includes('"')) return false
    const hook = await hostFsExists($, home + MOSHI_HOOK)
    const skill = await hostFsExists($, home + MOSHI_SKILL)
    state.moshi = Boolean(hook) && Boolean(skill)
    return state.moshi
  } catch {
    return false
  }
}

export async function hasWhatsApp($) {
  if (typeof state.whatsapp === 'boolean') return state.whatsapp
  try {
    const home = await homeOf($)
    if (!home) return false
    state.whatsapp = Boolean(await hostFsExists($, home + WHATSAPP_CREDS))
    return state.whatsapp
  } catch {
    return false
  }
}

function escapeHtml(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function moshiPage(jpegBase64, name, caption) {
  const note = caption ? '<p>' + escapeHtml(caption) + '</p>' : ''
  return (
    '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<style>html,body{margin:0;background:var(--background);color:var(--muted-foreground);font:13px -apple-system,system-ui,sans-serif}' +
    'img{display:block;width:100%;height:auto}p{margin:6px 8px}</style></head><body>' +
    '<img src="data:image/jpeg;base64,' + jpegBase64 + '" alt="' + escapeHtml(name) + '">' + note + '</body></html>'
  )
}

function moshiLine(file, title) {
  return '::moshi-visual{file="' + file + '" title="' + String(title).replace(/[\s"\\{}]+/g, ' ').trim().slice(0, 80) + '"}'
}

export async function moshiVisual($, image) {
  try {
    const home = await homeOf($)
    if (!home) return ''
    const dir = home + MOSHI_VISUALS
    const base = image.name.replace(/\.[^.]+$/, '').replace(/[^A-Za-z0-9_-]+/g, '-').slice(0, 40) || 'picture'
    const key = hashOf(image.path + ':' + (image.bytes || 0))
    const page = dir + '/' + base + '-' + key + '.html'
    const scratch = home + '/.claude/doc-pane-cache/answers'
    await hostFsWrite($, scratch + '/.keep', 'ok')
    for (const [side, quality] of MOSHI_STEPS) {
      const jpeg = scratch + '/moshi-' + key + '-' + side + '.jpg'
      const ran = await hostProcessRun($, ['sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', String(quality), '-Z', String(side), image.path, '--out', jpeg], { timeoutMs: PREVIEW_TIMEOUT_MS })
      if (ran.exitCode !== 0) {
        modLog($, 'moshi visual ' + image.path + ': sips failed: ' + (ran.stderr || '').trim().slice(0, 200))
        return ''
      }
      const { base64 } = await hostFsRead($, jpeg, { as: 'bytes' })
      if (!base64 || base64.length > MOSHI_MAX_BASE64) continue
      await hostFsWrite($, page, moshiPage(base64, image.name, image.caption))
      return moshiLine(page, image.caption || image.name)
    }
    modLog($, 'moshi visual ' + image.path + ': still over 512 KB after shrinking')
  } catch (error) {
    modLog($, 'moshi visual ' + image.path + ': ' + messageOf(error).slice(0, 200))
  }
  return ''
}
