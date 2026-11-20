export function getErrorMessage(error: unknown): string {
  const message = (error as { data?: { message?: string } }).data?.message
  return message ?? 'Ocurrió un error. Intenta de nuevo.'
}
