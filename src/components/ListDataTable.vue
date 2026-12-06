<template>
  <div style="width: 100%">
    <q-table
      :grid="$q.screen.lt.sm"
      :rows="list"
      :columns="columns"
      flat
      :dense="$q.screen.lt.lg"
      :rows-per-page-label="$t('show')"
      :rows-per-page-options="[50, 100]"
      :pagination-label="
        (start, end, total) => start + '-' + end + ' ' + $t('of') + ' ' + total
      "
      :no-data-label="$t('noData')"
      :no-results-label="$t('noResults')"
    >
      <template v-slot:top-right>
        <q-btn
          outline
          color="primary"
          icon="archive"
          :label="$t('exportCSV')"
          no-caps
          @click="exportCSV"
        />
        <q-btn
          class="q-ml-xs"
          outline
          color="primary"
          icon="picture_as_pdf"
          :label="$t('exportPDF')"
          no-caps
          @click="exportPDF"
        />
      </template>
    </q-table>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { core } from '../core/core';
import { export2CSV, export2PDF } from '../core/export';
import { useI18n } from 'vue-i18n';
const { t } = useI18n();

const props = defineProps({
  list: {
    type: Object,
    required: true,
  },
  exportPrefix: {
    type: String,
    required: false,
    default: 'export-',
  },
  exportTitle: {
    type: String,
    required: false,
    default: '',
  },
  exportLogo: {
    type: String,
    required: false,
  },
});

const columns = computed(() => {
  let res = [];
  const list = props.list;
  if (list && list.length > 0) {
    const keys = Object.keys(list[0]);
    keys.forEach((k) => {
      res.push({
        name: k,
        label: k,
        field: k,
        align: 'left',
      });
    });
  }

  return res;
});

const rows = computed(() => {
  // Convert object to array and preserve keys as `id`
  return Object.entries(props.list).map(([key, value]) => ({
    id: key,
    ...value,
  }));
});

async function exportPDF() {
  export2PDF(
    props.exportPrefix,
    props.exportTitle,
    props.exportLogo,
    t('providedBy'),
    columns.value,
    rows.value,
  );
}

function exportCSV() {
  if (!export2CSV(props.exportPrefix, columns.value, props.list)) {
    core.ui.notifyError(t('unableToExportFile'));
  }
}
</script>
