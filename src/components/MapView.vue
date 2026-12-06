<template>
  <div class="map-view-container">
    <q-icon
      class="map-center"
      v-if="editing"
      name="home"
      size="40px"
      color="negative"
    ></q-icon>

    <div id="mapViewerContainer" class="map-container"></div>

    <div class="flex justify-center bg-grey-4 q-pa-sm" v-if="editor">
      <q-btn
        v-if="!editing"
        color="primary"
        outline
        rounded
        :label="$t('adjust')"
        class="edit-button"
        @click="startEdition"
      />
      <q-btn
        v-if="editing"
        color="primary"
        icon="done"
        outline
        rounded
        @click="confirmEdition"
      />
      <div class="q-px-xs" />
      <q-btn
        v-if="editing"
        color="primary"
        outline
        rounded
        icon="close"
        @click="cancelEdition"
      />
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue';

import { MapUtils } from '../core/map.utils';
const mapUtils = new MapUtils();

const model = defineModel({
  set(value) {
    mapUtils.clearSelection();

    mapUtils.setSelection([value], props.markerIcon);
    mapUtils.createEditor(value);
    mapUtils.enableSelection();

    mapUtils.centerOn(value);
    return value;
  },
});

const editing = ref(false);

const props = defineProps({
  editor: {
    type: Boolean,
    required: false,
    default: false,
  },
  markers: {
    type: Array,
    required: false,
    default: [],
  },
  modelValue: {
    type: Object,
    required: true,
  },
  markerIcon: {
    type: String,
    required: false,
    default: 'icons/location.svg',
  },
});

const emit = defineEmits(['onSelectionClick']);

onMounted(() => {
  mapUtils.drawMap('mapViewerContainer', model.value);
  mapUtils.setSelection([model.value], props.markerIcon);
  mapUtils.createEditor(model.value);

  mapUtils.enableSelection();

  mapUtils.setOnSelection((feature) => {
    emit('onSelectionClick', feature);
  });

  mapUtils.addExtraMarkers(props.markers);
});

onUnmounted(() => {
  mapUtils.clearSelection();
  mapUtils.clearEditor();
});

function startEdition() {
  editing.value = true;
  mapUtils.clearSelection();
  mapUtils.enableEditor();
}

function confirmEdition() {
  editing.value = false;
  mapUtils.enableSelection();
  mapUtils.clearEditor();

  model.value = mapUtils.getCenter();
}

function cancelEdition() {
  editing.value = false;
  mapUtils.enableSelection();
  mapUtils.clearEditor();
}
</script>
<style lang="sass" scoped>
.map-view-container
  position: relative

.map-container
  width: 100%
  min-width: 350px
  height: 350px

.map-center
  position: absolute
  top: 158px
  left: 154px
  width: 40px
  height: 40px
  z-index: 3000
</style>
