<template>
  <div class="cron-editor">
    <div class="row q-mb-md text-caption text-primary justify-center">
      {{ friendlyDescription }}
    </div>

    <div class="row q-col-gutter-xs">
      <div class="col-8">
        <q-select
          filled
          outlined
          dense
          v-model="repeatType"
          :options="repeatOptions"
          :label="t('cronEditor.repeat')"
          emit-value
          map-options
        />
      </div>
      <div class="col-4">
        <HourSelector
          :modelValue="selectedDate"
          @update:modelValue="updateTime"
          :label="t('hour')"
        />
      </div>
    </div>

    <div class="row q-pt-sm">
      <div class="col" v-if="repeatType === 'monthly'">
        <q-input
          filled
          outlined
          dense
          type="number"
          v-model.number="schedule.dayOfMonth"
          :label="t('cronEditor.dayOfMonth')"
          min="1"
          max="31"
        />
      </div>
    </div>

    <div class="row" v-if="repeatType === 'weekly'">
      <q-checkbox
        v-for="day in weekdayOptions"
        :key="day.value"
        :model-value="schedule.weekdays.includes(day.value)"
        @update:model-value="toggleDay(day.value)"
        :label="day.label"
        dense
      />
    </div>

    <div class="row q-mt-lg" v-if="developerMode">
      <q-input
        filled
        outlined
        dense
        bg-color="warning"
        v-model="rawExpression"
        :error="invalidRaw"
      />
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import HourSelector from './HourSelector.vue';

const emit = defineEmits(['update:modelValue']);
const props = defineProps({
  modelValue: {
    type: String,
    required: false,
    default: '00 00 * * *',
  },
  label: {
    type: String,
    required: false,
  },
});

const { t } = useI18n();

const developerMode = computed(() => {
  return process.env.DEV;
});

const repeatOptions = computed(() => [
  { label: t('cronEditor.daily'), value: 'daily' },
  { label: t('cronEditor.weekly'), value: 'weekly' },
  { label: t('cronEditor.monthly'), value: 'monthly' },
]);

const weekdayOptions = computed(() => [
  { label: t('cronEditor.weekdayMonday'), value: '1' },
  { label: t('cronEditor.weekdayTuesday'), value: '2' },
  { label: t('cronEditor.weekdayWednesday'), value: '3' },
  { label: t('cronEditor.weekdayThursday'), value: '4' },
  { label: t('cronEditor.weekdayFriday'), value: '5' },
  { label: t('cronEditor.weekdaySaturday'), value: '6' },
  { label: t('cronEditor.weekdaySunday'), value: '0' },
]);

const repeatType = ref('daily');
const rawExpression = ref(normalizeCron(props.modelValue || '* * * * *'));
const invalidRaw = ref(false);

const schedule = reactive({
  time: '09:00',
  weekdays: ['1', '2', '3', '4', '5'],
  dayOfMonth: 1,
});

function normalizeCron(value) {
  if (!value || typeof value !== 'string') {
    return '* * * * *';
  }
  return value.trim().replace(/\s+/g, ' ');
}

function isValidCron(expression) {
  const normalized = normalizeCron(expression);
  const parts = normalized.split(' ');
  return parts.length === 5 && parts.every((part) => part.length > 0);
}

function parseCronToSchedule(expression) {
  const normalized = normalizeCron(expression);
  const parts = normalized.split(' ');
  if (parts.length !== 5) {
    return null;
  }

  const [minute, hour, dom, month, dow] = parts;
  const time = `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}`;

  if (normalized === '* * * * *') {
    return { type: 'everyMinute', time, weekdays: [], dayOfMonth: 1 };
  }

  if (dom === '*' && month === '*' && dow === '*') {
    return { type: 'daily', time, weekdays: [], dayOfMonth: 1 };
  }

  const dowOnly = dow !== '*' && dom === '*' && month === '*';
  const domOnly = dom !== '*' && month === '*' && dow === '*';

  if (dowOnly) {
    return { type: 'weekly', time, weekdays: dow.split(','), dayOfMonth: 1 };
  }

  if (domOnly) {
    return {
      type: 'monthly',
      time,
      weekdays: [],
      dayOfMonth: parseInt(dom, 10) || 1,
    };
  }

  return { type: 'custom', time, weekdays: [], dayOfMonth: 1 };
}

