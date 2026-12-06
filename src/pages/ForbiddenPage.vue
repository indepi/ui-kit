<template>
  <div class="fullscreen text-center q-pa-md flex flex-center">
    <div class="q-gutter-sm">
      <div class="bg" :style="image ? { backgroundImage: `url(${image})` } : undefined">
        <h1 class="text-center text-negative">403</h1>
      </div>

      <div class="text-h4 text-primary">
        {{ $t('forbidden403') }}
      </div>

      <div class="text-h6 text-grey-7">
        {{ $t('forbidden403Details') }}
      </div>

      <q-btn color="primary" :to="homeRoute" :label="$t('goHome')" no-caps />
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    /** Imagen de fondo opcional (URL). */
    image?: string;
    /** Ruta del botón "volver al inicio". */
    homeRoute?: string;
  }>(),
  { image: undefined, homeRoute: "/" },
);
</script>

<style scoped>
.bg {
  height: 300px;
  background-position: center;
  background-repeat: no-repeat;
}
</style>
