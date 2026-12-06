<template>
  <GenericSelector
    :label="$t('searchLocation')"
    v-model="location"
    :search="searchAddresses"
    icon="place"
  />
</template>

<script setup>
import GenericSelector from './GenericSelector.vue';
import { ref } from 'vue';

import { useI18n } from 'vue-i18n';
const { t } = useI18n();

let searchRequestId = 0;

const location = ref(null);

async function searchAddresses(query) {
  if (!query || query.trim().length < 2) {
    return [];
  }

  const currentSearchId = ++searchRequestId;

  await new Promise((resolve) => setTimeout(resolve, 300));
  if (currentSearchId !== searchRequestId) {
    return [];
  }

  try {
    const url = new URL('https://nominatim.openstreetmap.org/search');
    url.searchParams.set('format', 'json');
    url.searchParams.set('addressdetails', '1');
    url.searchParams.set('limit', '10');
    url.searchParams.set('countrycodes', 'ar');
    url.searchParams.set('accept-language', 'es');
    url.searchParams.set('q', query.trim());

    const response = await fetch(url.toString(), {
      headers: {
        Accept: 'application/json',
        Referer: window.location.origin,
      },
    });

    if (currentSearchId !== searchRequestId) {
      return [];
    }

    if (!response.ok) {
      throw new Error(`nominatim status ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data) || data.length === 0) {
      return [];
    }

    const items = data.map((item) => ({
      id: `${item.place_id}`,
      description: item.display_name,
      raw: item,
    }));

    if (currentSearchId !== searchRequestId) {
      return [];
    }

    return items;
  } catch (error) {
    console.error('error while using Nominatim', error);
    if (currentSearchId !== searchRequestId) {
      return [];
    }
    return [];
  }
}

function parseNominatimAddress(item) {
  const address = item?.address || {};
  const streetParts = [
    address.road,
    address.pedestrian,
    address.footway,
    address.path,
    address.neighbourhood,
    address.suburb,
  ].filter(Boolean);

  return {
    street: streetParts.join(' ') || item.display_name || '',
    streetExtra: address.house_number || '',
    city:
      address.city ||
      address.town ||
      address.village ||
      address.hamlet ||
      address.county ||
      '',
    state: address.state || address.province || '',
    zipCode: address.postcode || '',
  };
}
</script>
