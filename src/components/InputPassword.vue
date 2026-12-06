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
    :hint="hint"
    :type="type"
    hide-hint
  >
    <template #prepend>
      <q-icon name="lock" />
    </template>
    <template #append>
      <q-icon
        :name="showPassword ? 'visibility' : 'visibility_off'"
        class="cursor-pointer"
        @click="showPassword = !showPassword"
      />
    </template>
  </q-input>
</template>
<script setup>
import { computed, ref, useTemplateRef } from 'vue';
import { core } from '../core/core';

const internalRef = useTemplateRef('internalRef');

const model = defineModel();
const showPassword = ref(false);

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

const type = computed(() => {
  return showPassword.value ? 'text' : 'password';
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
<style lang="sass" scoped></style>
