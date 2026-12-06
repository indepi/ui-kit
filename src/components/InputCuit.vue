<template>
  <q-input
    ref="internalRef"
    class="q-mb-sm"
    :autofocus="autofocus"
    :filled="!outlined"
    v-model="model"
    mask="##-########-#"
    :label="label"
    dense
    :rules="rules"
    type="tel"
    :hint="hint"
    maxlength="13"
    hide-hint
  >
    <template #prepend>
      <q-icon name="perm_identity" />
    </template>
  </q-input>
</template>

<script setup>
import { computed } from 'vue';
import { core } from '../core/core';
import { useI18n } from 'vue-i18n';
const { t } = useI18n();

const props = defineProps({
  label: {
    type: String,
    required: false,
    default: 'CUIT/CUIL',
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

const model = defineModel();

function onlyDigits(value = '') {
  return String(value).replace(/\D/g, '');
}

function validateCuitDigits(digits) {
  if (!digits) return false;
  if (digits.length !== 11) return false;
  const nums = digits.split('').map((c) => parseInt(c, 10));
  const weights = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += nums[i] * weights[i];
  }
  const remainder = sum % 11;
  let expected = 11 - remainder;
  if (expected === 11) expected = 0;
  if (expected === 10) return false;
  return expected === nums[10];
}

const outlined = computed(() => core.ui.useOutlinedInputs());

const rules = computed(() => {
  const rulesArray = [];
  if (props.required) {
    rulesArray.push(core.rules.required);
  }

  // CUIT/CUIL validator
  rulesArray.push((val = '') => {
    const digits = onlyDigits(val);

    if (digits.length !== 11) {
      return t('missingDigitsForCUIT');
    }
    return validateCuitDigits(digits) || t('invalidCUIT');
  });

  return rulesArray;
});
</script>
