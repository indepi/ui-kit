<template>
  <DialogContainer
    :title="title"
    @accept="confirm"
    :accept-enabled="acceptEnabled"
    :accept-label="$t('yes')"
    :cancel-label="$t('no')"
    accept-visible
    confirm
  >
    <q-card flat style="max-width: 400px">
      <q-card-section>
        <div class="row justify-center items-center no-wrap">
          <q-avatar
            icon="question_mark"
            color="negative"
            text-color="white"
            size="45px"
          />
          <div class="col-9 justify-center q-ml-md">{{ details }}</div>
        </div>
      </q-card-section>
      <q-separator v-if="questionRequired" class="q-my-md" />
      <q-card-section v-if="questionRequired">
        <div class="text-caption text-negative text-center">
          {{ questionHint }}
        </div>
        <InputText v-model="questionInput" />
      </q-card-section>
    </q-card>
  </DialogContainer>
</template>

<script setup>
import DialogContainer from './DialogContainer.vue';
import InputText from './InputText.vue';
import { ref, computed } from 'vue';

const emit = defineEmits(['ok']);

const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  details: {
    type: String,
    required: true,
  },
  icon: {
    type: String,
    required: false,
    default: 'question_mark',
  },
  question: {
    type: String,
    required: false,
  },
  questionHint: {
    type: String,
    required: false,
    default: 'QUESTION HINT',
  },
});

const questionInput = ref('');

const questionRequired = computed(() => {
  return props.question;
});

const acceptEnabled = computed(() => {
  return (
    !questionRequired.value ||
    (questionRequired.value && questionInput.value == props.question)
  );
});

function confirm() {
  emit('ok');
}
</script>
