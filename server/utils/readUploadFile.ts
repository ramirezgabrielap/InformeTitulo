import type { H3Event } from 'h3'

export async function readUploadFile(event: H3Event) {
  const parts = await readMultipartFormData(event)
  const file = parts?.find(part => part.name === 'file')
  if (!file?.filename) throw createError({ status: 400, message: 'Falta el archivo.' })
  return { fileName: file.filename, content: file.data }
}
