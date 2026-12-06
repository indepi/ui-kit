<template>
  <q-input
    class="full-width q-mb-sm"
    :label="label"
    :filled="!outlined"
    debounce="1000"
    v-model="selectedDate"
    :mask="maskForInput"
    dense
    :hint="hint"
    :readonly="readonly"
  >
    <template #append>
      <q-icon v-if="!readonly" name="event" class="cursor-pointer">
        <q-popup-proxy ref="datePopup">
          <q-date
            :options="optionsFn"
            minimal
            v-model="selectedDate"
            :locale="dateLocale"
            :mask="maskForDate"
            @update:model-value="$refs.datePopup.hide()"
          >
            <div class="row items-center justify-end">
              <q-btn v-close-popup :label="$t('close')" color="primary" flat />
            </div>
          </q-date>
        </q-popup-proxy>
      </q-icon>
      <q-icon
        v-if="time && !readonly"
        name="access_time"
        class="cursor-pointer"
      >
        <q-popup-proxy ref="timePopup">
          <q-time v-model="selectedDate" :mask="maskForDate" format24h>
            <div class="row items-center justify-end">
              <q-btn v-close-popup :label="$t('close')" color="primary" flat />
            </div>
          </q-time>
        </q-popup-proxy>
      </q-icon>
    </template>
  </q-input>
</template>

<script setup>
import { computed, useTemplateRef } from 'vue';
import { format, parse } from 'date-fns';
import { core } from '../core/core';

const Q_INPUT_DATE_MASK = '##/##/####';
const Q_INPUT_DATETIME_MASK = '##/##/#### ##:##';
const DATE_FORMAT = 'dd/MM/yyyy';
const DATETIME_FORMAT = 'dd/MM/yyyy HH:mm';

const Q_DATE_DATE_MASK = 'DD/MM/YYYY';
const Q_DATE_DATETIME_MASK = 'DD/MM/YYYY hh:mm';

const emit = defineEmits(['change', 'update:modelValue']);
const datePopupRef = useTemplateRef('datePopupRef');
const timePopupRef = useTemplateRef('timePopup');

const dateLocale = core.dateUtils.getDateLocale();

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
  readonly: {
    type: Boolean,
    required: false,
    default: false,
  },
  min: {
    type: Object,
    required: false,
  },
  max: {
    type: Object,
    required: false,
  },
  modelValue: {
    type: Object,
  },
  time: {
    type: Boolean,
    required: false,
    default: false,
  },
});

const maskForInput = props.time ? Q_INPUT_DATETIME_MASK : Q_INPUT_DATE_MASK;
const maskForDate = props.time ? Q_DATE_DATETIME_MASK : Q_DATE_DATE_MASK;

const model = defineModel();

const outlined = computed(() => {
  return core.ui.useOutlinedInputs();
});

function modelUpdate(value, reason, details) {
  datePopupRef.value.toggle();
}

function optionsFn(date) {
  const theDate = new Date(date);

  if (props.min && props.max) {
    return (
      props.min.getTime() <= theDate.getTime() &&
      theDate.getTime() <= props.max.getTime()
    );
  }

  if (props.max) {
    return props.max.getTime() >= theDate.getTime();
  }

  if (props.min) {
    return props.min.getTime() <= theDate.getTime();
  }

  return true;
}

const selectedDate = computed({
  get() {
    const dateFormat = props.time ? DATETIME_FORMAT : DATE_FORMAT;

    let theDate = new Date();
    if (model.value) {
      if (typeof model.value == 'string') {
        // Ajusta por si viene en formato de string
        theDate = new Date(modelValue.value);
      } else {
        theDate = model.value;
      }
    }

    const formattedString = format(theDate, dateFormat);
    return formattedString;
  },
  set(value) {
    if (value) {
      const dateFormat = props.time ? DATETIME_FORMAT : DATE_FORMAT;
      if (value.length == dateFormat.length) {
        const resultingDate = parse(value, dateFormat, new Date());
        emit('update:modelValue', resultingDate);
        emit('change', resultingDate);
      }
    }
  },
});
</script>
