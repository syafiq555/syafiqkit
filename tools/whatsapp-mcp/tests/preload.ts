import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

process.env.SYAFIQKIT_TZ = 'Asia/Kuala_Lumpur'
process.env.WHATSAPP_CONFIG_DIR = mkdtempSync(join(tmpdir(), 'whatsapp-mcp-test-'))
