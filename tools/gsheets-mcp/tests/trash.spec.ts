import { expect, test } from 'bun:test'
import { trashPatch } from '../src/tools.ts'

test('trashing sets trashed true', () => {
  expect(trashPatch()).toEqual({ trashed: true })
})

test('restore takes the file back out of the bin', () => {
  expect(trashPatch(true)).toEqual({ trashed: false })
})
