<template>
  <q-date
    minimal
    flat
    bordered
    v-model="sinceUntil"
    range
    :locale="dateLocale"
  />
</template>

<script setup>
import { computed } from 'vue';
import { format, parse } from 'date-fns';
import { core } from '../core/core';

const DATE_FORMAT = 'yyyy/MM/dd';
const dateLocale = core.dateUtils.getDateLocale();

const emit = defineEmits(['change']);
const model = defineModel();

const sinceUntil = computed({
  get() {
    let from = new Date();
    let to = new Date();

    if (model.value) {
      if (typeof model.value.from == 'string') {
        // Ajusta por si viene en formato de string
        from = new Date(model.value.from);
      } else {
        from = model.value.from;
      }

      if (typeof model.value.to == 'string') {
        // Ajusta por si viene en formato de string
        to = new Date(model.value.to);
      } else {
        to = model.value.to;
      }
    }

    const fromDateString = format(from, DATE_FORMAT);
    const toDateString = format(to, DATE_FORMAT);

    const result = { from: fromDateString, to: toDateString };

    return result;
  },
  set(value) {
    const fromDate = parse(value.from, DATE_FORMAT, new Date());
    const toDate = parse(value.to, DATE_FORMAT, new Date());

    const resultingRange = { from: fromDate, to: toDate };

    emit('update:modelValue', resultingRange);
    emit('change', resultingRange);
  },
});
</script>
<style lang="sass" scoped></style>
