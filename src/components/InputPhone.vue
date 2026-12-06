<template>
  <q-input
    ref="internalRef"
    class="q-mb-sm"
    :autofocus="autofocus"
    :filled="!outlined"
    unmasked-value
    v-model="model"
    :label="label"
    dense
    :rules="rules"
    lazy-rules="ondemand"
    type="tel"
    :hint="hint"
    mask="+## #### #######"
    hide-hint
  >
    <template #prepend>
      <q-icon name="phone" />
    </template>
  </q-input>
</template>

<script setup>
import { computed, useTemplateRef } from 'vue';
import { core } from '../core/core';

const internalRef = useTemplateRef('internalRef');

const model = defineModel();

const outlined = computed(() => {
  return core.ui.useOutlinedInputs();
});

const rules = computed(() => {
  const rules = [];

  if (props.required) {
    rules.push(core.rules.required);
  }

  return rules;
});

function focus() {
  internalRef.value.focus();
}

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

defineExpose({ focus });
</script>
