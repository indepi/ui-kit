<template>
  <q-input
    ref="internalRef"
    class="full-width q-mb-sm"
    :autofocus="autofocus"
    :filled="!outlined"
    dense
    type="tel"
    v-model="localValue"
    :label="label"
    :hint="hint"
    mask="###.###.###.###,##"
    :rules="rules"
    lazy-rules="ondemand"
    reverse-fill-mask
    :readonly="readonly"
    input-class="text-right"
    @focus="moveCursorToEnd"
    hide-hint
  >
    <template #prepend>
      <div class="currency-selector text-primary">
        {{ selectedCurrency?.symbol }}
        <q-menu v-if="!readonly && !lockSymbol">
          <q-list>
            <q-item
              v-for="c in currencies"
              :key="c.id"
              clickable
              v-close-popup
              @click="selectedCurrency = c"
            >
              <q-item-section avatar>
                <q-avatar color="grey-3" text-color="primary">
                  {{ c.symbol }}
                </q-avatar>
              </q-item-section>
              <q-item-section>{{ c.description }}</q-item-section>
            </q-item>
          </q-list>
        </q-menu>
      </div></template
    >
  </q-input>
</template>

<script setup>
import { core } from '../core/core';
import { computed, onMounted, ref, useTemplateRef } from 'vue';

const internalRef = useTemplateRef('internalRef');
const model = defineModel({ required: true });
const props = defineProps({
  label: { type: String, required: false },
  hint: { type: String, required: false, default: '' },
  autofocus: { type: Boolean, required: false, default: false },
  required: { type: Boolean, required: false, default: false },
  symbol: { type: String, required: false, default: '$' },
  readonly: { type: Boolean, required: false, default: false },
  lockSymbol: { type: Boolean, required: false, default: false },
});

const currencies = ref([]);
const defaultCurrency = ref(null);

onMounted(() => {
  currencies.value = core.moneyPlugin.getCurrencies();
  defaultCurrency.value = core.moneyPlugin.getDefaultCurrency();
});

const outlined = computed(() => core.ui.useOutlinedInputs());

const selectedCurrency = computed({
  get() {
    return model.value.currency || defaultCurrency.value;
  },
  set(currency) {
    model.value = { value: localValue.value, currency };
  },
});

const localValue = computed({
  get() {
    let amount = 0;
    if (model.value.value) {
      amount =
        typeof model.value.value === 'string'
          ? parseFloat(model.value.value)
          : model.value.value;
    }

    return amount.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  },
  set(value) {
    const inputValue = value.trim();
    if (!inputValue) {
      model.value = { value: 0, currency: selectedCurrency.value };
      return;
    }

    const digits = inputValue.replace(/\D/g, '');
    const numericValue = inputValue.includes(',')
      ? Number(
          `${inputValue.split(',')[0].replace(/\D/g, '') || '0'}.${(
            inputValue.split(',')[1].replace(/\D/g, '') + '00'
          ).slice(0, 2)}`,
        )
      : Number(digits) / 100;

    model.value = {
      value: Number.isFinite(numericValue) ? numericValue.toFixed(2) : 0,
      currency: selectedCurrency.value,
    };
  },
});

const rules = computed(() => {
  const result = [];
  if (props.required) {
    result.push(core.rules.required);
  }
  return result;
});

function focus() {
  internalRef.value.focus();
}

function moveCursorToEnd(event) {
  const input = event?.target;
  if (!input) return;

  input.focus();
  requestAnimationFrame(() => {
    const length = input.value?.length ?? 0;
    try {
      input.setSelectionRange(length, length);
    } catch (error) {}
  });
}

defineExpose({ focus });
</script>
<style lang="sass" scoped>
.currency-selector
  font-size: 20px
  cursor: pointer
</style>
