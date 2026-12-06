<template>
  <DialogContainer
    :title="$t('sign')"
    icon="history_edu"
    accept-visible
    :accept-label="$t('sign')"
    :accept-enabled="acceptEnabled"
    @accept="processSignature"
  >
    <div style="width: 100vw; max-width: 600px; height: 400px">
      <div class="text-center full-width text-caption text-primary">
        {{ explanation }}
      </div>

      <div class="row">
        <VueSignaturePad
          ref="signature"
          height="340px"
          width="90%"
          @end-stroke="onEndStroke"
          :options="options"
        />
      </div>
      <div class="row justify-center text-caption text-grey-8 items-center">
        {{ $t('signInstructions') }}
      </div>
    </div>
    <template #actions>
      <q-btn
        flat
        icon="delete"
        :label="$t('clearSignature')"
        :disabled="!acceptEnabled"
        color="primary"
        @click="onClear"
      />
    </template>
  </DialogContainer>
</template>

<script setup>
import DialogContainer from './DialogContainer.vue';
import { VueSignaturePad } from 'vue-signature-pad';
import { core } from '../core/core';
import { ref, useTemplateRef } from 'vue';

const signatureRef = useTemplateRef('signature');
const emit = defineEmits(['ok']);

const props = defineProps({
  explanation: {
    type: String,
    required: false,
    default: 'Missing explanation!',
  },
});

const acceptEnabled = ref(false);
const options = {
  penColor: 'rgb(0, 0, 255)',
  onEnd: onEndStroke,
};

// https://github.com/neighborhood999/vue-signature-pad
async function processSignature() {
  const { isEmpty, data } = signatureRef.value.saveSignature();
  if (!isEmpty) {
    emit('ok', data);
    core.ui.closeCurrentDialog();
  }
}

function onEndStroke() {
  acceptEnabled.value = true;
}

function onClear() {
  acceptEnabled.value = false;
  return signatureRef.value.clearSignature();
}
</script>
<style lang="sass" scoped></style>
