<template>
  <div class="row">
    <div class="detail-label text-grey-8">{{ label }}:</div>
    <div class="detail-value q-ml-xs">{{ value }}</div>
  </div>
</template>
<script setup>
const props = defineProps({
  label: {
    type: String,
    required: true,
  },
  value: {
    type: String,
    required: true,
  },
});
</script>
<style lang="sass" scoped></style>
