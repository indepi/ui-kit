<template>
  <q-input
    ref="internalRef"
    class="q-mb-sm"
    :autofocus="autofocus"
    :filled="!outlined"
    dense
    type="number"
    v-model="localValue"
    :label="label"
    :hint="hint"
    :rules="rules"
    lazy-rules="ondemand"
    input-class="text-right"
    @focus="moveCursorToEnd"
    hide-hint
  >
    <template #append>
      {{ symbol }}
    </template>
  </q-input>
</template>

<script>
import { defineComponent } from 'vue';
import { core } from '../core/core';

export default defineComponent({
  emits: ['update:modelValue'],
  methods: {
    focus() {
      this.$refs.internalRef.focus();
    },
    moveCursorToEnd(event) {
      const input = event.target;
      if (input && input.value) {
        input.select();
      }
    },
  },
  computed: {
    outlined() {
      return core.ui.useOutlinedInputs();
    },
    localValue: {
      get() {
        let theNumber = 0;
        if (this.modelValue) {
          if (typeof this.modelValue == 'string') {
            // Ajusta por si viene en formato de string
            theNumber = parseFloat(this.modelValue);
          } else {
            theNumber = this.modelValue;
          }
        }

        return theNumber;
      },
      set(value) {
        const numericValue = parseFloat(value.replace(',', '.'));
        if (numericValue) {
          this.$emit('update:modelValue', numericValue);
        } else {
          this.$emit('update:modelValue', null);
        }
      },
    },
    rules() {
      const rules = [];

      if (this.required) {
        rules.push(core.rules.required);
      }

      return rules;
    },
  },

  props: {
    label: {
      type: String,
      required: false,
    },
    hint: {
      type: String,
      required: false,
      default: '',
    },
    modelValue: {
      required: true,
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
    symbol: {
      type: String,
      required: false,
      default: '',
    },
  },
});
</script>
