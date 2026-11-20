export function useFormActions(afterSuccess: () => Promise<unknown>) {
  const { showToast } = useToast()
  const isFormOpen = ref(false)
  const isConfirmOpen = ref(false)
  const errorMessage = ref('')
  const isWorking = ref(false)

  function openForm() {
    errorMessage.value = ''
    isFormOpen.value = true
  }

  async function runAction(action: () => Promise<unknown>, toastText: string) {
    isWorking.value = true
    errorMessage.value = ''
    try {
      await action()
      isFormOpen.value = false
      isConfirmOpen.value = false
      await afterSuccess()
      showToast(toastText)
    } catch (error) {
      errorMessage.value = getErrorMessage(error)
      isConfirmOpen.value = false
    } finally {
      isWorking.value = false
    }
  }

  return { isFormOpen, isConfirmOpen, errorMessage, isWorking, openForm, runAction }
}
