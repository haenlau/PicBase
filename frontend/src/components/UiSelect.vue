<template>
  <div ref="rootRef" class="ui-select" :class="[`ui-select--${size}`, { 'is-open': isOpen }]">
    <button
      type="button"
      class="ui-select-trigger"
      :aria-expanded="isOpen"
      aria-haspopup="listbox"
      @click="toggle"
      @keydown.escape="close"
    >
      <span class="ui-select-label">{{ selectedLabel }}</span>
      <v-icon size="15" class="ui-select-chevron">mdi-chevron-down</v-icon>
    </button>

    <transition name="select-pop">
      <div v-if="isOpen" class="ui-select-menu" role="listbox">
        <button
          v-for="opt in normalizedOptions"
          :key="opt.value"
          type="button"
          role="option"
          class="ui-select-option"
          :class="{ selected: opt.value === modelValue }"
          :aria-selected="opt.value === modelValue"
          @click="selectOption(opt.value)"
        >
          <span class="ui-select-option-text">{{ opt.label }}</span>
          <v-icon v-if="opt.value === modelValue" size="14" class="ui-select-check">mdi-check</v-icon>
        </button>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: ''
  },
  options: {
    type: Array,
    default: () => []
  },
  placeholder: {
    type: String,
    default: '请选择'
  },
  size: {
    type: String,
    default: 'md'
  }
})

const emit = defineEmits(['update:modelValue'])

const rootRef = ref(null)
const isOpen = ref(false)

const normalizedOptions = computed(() =>
  props.options.map(item =>
    typeof item === 'object' && item !== null
      ? { value: item.value, label: item.label }
      : { value: item, label: String(item) }
  )
)

const selectedLabel = computed(() => {
  const found = normalizedOptions.value.find(opt => opt.value === props.modelValue)
  return found ? found.label : props.placeholder
})

function toggle() {
  isOpen.value = !isOpen.value
}

function close() {
  isOpen.value = false
}

function selectOption(value) {
  emit('update:modelValue', value)
  close()
}

function handleOutsideClick(e) {
  if (rootRef.value && !rootRef.value.contains(e.target)) {
    close()
  }
}

onMounted(() => {
  document.addEventListener('mousedown', handleOutsideClick)
})

onUnmounted(() => {
  document.removeEventListener('mousedown', handleOutsideClick)
})
</script>

<style scoped>
.ui-select {
  position: relative;
  width: 100%;
  min-width: 0;
}

.ui-select-trigger {
  width: 100%;
  height: 36px;
  padding: 0 10px 0 12px;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background: var(--bg-primary);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  color: var(--text-primary);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  outline: none;
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast), background var(--transition-fast);
}

.ui-select--sm .ui-select-trigger {
  height: 32px;
  padding: 0 9px 0 11px;
  font-size: 12.5px;
  border-radius: var(--radius-xs);
}

.ui-select--studio .ui-select-trigger {
  height: 34px;
  background: var(--bg-secondary);
  font-size: 13px;
}

.ui-select-trigger:hover {
  border-color: var(--border-hover);
}

.ui-select.is-open .ui-select-trigger,
.ui-select-trigger:focus-visible {
  background: var(--bg-secondary);
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-ring);
}

.ui-select-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: left;
}

.ui-select-chevron {
  color: var(--text-tertiary);
  flex-shrink: 0;
  transition: transform 0.16s ease, color var(--transition-fast);
}

.ui-select.is-open .ui-select-chevron {
  transform: rotate(180deg);
  color: var(--accent);
}

.ui-select-menu {
  position: absolute;
  top: calc(100% + 5px);
  left: 0;
  min-width: 100%;
  max-height: 248px;
  overflow-y: auto;
  padding: 4px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  box-shadow: var(--shadow-lg);
  z-index: 980;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ui-select-option {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 7px 10px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  white-space: nowrap;
  transition: background var(--transition-fast), color var(--transition-fast);
}

.ui-select-option:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.ui-select-option.selected {
  background: var(--accent-light);
  color: var(--accent);
}

.ui-select-option-text {
  overflow: hidden;
  text-overflow: ellipsis;
}

.ui-select-check {
  flex-shrink: 0;
}

.select-pop-enter-active,
.select-pop-leave-active {
  transition: opacity 0.12s ease, transform 0.12s cubic-bezier(0.16, 1, 0.3, 1);
}

.select-pop-enter-from,
.select-pop-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.98);
}
</style>
