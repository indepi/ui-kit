<template>
  <q-card bordered flat class="big-button" @click="onClick" v-ripple>
    <q-card-section>
      <div class="row">
        <div class="col-10">
          <div class="text-primary" style="font-size: 20px">{{ title }}</div>
          <div class="text-caption text-grey q-mt-sm"><slot></slot></div>
        </div>
        <div class="col-2">
          <q-icon :name="icon" size="3em" color="secondary" />
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup>
const emit = defineEmits(['click']);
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
});

function onClick() {
  emit('click');
}
</script>

<style lang="sass" scoped>
.big-button
  width: 100%
  max-width: 320px
  min-height: 120px
  cursor: pointer
</style>
