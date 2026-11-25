<script setup lang="ts">
import type { Parameter } from './ParametersTable.vue'

const { user: currentUser } = useUserSession()
const { data: parameters, refresh } = useFetch<Parameter[]>('/api/settings/parameters', { default: () => [] })
const { isFormOpen, errorMessage, isWorking, openForm: showForm, runAction } = useFormActions(refresh)

const canEdit = computed(() => currentUser.value?.isAdmin === true)
const editingParameter = ref<Parameter | null>(null)

function openForm(parameter: Parameter) {
  editingParameter.value = parameter
  showForm()
}

function saveParameter(value: number) {
  const parameter = editingParameter.value
  if (!parameter) return
  const request = () => $fetch(`/api/settings/parameters/${parameter.key}`, { method: 'PUT', body: { value } })
  runAction(request, 'Cambios guardados')
}
</script>

<template>
  <section>
    <div class="flex h-[50px] items-center pr-4 pl-5">
      <h2 class="text-[13px] font-semibold">
        Parámetros
      </h2>
    </div>

    <ParametersTable :parameters="parameters" :can-edit="canEdit" @edit="openForm" />

    <ParameterFormDialog
      v-model:open="isFormOpen"
      :parameter="editingParameter"
      :error-message="errorMessage"
      :is-saving="isWorking"
      @submit="saveParameter"
    />
  </section>
</template>
