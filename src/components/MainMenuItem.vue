<template>
  <q-item
    v-if="!children"
    clickable
    tag="a"
    :href="route"
    :active="isRouteActive(route)"
  >
    <q-item-section v-if="icon" avatar>
      <q-icon :name="icon" :class="red ? 'text-negative' : 'text-grey-8'">
        <q-tooltip
          v-if="showTooltip"
          anchor="center right"
          self="center left"
          :offset="[8, 0]"
        >
          {{ caption != '' ? caption : title }}
        </q-tooltip>
      </q-icon>
    </q-item-section>

    <q-item-section>
      <q-item-label :class="red ? 'text-negative' : ''">{{
        title
      }}</q-item-label>
      <q-item-label caption :class="red ? 'text-negative' : ''">{{
        caption
      }}</q-item-label>
    </q-item-section>
  </q-item>
  <q-expansion-item
    v-if="children"
    expand-separator
    :icon="icon"
    :label="title"
  >
    <div class="q-pl-lg">
      <MainMenuItem v-for="item in children" :key="item.title" v-bind="item" />
    </div>
  </q-expansion-item>
</template>

<script setup>
import { useRoute } from 'vue-router';

const props = defineProps({
  title: {
    type: String,
    required: true,
  },

  caption: {
    type: String,
    default: '',
  },

  route: {
    type: String,
    default: '#',
  },

  icon: {
    type: String,
    default: '',
  },

  active: {
    type: Boolean,
    default: false,
  },

  children: {
    type: Object,
    default: null,
  },

  red: {
    type: Boolean,
    default: false,
  },

  showTooltip: {
    type: Boolean,
    default: false,
  },
});

const theRoute = useRoute();

function isRouteActive(r) {
  const currentRoute = theRoute.fullPath;
  return r == '#' + currentRoute;
}
</script>
