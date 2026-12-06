<template>
  <q-page class="flex justify-center" :padding="$q.screen.gt.lg">
    <q-card flat class="basic-page bg-grey-2">
      <q-toolbar v-if="$q.screen.lt.sm && !hideTitle">
        <q-icon :name="icon" size="30px" class="text-primary"></q-icon>
        <q-toolbar-title class="text-primary"> {{ title }}</q-toolbar-title>
        <slot name="title"></slot>
      </q-toolbar>
      <q-separator v-if="$q.screen.lt.sm && !hideTitle" color="gray" inset />

      <q-card-section :class="containerClass">
        <slot></slot>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { watch, computed, onMounted } from 'vue';
import { useUIStore } from '../stores/ui';
import { core } from '../core/core';

const props = defineProps({
  title: {
    type: String,
    required: false,
  },
  icon: {
    type: String,
    required: false,
    default: 'question_mark',
  },
  hideTitle: {
    type: Boolean,
    required: false,
    default: false,
  },
});

const uiStore = useUIStore();

const containerClass = computed(() => {
  return (
    'slot-container flex justify-center' +
    (core.config.isTesting() ? ' bg-yellow-2' : '')
  );
});

watch(
  () => props.title,
  (newTitle) => {
    uiStore.updatePageInfo(newTitle, props.icon);
  },
);

onMounted(() => {
  uiStore.updatePageInfo(props.title, props.icon);
});
</script>
<style lang="sass" scoped>
.basic-page
  width: 100vw
  max-width: 1400px

.slot-container
  overflow-y: auto
</style>
