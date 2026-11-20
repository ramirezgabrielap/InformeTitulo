import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { getLogosPath } from './logosPath'

export async function writeLogoFile(fileName: string, bytes: Uint8Array) {
  await mkdir(getLogosPath(), { recursive: true })
  await writeFile(join(getLogosPath(), fileName), bytes)
}

export function readLogoFile(fileName: string) {
  return readFile(join(getLogosPath(), fileName))
}

export async function deleteLogoFile(fileName: string) {
  await rm(join(getLogosPath(), fileName), { force: true })
}
