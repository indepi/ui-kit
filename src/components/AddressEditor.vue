<template>
  <div class="q-mt-sm q-col-gutter-sm">
    <div class="row q-col-gutter-sm">
      <div class="col-8">
        <q-input
          :label="$t('street')"
          outlined
          dense
          v-model="localValue.street"
        />
      </div>
      <div class="col">
        <q-input
          :label="$t('streetNumber')"
          outlined
          type="number"
          dense
          v-model="localValue.street"
        />
      </div>
    </div>
    <div class="row q-col-gutter-sm">
      <div class="col">
        <q-input :label="$t('city')" outlined dense v-model="localValue.city" />
      </div>
      <div class="col">
        <q-input
          :label="$t('state')"
          outlined
          dense
          v-model="localValue.state"
        />
      </div>
      <div class="col">
        <q-input
          :label="$t('zipCode')"
          outlined
          dense
          v-model="localValue.code"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';

const emit = defineEmits(['update:modelValue']);
const model = defineModel();
const props = defineProps({
  label: {
    type: String,
    required: false,
  },
});

const localValue = ref({
  street: '',
});

onMounted(() => {
  localValue.value = model.value;
  if (localValue.value == null) {
    localValue.value = {
      street: '',
      number: '',
      city: '',
      code: '',
      state: '',
    };
  }
});

function updateAddress(value) {
  emit('update:modelValue', value);
}
</script>
