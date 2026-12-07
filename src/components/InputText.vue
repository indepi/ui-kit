<template>
  <q-input
    ref="internalRef"
    :autofocus="autofocus"
    :class="['q-mb-sm', inputClass]"
    :filled="!outlined"
    v-model="model"
    :label="label"
    dense
    :rules="rules"
    lazy-rules="ondemand"
    :hint="hint"
    :type="type"
    :loading="loading"
    hide-hint
  >
    <template #append>
      <q-icon
        color="primary"
        v-if="copyButton"
        name="content_copy"
        class="cursor-pointer"
        @click="copyInputContent"
      />
    </template>
  </q-input>
</template>

<script setup>
import { computed, useTemplateRef } from 'vue';
import { core } from '../core/core';
import { useI18n } from 'vue-i18n';
const { t } = useI18n();

const internalRef = useTemplateRef('internalRef');

const modelValue = defineModel();

const model = computed({
  get() {
    return modelValue.value;
  },
  set(value) {
    if (props.uppercase && value) {
      modelValue.value = value.toUpperCase();
    } else {
      modelValue.value = value;
    }
  },
});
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
  small: {
    type: Boolean,
    required: false,
    default: false,
  },
  medium: {
    type: Boolean,
    required: false,
    default: true,
  },
  large: {
    type: Boolean,
    required: false,
    default: false,
  },
  memo: {
    type: Boolean,
    required: false,
    default: false,
  },
  required: {
    type: Boolean,
    required: false,
    default: false,
  },
  copyButton: {
    type: Boolean,
    required: false,
    default: false,
  },
  uppercase: {
    type: Boolean,
    required: false,
    default: false,
  },
  loading: {
    type: Boolean,
    required: false,
    default: false,
  },
});

const outlined = computed(() => {
  return core.ui.useOutlinedInputs();
});

const inputClass = computed(() => {
  if (props.small) {
    return 'small';
  }

  if (props.large) {
    return 'full-width';
  }

  if (props.memo) {
    return '';
  }

  return 'medium';
});

const rules = computed(() => {
  const rules = [];

  if (props.required) {
    rules.push(core.rules.required);
  }

  return rules;
});
const type = computed(() => {
  return props.memo ? 'textarea' : 'text';
});

function copyInputContent() {
  navigator.clipboard.writeText(model.value);
  core.ui.notifySuccess(t('copiedToClipboard'));
}

function focus() {
  internalRef.value.focus();
}

defineExpose({ focus });
</script>
<style lang="sass" scoped>
.small
  max-width: 200px

.medium
  max-width: 300px

.large
  max-width: 500px
</style>
