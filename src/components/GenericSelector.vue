<template>
  <q-select
    ref="theSelector"
    class="q-mb-sm"
    :autofocus="autofocus"
    v-model="localValue"
    :clearable="!multiple"
    :use-input="localValue == null"
    fill-input
    :hint="hint"
    input-debounce="0"
    :label="label"
    :filled="!outlined"
    :options="items"
    option-value="id"
    option-label="description"
    dense
    @update:model-value="updateItem"
    @filter="searchItems"
    @filter-abort="abortSearchItems"
    :rules="rules"
    :readonly="readonly"
    :multiple="multiple"
    :use-chips="useChips"
  >
    <template #prepend>
      <q-icon :name="icon" size="xs" />
    </template>

    <template #option="scope">
      <slot name="option" :option="scope.opt" :scope="scope">
        <q-item v-bind="scope.itemProps">
          <q-item-section>
            <span :style="{ color: scope.opt.color || 'black' }">
              {{ scope.label }}
            </span>
          </q-item-section>
        </q-item>
      </slot>
    </template>

    <template #selected-item="scope" v-if="multiple">
      <slot name="selected-item" :item="scope.opt" :scope="scope">
        <q-chip
          removable
          dense
          @remove="scope.removeAtIndex(scope.index)"
          :tabindex="scope.tabindex"
          :text-color="scope.opt.color ? 'white' : ''"
          :style="scope.opt.color ? 'background-color: ' + scope.opt.color : ''"
          class="q-ma-xs"
          :label="scope.opt.description"
        >
        </q-chip>
      </slot>
    </template>

    <template #after-options v-if="addEnabled && alwaysShowAdd">
      <q-item class="bg-grey-3">
        <q-item-section class="text-grey justify-center">
          <q-btn
            class="q-mt-lg"
            icon="add"
            outline
            dense
            rounded
            no-caps
            color="negative"
            :label="addLabelExp"
            @click="addElement"
          ></q-btn>
        </q-item-section>
      </q-item>
    </template>

    <template #no-option>
      <q-item class="bg-grey-3">
        <q-item-section class="text-grey justify-center">
          <div class="text-center text-caption text-negative">
            {{ noResult }}
          </div>
          <q-btn
            class="q-mt-lg"
            icon="add"
            outline
            v-if="addEnabled"
            rounded
            no-caps
            color="negative"
            dense
            :label="addLabelExp"
            @click="addElement"
          ></q-btn>
        </q-item-section>
      </q-item>
    </template>
  </q-select>
</template>

<script>
import { defineComponent } from 'vue';
import { core } from '../core/core';

export default defineComponent({
  emits: ['change', 'update:modelValue', 'add'],
  computed: {
    outlined() {
      return core.ui.useOutlinedInputs();
    },
    rules() {
      const rules = [];

      if (this.required) {
        rules.push(core.rules.required);
      }

      return rules;
    },
    error() {
      if (this.required) {
        if (!this.localValue) {
          return true;
        }
      }

      return false;
    },
    errorMessage() {
      return this.$t('required');
    },
    noResult() {
      if (this.noResultsText != '') {
        return this.noResultsText;
      } else {
        return this.$t('noResults');
      }
    },
    addLabelExp() {
      if (this.addLabel) {
        return this.addLabel;
      }
      return this.$t('add');
    },
    localValue: {
      get() {
        return this.modelValue;
      },
      set(value) {
        this.$emit('update:modelValue', value);
      },
    },
  },
  props: {
    modelValue: {
      required: false,
    },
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
    icon: {
      type: String,
      required: false,
      default: 'question_mark',
    },
    required: {
      type: Boolean,
      required: false,
      default: false,
    },
    search: {
      type: Function,
      required: true,
      default: (query) => {
        console.debug('missing search function for selector', query);
        return [];
      },
    },
    addEnabled: {
      type: Boolean,
      required: false,
      default: false,
    },
    alwaysShowAdd: {
      type: Boolean,
      required: false,
      default: false,
    },
    addLabel: {
      type: String,
      required: false,
    },
    readonly: {
      type: Boolean,
      required: false,
      default: false,
    },
    multiple: {
      type: Boolean,
      required: false,
      default: false,
    },
    useChips: {
      type: Boolean,
      required: false,
      default: false,
    },

    noResultsText: {
      type: String,
      required: false,
      default: '',
    },
    preload: {
      type: Boolean,
      required: false,
      default: false,
    },
  },

  async beforeMount() {
    if (this.preload) {
      const items = await this.search('');
      if (items && items.length > 1) {
        this.localValue = items[0];
        this.items = items;
      }
    }
  },

  async mounted() {
    this.localValue = this.modelValue;
  },

  data() {
    return {
      items: [],
    };
  },

  methods: {
    focus() {
      this.$refs.theSelector.focus();
    },
    optionColor(option) {
      if (option) {
        return option;
      }
      return 'black';
    },
    addElement() {
      this.$refs.theSelector.hidePopup();
      this.$emit('add');
    },
    updateItem(value) {
      this.$emit('update:modelValue', value);
      this.$emit('change', value);
    },

    searchItems(query, update) {
      //searchItems(query, update, abort) {
      //console.debug('searching items', query, update, abort);
      // call abort() at any time if you can't retrieve data somehow

      if (this.preload) {
        update();
      }

      update(
        async () => {
          const items = await this.search(query);
          if (items) {
            this.items = items;
          }
        },
        (ref) => {
          if (
            query !== '' &&
            ref.options &&
            ref.options.length > 0 &&
            ref.getOptionIndex() === -1
          ) {
            ref.moveOptionSelection(1, true); // focus the first selectable option and do not update the input-value
            ref.toggleOption(ref.options[ref.optionIndex], true); // toggle the focused option
          }
        },
      );
    },

    abortSearchItems() {},
  },
});
</script>
