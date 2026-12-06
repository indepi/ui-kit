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
    lazy-rules="ondemand"
    type="url"
    :hint="hint"
    hide-hint
  >
    <template #prepend>
      <q-icon name="link" />
    </template>
  </q-input>
</template>

<script setup>
import { computed, useTemplateRef } from 'vue';
import { core } from '../core/core';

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
  required: {
    type: Boolean,
    required: false,
    default: false,
  },
});

const outlined = computed(() => core.ui.useOutlinedInputs());

const rules = computed(() => {
  const rules = [(value) => !value || core.rules.url(value)];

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
