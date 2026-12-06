<template>
  <q-input
    ref="internalRef"
    class="q-mb-sm"
    :autofocus="autofocus"
    :filled="!outlined"
    v-model="model"
    :label="label"
    dense
    :rules="rules"
    type="email"
    :hint="hint"
    hide-hint
  >
    <template #prepend>
      <q-icon name="email" />
    </template>
  </q-input>
</template>

<script setup>
import { core } from '../core/core';
import { computed } from 'vue';
import { useTemplateRef } from 'vue';
const internalRef = useTemplateRef('internalRef');
const model = defineModel();
const props = defineProps({
  label: {
    type: String,
    required: false,
  },
  hint: {
    type: String,
    required: false,
    default: '',
  },
  autofocus: {
    type: Boolean,
    required: false,
    default: false,
  },
  modelValue: {
    type: String,
  },
  required: {
    type: Boolean,
    required: false,
    default: false,
  },
});

const outlined = computed(() => {
  return core.ui.useOutlinedInputs();
});

const rules = computed(() => {
  const rules = [
    (value) => (!props.required && !value) || core.rules.email(value),
  ];

  if (props.required) {
    rules.push(core.rules.required);
  }

  return rules;
});

function focus() {
  internalRef.value.focus();
}

defineExpose({ focus });
</script>
