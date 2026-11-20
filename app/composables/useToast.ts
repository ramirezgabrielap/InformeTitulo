const TOAST_DURATION_MS = 2500

let hideTimer: ReturnType<typeof setTimeout> | undefined

export function useToast() {
  const message = useState<string | null>('toast-message', () => null)

  function showToast(text: string) {
    message.value = text
    clearTimeout(hideTimer)
    hideTimer = setTimeout(() => (message.value = null), TOAST_DURATION_MS)
  }

  return { message, showToast }
}
