<script setup lang="ts">
import { X } from '@lucide/vue'

interface ChipOption {
  id: number
  name: string
}

const props = defineProps<{
  options: ChipOption[]
  inputId: string
  placeholder?: string
  emptyText: string
}>()

const selected = defineModel<ChipOption[]>({ required: true })

const query = ref('')
const isListOpen = ref(false)
const highlightedIndex = ref(0)
const inputElement = useTemplateRef('input')

const suggestions = computed(() => props.options.filter(option =>
  !selected.value.some(chip => chip.id === option.id) && matchesSearch(query.value, option.name)))

function addChip(option: ChipOption) {
  selected.value = [...selected.value, option]
  query.value = ''
  isListOpen.value = false
}

function removeChip(option: ChipOption) {
  selected.value = selected.value.filter(chip => chip.id !== option.id)
}

function showList() {
  isListOpen.value = true
  highlightedIndex.value = 0
}

function onKeydown(event: KeyboardEvent) {
  const lastIndex = suggestions.value.length - 1
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (!isListOpen.value) return showList()
    highlightedIndex.value = Math.min(highlightedIndex.value + 1, lastIndex)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    highlightedIndex.value = Math.max(highlightedIndex.value - 1, 0)
  } else if (event.key === 'Enter') {
    event.preventDefault()
    const option = suggestions.value[highlightedIndex.value]
    if (option && isListOpen.value) addChip(option)
  } else if (event.key === 'Backspace' && query.value === '') {
    const lastChip = selected.value.at(-1)
    if (lastChip) removeChip(lastChip)
  }
}
</script>

<template>
  <div>
    <div
      class="flex min-h-8 cursor-text flex-wrap gap-[5px] rounded-sm border border-line p-[3px] transition-[border-color,box-shadow] focus-within:border-blue focus-within:ring-3 focus-within:ring-blue/15"
      @click="inputElement?.focus(); showList()"
    >
      <span
        v-for="chip in selected"
        :key="chip.id"
        class="inline-flex h-6 items-center gap-1 rounded-[5px] bg-[#F1F1F3] pr-1 pl-2 text-xs"
      >
        {{ chip.name }}
        <button
          type="button"
          class="grid size-4 place-items-center rounded-[3px] text-text-3 hover:bg-[#E4E4E7] hover:text-text"
          :aria-label="`Quitar ${chip.name}`"
          @click.stop="removeChip(chip)"
        >
          <X class="size-3" />
        </button>
      </span>
      <input
        :id="inputId"
        ref="input"
        v-model="query"
        role="combobox"
        aria-autocomplete="list"
        :aria-expanded="isListOpen"
        :aria-controls="`${inputId}-list`"
        autocomplete="off"
        :placeholder="selected.length ? '' : placeholder"
        class="h-6 min-w-[120px] flex-1 bg-transparent px-1.5 text-xs outline-none placeholder:text-text-3"
        @focus="showList"
        @input="showList"
        @blur="isListOpen = false"
        @keydown="onKeydown"
      >
    </div>
    <ul
      v-if="isListOpen"
      :id="`${inputId}-list`"
      role="listbox"
      class="mt-1 max-h-40 overflow-y-auto rounded-sm border border-line bg-surface py-1"
    >
      <li
        v-for="(option, index) in suggestions"
        :key="option.id"
        role="option"
        :aria-selected="index === highlightedIndex"
        class="cursor-pointer px-2.5 py-1.5 text-[13px]"
        :class="{ 'bg-blue-soft text-blue': index === highlightedIndex }"
        @mousedown.prevent="addChip(option)"
        @mouseenter="highlightedIndex = index"
      >
        {{ option.name }}
      </li>
      <li v-if="suggestions.length === 0" class="px-2.5 py-1.5 text-[13px] text-text-3">
        {{ options.length ? 'Sin coincidencias' : emptyText }}
      </li>
    </ul>
  </div>
</template>
