<template>
  <q-card flat class="cfg-panel">
    <q-card-section>
      <q-form ref="configPanelForm">
        <slot></slot>
      </q-form>
    </q-card-section>

    <q-card-actions align="right" v-if="updateVisible">
      <q-btn
        color="primary"
        :disable="!updateEnabled"
        @click="undo"
        icon="undo"
        flat
      />
      <q-btn
        no-caps
        :label="updateLabel"
        color="primary"
        rounded
        outline
        :disable="!updateEnabled"
        @click="update"
        :loading="updatePressed"
      />
    </q-card-actions>
  </q-card>
</template>

<script setup>
import { computed, ref, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const emit = defineEmits(['update', 'undo']);

const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  updateLabel: {
    type: String,
    required: false,
  },
  updateEnabled: {
    type: Boolean,
    required: false,
  },
  updateVisible: {
    type: Boolean,
    required: false,
    default: true,
  },
});

const configPanelFormRef = useTemplateRef('configPanelForm');

const updatePressed = ref(false);

const updateLabel = computed(() => {
  if (props.updateLabel) {
    return props.updateLabel;
  } else {
    return t('save');
  }
});

async function update() {
  const valid = await configPanelFormRef.value.validate();
  if (valid) {
    // Desactivamos el botón momentaneamente
    updatePressed.value = true;

    emit('update');

    // Lo volvemos a activar en caso de que haya ocurrido un error
    setTimeout(() => {
      updatePressed.value = false;
    }, 2000);
  }
}

async function undo() {
  emit('undo');
}
</script>
<style lang="sass" scoped></style>
