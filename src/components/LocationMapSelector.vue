<template>
  <div class="map-view-container">
    <div class="search-container" ref="searchContainerRef">
      <q-input
        v-model="searchQuery"
        outlined
        class="bg-white"
        dense
        :placeholder="$t('searchLocation')"
        @update:model-value="onSearchInput"
        @keydown.enter="selectFirstOption"
      >
        <template v-slot:prepend>
          <q-icon name="search" />
        </template>
        <template v-slot:append>
          <q-spinner v-if="loading" />
          <q-icon
            v-if="searchQuery && !loading"
            name="close"
            @click="clearSearch"
            class="cursor-pointer"
          />
        </template>
      </q-input>

      <div v-if="suggestions.length > 0" class="suggestions-list">
        <q-item
          v-for="(suggestion, index) in suggestions"
          :key="index"
          clickable
          @click="selectSuggestion(suggestion)"
          class="suggestion-item"
        >
          <q-item-section avatar>
            <q-icon name="location_on" color="primary" />
          </q-item-section>
          <q-item-section>
            <q-item-label>{{ suggestion.main_text }}</q-item-label>
            <q-item-label caption>{{ suggestion.secondary_text }}</q-item-label>
          </q-item-section>
        </q-item>
      </div>
    </div>

    <div id="mapViewerContainer" class="map-container"></div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref, computed } from 'vue';
import { core } from '../core/core';
import { useQuasar } from 'quasar';
import { MapUtils } from '../core/map.utils';
import { NominatimUtils } from '../core/location/nominatim.utils';
import { GooglePlacesUtils } from '../core/location/google-places.utils';

const mapUtils = new MapUtils();
const $q = useQuasar();

const searchQuery = ref('');
const suggestions = ref([]);
const suggestionsSource = ref('nominatim');
const loading = ref(false);
const searchContainerRef = ref(null);

let searchTimeout = null;

const nominatimUtils = new NominatimUtils();
const googlePlacesUtils = new GooglePlacesUtils(core.config.getGoogleMapsAPIKey());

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

const props = defineProps({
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

const onSearchInput = async (value) => {
  if (searchTimeout) clearTimeout(searchTimeout);

  if (!value || value.trim().length < 2) {
    suggestions.value = [];
    return;
  }

  loading.value = true;

  searchTimeout = setTimeout(async () => {
    try {
      // Try Nominatim first
      let predictions = await nominatimUtils.getAutocompletePredictions(value);
      suggestionsSource.value = 'nominatim';

      // If no results from Nominatim, fallback to Google Places
      if (!predictions || predictions.length === 0) {
        predictions = await googlePlacesUtils.getAutocompletePredictions(value);
        suggestionsSource.value = 'google';
      }

      suggestions.value = predictions;
    } catch (error) {
      console.error('error searching address:', error);
      suggestions.value = [];
    } finally {
      loading.value = false;
    }
  }, 300);
};

const selectSuggestion = async (suggestion) => {
  loading.value = true;

  try {
    let details = null;

    // Try to get details using the same source that provided the suggestion
    if (suggestionsSource.value === 'nominatim') {
      details = await nominatimUtils.getPlaceDetails(suggestion.place_id || suggestion.placeId);
      // Fallback to Google Places if Nominatim fails
      if (!details) {
        details = await googlePlacesUtils.getPlaceDetails(suggestion.place_id || suggestion.placeId);
      }
    } else {
      details = await googlePlacesUtils.getPlaceDetails(suggestion.place_id || suggestion.placeId);
      // Fallback to Nominatim if Google Places fails
      if (!details) {
        details = await nominatimUtils.getPlaceDetails(suggestion.place_id || suggestion.placeId);
      }
    }

    if (details) {
      const coords = {
        lat: details.lat,
        long: details.lng,
      };

      searchQuery.value = details.formatted_address;
      suggestions.value = [];

      model.value = coords;
      mapUtils.centerOn(coords);
    }
  } catch (error) {
    console.error('error getting place details:', error);
  } finally {
    loading.value = false;
  }
};

const selectFirstOption = async () => {
  if (suggestions.value.length > 0) {
    await selectSuggestion(suggestions.value[0]);
  }
};

const clearSearch = () => {
  searchQuery.value = '';
  suggestions.value = [];
  suggestionsSource.value = 'nominatim';
};

onMounted(() => {
  mapUtils.drawMap('mapViewerContainer', model.value);
  mapUtils.setSelection([model.value], props.markerIcon);
  mapUtils.createEditor(model.value);

  mapUtils.enableSelection();

  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  mapUtils.clearSelection();
  mapUtils.clearEditor();
  document.removeEventListener('click', handleClickOutside);

  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }
});

const handleClickOutside = (event) => {
  if (
    searchContainerRef.value &&
    !searchContainerRef.value.contains(event.target)
  ) {
    clearSearch();
  }
};
</script>
<style lang="sass" scoped>
.map-view-container
  position: relative

.search-container
  position: absolute
  top: 15px
  left: 20px
  right: 20px
  z-index: 10

.search-input
  width: 100%
  background-color: white

.search-progress
  height: 3px

.suggestions-list
  position: absolute
  top: 100%
  left: 0
  right: 0
  background: white
  border: 1px solid #e0e0e0
  border-radius: 4px
  max-height: 300px
  overflow-y: auto
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1)
  z-index: 1000

.suggestion-item
  padding: 8px 12px
  border-bottom: 1px solid #f0f0f0

  &:last-child
    border-bottom: none

  &:hover
    background-color: #f5f5f5

.map-container
  width: 100vw
  max-width: 800px
  min-width: 350px
  height: 400px

.map-center
  position: absolute
  top: 158px
  left: 154px
  width: 40px
  height: 40px
  z-index: 3000
</style>
