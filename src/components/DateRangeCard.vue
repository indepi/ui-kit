<template>
  <div style="background-color: transparent">
    <q-item>
      <q-item-section avatar>
        <q-icon name="date_range" color="secondary" size="40px" />
      </q-item-section>

      <q-item-section>
        <div class="row items-center" style="font-size: 15px">
          <div style="max-width: 90px">
            {{ formatedSince }}
          </div>
          <q-icon class="q-mx-md" name="arrow_forward" color="primary" />
          <div style="max-width: 90px">
            {{ formatedUntil }}
          </div>
        </div>
      </q-item-section>
    </q-item>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { core } from '../core/core';

const props = defineProps({
  since: {
    type: Object,
    required: true,
  },
  until: {
    type: Object,
    required: true,
  },
  includeDay: {
    type: Boolean,
    default: false,
  },
  includeHour: {
    type: Boolean,
    default: false,
  },
});

const formatedSince = computed(() => {
  return core.dateUtils.toStringDate(
    new Date(props.since),
    props.includeDay,
    props.includeHour,
  );
});

const formatedUntil = computed(() => {
  return core.dateUtils.toStringDate(
    new Date(props.until),
    props.includeDay,
    props.includeHour,
  );
});
</script>
