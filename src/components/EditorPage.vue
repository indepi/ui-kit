<template>
  <q-page class="flex justify-center">
    <q-card flat class="editorPage">
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="arrow_back"
          class="text-primary"
          @click="goBack"
        />

        <q-toolbar-title class="text-primary"> {{ title }}</q-toolbar-title>

        <div class="q-gutter-sm">
          <q-btn
            v-if="okVisible"
            :label="okLabel"
            color="primary"
            :disable="!okEnabled"
            @click="notifyOk"
            :loading="okPressed"
          />
          <q-btn
            v-if="cancelVisible"
            flat
            :label="cancelLabel"
            :disable="!cancelEnabled || okPressed"
            v-close-popup
            color="primary"
            @click="notifyCancel"
          />
        </div>
      </q-toolbar>

      <q-separator color="gray" inset />

      <q-card-section>
        <slot></slot>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const emit = defineEmits(['accept', 'cancel']);
const okPressed = ref(false);

const props = defineProps({
  title: {
    type: String,
    required: false,
  },
  okLabel: {
    type: String,
    required: false,
    default: 'Azeptar',
  },
  cancelLabel: {
    type: String,
    required: false,
    default: 'Kancelar',
  },
  okVisible: {
    type: Boolean,
    required: false,
    default: true,
  },
  cancelVisible: {
    type: Boolean,
    required: false,
    default: true,
  },
  okEnabled: {
    type: Boolean,
    required: false,
    default: false,
  },
  cancelEnabled: {
    type: Boolean,
    required: false,
    default: true,
  },
});

function goBack() {
  router.go(-1);
}

function notifyOk() {
  okPressed.value = true;
  emit('accept');
}

function notifyCancel() {
  emit('cancel');
}
</script>
<style lang="sass" scoped>
.editorPage
  width: 100vw
  max-width: 1400px
</style>
