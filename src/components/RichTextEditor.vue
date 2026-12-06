<template>
  <q-editor
    v-model="model"
    min-height="10rem"
    :toolbar="[
      ['left', 'center', 'right', 'justify'],
      ['bold', 'italic', 'underline', 'strike'],
      ['unordered', 'ordered', 'outdent', 'indent'],
      ['undo', 'redo'],
      developerMode ? ['viewsource'] : [],
    ]"
  />
</template>

<script setup>
const model = defineModel();
const developerMode = process.env.DEV;
</script>
<style lang="sass" scoped></style>