function updateCronFromSchedule() {
  let expression = '* * * * *';
  const [hour, minute] = schedule.time.split(':');

  if (repeatType.value === 'everyMinute') {
    expression = '* * * * *';
  } else if (repeatType.value === 'daily') {
    expression = `${minute} ${hour} * * *`;
  } else if (repeatType.value === 'weekly') {
    const dow = schedule.weekdays.length ? schedule.weekdays.join(',') : '1';
    expression = `${minute} ${hour} * * ${dow}`;
  } else if (repeatType.value === 'monthly') {
    const day = schedule.dayOfMonth || 1;
    expression = `${minute} ${hour} ${day} * *`;
  }

  if (isValidCron(expression)) {
    rawExpression.value = normalizeCron(expression);
    invalidRaw.value = false;
    emit('update:modelValue', rawExpression.value);
  } else {
    invalidRaw.value = true;
  }
}

function applyPreset() {
  if (repeatType.value === 'daily') {
    schedule.time = schedule.time || '09:00';
    schedule.weekdays = [];
    schedule.dayOfMonth = 1;
  } else if (repeatType.value === 'weekly') {
    schedule.time = schedule.time || '09:00';
    schedule.weekdays = ['1', '2', '3', '4', '5'];
    schedule.dayOfMonth = 1;
  } else if (repeatType.value === 'monthly') {
    schedule.time = schedule.time || '09:00';
    schedule.dayOfMonth = 1;
    schedule.weekdays = [];
  }

  updateCronFromSchedule();
}

const friendlyDescription = computed(() => {
  if (invalidRaw.value) {
    return t('cronEditor.invalidExpression');
  }

  if (repeatType.value === 'everyMinute') {
    return t('cronEditor.everyMinute');
  }
  if (repeatType.value === 'daily') {
    return t('cronEditor.dailyAt', { time: schedule.time });
  }
  if (repeatType.value === 'weekly') {
    const labels = schedule.weekdays.map((d) => weekdayLabel(d));
    return t('cronEditor.weeklyAt', {
      days: labels.length ? `(${labels.join(', ')}) ` : '',
      time: schedule.time,
    });
  }
  if (repeatType.value === 'monthly') {
    return t('cronEditor.monthlyAt', {
      day: schedule.dayOfMonth,
      time: schedule.time,
    });
  }
  return t('cronEditor.customSchedule', { time: schedule.time });
});

const selectedDate = computed(() => {
  const [hour, minute] = schedule.time.split(':');
  const date = new Date();
  date.setHours(parseInt(hour, 10), parseInt(minute, 10), 0, 0);
  return date;
});

function updateTime(date) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  schedule.time = `${hours}:${minutes}`;
}

function weekdayLabel(value) {
  switch (value) {
    case '1':
      return t('cronEditor.weekdayMonday');
    case '2':
      return t('cronEditor.weekdayTuesday');
    case '3':
      return t('cronEditor.weekdayWednesday');
    case '4':
      return t('cronEditor.weekdayThursday');
    case '5':
      return t('cronEditor.weekdayFriday');
    case '6':
      return t('cronEditor.weekdaySaturday');
    case '0':
      return t('cronEditor.weekdaySunday');
  }
  return value;
}

function toggleDay(day) {
  const index = schedule.weekdays.indexOf(day);
  if (index > -1) {
    schedule.weekdays.splice(index, 1);
  } else {
    schedule.weekdays.push(day);
  }
}

watch(
  () => props.modelValue,
  (value) => {
    const expression = normalizeCron(value || '* * * * *');
    rawExpression.value = expression;
    invalidRaw.value = !isValidCron(expression);
    if (!invalidRaw.value) {
      const parsed = parseCronToSchedule(expression);
      if (parsed) {
        repeatType.value = parsed.type;
        schedule.time = parsed.time;
        schedule.weekdays = parsed.weekdays;
        schedule.dayOfMonth = parsed.dayOfMonth;
      }
    }
  },
  { immediate: true },
);

watch(repeatType, applyPreset);

watch(
  () => schedule.time,
  () => {
    updateCronFromSchedule();
  },
);
watch(
  () => schedule.weekdays,
  () => {
    updateCronFromSchedule();
  },
  { deep: true },
);
watch(
  () => schedule.dayOfMonth,
  () => {
    updateCronFromSchedule();
  },
);
</script>

<style scoped></style>
