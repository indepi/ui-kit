<template>
  <div class="row items-start">
    <div
      v-for="param in params"
      :key="param.name"
      style="width: 200px"
      class="q-ml-sm"
    >
      <slot
        v-if="$slots[`param-${param.type}`]"
        :name="`param-${param.type}`"
        :param="param"
        :values="values"
      />
      <DateSelector
        v-else-if="param.type === 'date'"
        :label="labelFor(param)"
        :min="minFor(param)"
        v-model="values[param.name]"
      />
      <q-input
        v-else
        dense
        :filled="!outlined"
        :label="labelFor(param)"
        v-model="values[param.name]"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import DateSelector from './DateSelector.vue';
import { core } from '../core/core';

// Formulario de los parámetros de un reporte. `params` es la lista
// [{ name, type }] que informa el backend y el v-model es el objeto
// { <nombre>: valor } con un valor por parámetro.
//
// El kit resuelve los tipos 'date' y de texto. Para cualquier otro tipo la
// app puede proveer el slot `param-<tipo>` (recibe `param` y `values`), por
// ejemplo `#param-resourceType`.
defineProps<{
  params: { name: string; type?: string }[];
}>();

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const values = defineModel<Record<string, any>>({ required: true });

const { t, te } = useI18n();

const outlined = computed(() => core.ui.useOutlinedInputs());

// Parámetros de fecha con traducción propia; el resto muestra su nombre.
const TRANSLATED_PARAMS = ['since', 'until', 'created_since', 'created_until'];

function labelFor(param: { name: string }) {
  return TRANSLATED_PARAMS.includes(param.name) && te(param.name)
    ? t(param.name)
    : param.name;
}

// until no puede ser anterior a since, ni created_until a created_since.
function minFor(param: { name: string }) {
  if (param.name === 'until') return values.value.since;
  if (param.name === 'created_until') return values.value.created_since;
  return undefined;
}
</script>
