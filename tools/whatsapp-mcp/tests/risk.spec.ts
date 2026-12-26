import { afterAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileRisk, nameRisk } from '../src/risk.ts'

const dir = mkdtempSync(join(tmpdir(), 'wa-risk-'))
afterAll(() => rmSync(dir, { recursive: true, force: true }))

function save(name: string, bytes: Buffer | string): string {
  const path = join(dir, name)
  writeFileSync(path, bytes)
  return path
}

function zip(entries: string[], locked = false): Buffer {
  const files: Buffer[] = []
  const directory: Buffer[] = []
  let offset = 0
  for (const entry of entries) {
    const name = Buffer.from(entry)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(name.length, 26)
    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE(locked ? 1 : 0, 8)
    central.writeUInt16LE(name.length, 28)
    central.writeUInt32LE(offset, 42)
    files.push(local, name)
    directory.push(central, name)
    offset += local.length + name.length
  }
  const size = directory.reduce((total, part) => total + part.length, 0)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(entries.length, 10)
  end.writeUInt32LE(size, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...files, ...directory, end])
}

describe('file risk', () => {
  test('a program is blocked by its name, however it is written', () => {
    expect(nameRisk('Kad Jemputan.APK')).toBe('blocked')
    expect(nameRisk('setup.exe. ')).toBe('blocked')
    expect(nameRisk('resit.pdf')).toBeNull()
    expect(nameRisk('gambar.zip')).toBe('warn')
    expect(nameRisk('dokumen.rar')).toBe('blocked')
    expect(nameRisk('dokumen.7z')).toBe('blocked')
  })

  test('a program is blocked by what it is, whatever it is called', () => {
    expect(fileRisk(save('1', 'MZfake'), 'slip.pdf')).toBe('blocked')
    expect(fileRisk(save('2', zip(['AndroidManifest.xml'])), 'kad.pdf')).toBe('blocked')
  })

  test('a zip is blocked when it holds a program or is locked, and warned otherwise', () => {
    expect(fileRisk(save('3', zip(['a.jpg', 'folder/b.exe'])), 'gambar.zip')).toBe('blocked')
    expect(fileRisk(save('4', zip(['[Content_Types].xml', 'run.exe'])), 'senarai.docx')).toBe('blocked')
    expect(fileRisk(save('5', zip(['ic.pdf'], true)), 'ic.zip')).toBe('blocked')
    expect(fileRisk(save('6', zip(['ic.pdf', 'lesen.jpg'])), 'dokumen.zip')).toBe('warn')
    expect(fileRisk(save('7', 'PK\x03\x04 broken'), 'x.pdf')).toBe('blocked')
  })

  test('ordinary and Office files pass, macro files are warned', () => {
    const office = zip(['[Content_Types].xml', 'word/document.xml'])
    expect(fileRisk(save('8', '%PDF-1.7'), 'resit.pdf')).toBeNull()
    expect(fileRisk(save('9', office), 'senarai.docx')).toBeNull()
    expect(fileRisk(save('10', office), 'senarai.docm')).toBe('warn')
  })

  test('cheap tricks do not get past', () => {
    const program = zip(['invoice.exe'])
    const many = [...Array.from({ length: 5001 }, (_, n) => `${n}.jpg`), 'run.exe']
    expect(fileRisk(save('11', zip(many)), 'a.zip')).toBe('blocked')
    expect(fileRisk(save('12', Buffer.concat([Buffer.from([0]), program])), 'a.pdf')).toBe('blocked')
    expect(fileRisk(save('13', Buffer.concat([program, Buffer.alloc(70000, 'x')])), 'a.zip')).toBe('blocked')
    expect(fileRisk(save('14', zip(['inner.zip'])), 'a.zip')).toBe('blocked')
    expect(fileRisk(save('15', program), '')).toBe('blocked')
    expect(nameRisk('run.url')).toBe('blocked')
    expect(fileRisk(save('16', zip(['[Content_Types].xml', 'word/vbaProject.bin'])), 'gaji.docx')).toBe('warn')
    expect(fileRisk(save('17', zip(['[Content_Types].xml', 'gmail.com/'])), 's.docx')).toBeNull()
  })

  test('chance bytes in a photo and a text file are not taken for a zip or a program', () => {
    const photo = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.from('PK\x05\x06', 'latin1'), Buffer.alloc(100, 7)])
    expect(fileRisk(save('18', photo), '')).toBeNull()
    expect(fileRisk(save('19', 'PK HEM senarai pelajar'), 'senarai.txt')).toBeNull()
    expect(fileRisk(save('20', zip(['inner.tar.bz2'])), 'a.zip')).toBe('blocked')
  })

  test('a hidden character or a second header cannot disguise a program', () => {
    const disguised = zip(['pic.jpg'])
    disguised.write('run.exe', 30)
    expect(fileRisk(save('21', disguised), 'a.zip')).toBe('blocked')
    expect(fileRisk(save('22', zip(['run.exe\0.jpg'])), 'a.zip')).toBe('blocked')
  })
})
