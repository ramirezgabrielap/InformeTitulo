const UNEXPECTED_MESSAGE = 'Ocurrió un error. Intenta de nuevo.'

export function getErrorMessage(error: unknown): string {
  const { statusCode, data } = error as { statusCode?: number, data?: { message?: string } }
  if (statusCode !== undefined && statusCode >= 500) return UNEXPECTED_MESSAGE
  return data?.message ?? UNEXPECTED_MESSAGE
}
