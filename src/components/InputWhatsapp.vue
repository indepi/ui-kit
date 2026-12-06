<template>
  <q-input
    class="q-mb-sm"
    ref="internalRef"
    :autofocus="autofocus"
    :filled="!outlined"
    unmasked-value
    v-model="model"
    :label="label"
    dense
    :rules="rules"
    lazy-rules="ondemand"
    :hint="hint"
    mask="+## # #### ######"
    hide-hint
    placeholder="+54 9 1234 123456"
  >
    <template #prepend>
      <q-icon name="mdi-whatsapp" />
    </template>

    <!--
    <template #append>
      <q-icon v-if="hint != ''" name="info_outline" class="cursor-pointer">
        <q-tooltip v-if="!$q.screen.lt.md">{{ hint }}</q-tooltip>
        <q-popup-proxy v-if="$q.screen.lt.md">
          <q-banner dense class="bg-grey-8 text-white">
            <span class="text-caption">{{ hint }}</span>
          </q-banner>
        </q-popup-proxy>
      </q-icon>
    </template>
    -->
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
