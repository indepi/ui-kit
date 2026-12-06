<template>
  <q-card flat bordered :style="style" class="box-container q-ma-xs">
    <q-card-section style="min-height: 250px">
      <div class="text-overline text-primary q-pb-md q-pl-sm">{{ title }}</div>
      <div>
        <slot></slot>
      </div>
    </q-card-section>
    <q-card-actions align="center" class="absolute-bottom">
      <slot name="actions"></slot>
    </q-card-actions>
  </q-card>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  title: {
    type: String,
    required: false,
    default: '',
  },
  icon: {
    type: String,
    required: false,
  },
  width: {
    type: String,
    required: false,
  },
});

const style = computed(() => {
  if (props.width) {
    return 'width: ' + props.width;
  }
  return '';
});
</script>
<style lang="sass" scoped>
.box-container
  min-width: 350px
</style>
