<template>
  <div style="width: 100%">
    <q-table
      ref="dataTableRef"
      :grid="$q.screen.lt.sm"
      :rows="dataRows"
      :columns="internalColumns"
      v-model:pagination="pagination"
      :loading="loading"
      :row-key="rowKey"
      :selection="selectable ? 'multiple' : 'none'"
      v-model:selected="selected"
      flat
      :rows-per-page-label="$t('show')"
      :rows-per-page-options="[]"
      :pagination-label="
        (start, end, total) => start + '-' + end + ' ' + $t('of') + ' ' + total
      "
      :no-data-label="$t('noData')"
      :filter="filter"
      :no-results-label="$t('noResults')"
      :loading-label="$t('loadingData')"
      @request="onRequest"
      @row-click="onRowClick"
      :bordered="bordered"
      :dense="$q.screen.lt.lg"
      :hide-bottom="disablePager"
    >
      <template #top-left>
        <div v-if="selectable" class="row items-center" style="height: 40px">
          <div v-if="selected.length > 0" class="animated fadeIn q-gutter-x-xs">
            <q-btn
              v-for="ga in groupActions"
              rounded
              no-caps
              outline
              color="primary"
              :label="ga.title"
              :icon="ga.icon"
              @click="ga.run(selected)"
            ></q-btn>
          </div>
        </div>
        <slot name="toolbar"></slot>
      </template>
      <template #top-right>
        <slot name="toolbar-right"> </slot>
        <div class="q-gutter-sm q-px-sm" v-if="exportEnabled">
          <q-btn
            flat
            color="primary"
            icon="file_download"
            no-caps
            @click="exportCSV"
          />
          <q-btn
            flat
            color="primary"
            icon="picture_as_pdf"
            no-caps
            @click="exportPDF"
          />
        </div>
        <q-input
          v-if="!disableInnerSearch"
          dense
          :filled="!outlined"
          debounce="300"
          v-model="filter"
          :placeholder="$t('search')"
        >
          <template #append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>
      <template #no-data>
        <div class="full-width row flex-center text-grey-8 q-gutter-sm q-pa-sm">
          <q-icon size="2em" name="error_outline" />
          <span> {{ $t('noResults') }} </span>
        </div>
      </template>
      <template v-if="useCustomItemTemplate && $q.screen.lt.sm" #item="props">
        <slot name="item" :item="props.row"></slot>
      </template>

      <!-- Se activa cuando el nombre de la columna es tags. Ahí le dá control al slot -->
      <template #body-cell-tags="props">
        <q-td :props="props">
          <div>
            <slot name="tags" :row="props.row"
              ><span v-if="props.row.tags.length > 0">{{
                props.row.tags
              }}</span>
            </slot>
          </div>
        </q-td>
      </template>

      <template #body-cell-type="props">
        <q-td :props="props">
          <slot name="type" :row="props.row">
            <span>{{ props.row.type?.description ?? '' }}</span>
          </slot>
        </q-td>
      </template>

      <template #body-cell-status="props">
        <q-td :props="props">
          <slot name="status" :row="props.row">
            <span>{{ props.row.status?.description ?? '' }}</span>
          </slot>
        </q-td>
      </template>

      <template #bottom-row="props" v-if="totalizer">
        <q-tr>
          <q-td
            v-for="col in props.cols"
            :class="col.__thClass"
            :key="col.name"
          >
            <div class="text-primary text-bold">
              {{ getColumnTotal(col) }}
            </div>
          </q-td>
        </q-tr>
      </template>
      <template #body-cell-actions="props">
        <q-td :props="props" v-if="rowActions">
          <q-btn
            v-if="rowActions.length > 1"
            color="primary"
            round
            flat
            icon="more_vert"
            dense=""
            v-on:click.stop=""
          >
            <q-menu auto-close>
              <q-list>
                <q-item
                  v-for="ra in rowActions"
                  clickable
                  @click="onRowAction(props.row, ra)"
                  :key="ra"
                >
                  <q-item-section avatar
                    ><q-icon :name="ra.icon" color="primary"
                  /></q-item-section>
                  <q-item-section>{{ ra.title }}</q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>
          <div v-if="rowActions.length == 1">
            <q-btn
              v-for="ra in rowActions"
              :key="ra"
              color="primary"
              round
              flat
              :icon="ra.icon"
              dense=""
              v-on:click.stop=""
              @click="onRowAction(props.row, ra)"
            >
              <q-tooltip>{{ ra.title }}</q-tooltip>
            </q-btn>
          </div>
        </q-td>
      </template>
      <template v-slot:bottom>
        <div class="flex full-width items-center">
          <div
            v-if="pageSizeEnabled"
            class="row no-wrap text-caption text-grey-6 items-center q-mr-sm"
          >
            <div class="q-pr-sm">{{ $t('show') }}</div>
            <q-select
              v-model="pagination.rowsPerPage"
              :options="[10, 25, 50, 100]"
              filled
              dense
              options-dense
              emit-value
              map-options
              style="width: 80px"
              @update:model-value="onPaginationChange"
            />
          </div>
          <div class="row col-2 no-wrap items-center">
            <q-pagination
              v-model="pagination.page"
              :max="pagesNumber"
              input
              @update:model-value="onPaginationChange"
              size="sm"
            />
            <div class="text-caption text-grey-6 q-ml-md">
              ({{ count + ' ' + itemName }})
            </div>
          </div>

          <div class="col-grow">
            <div
              class="row full-width justify-end text-caption text-grey-6"
              v-if="selected?.length > 0"
            >
              {{ selected.length + ' ' + itemName + ' ' + $t('selected') }}
            </div>
            <slot name="bottom"></slot>
          </div>
        </div>
      </template>
    </q-table>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, useTemplateRef } from 'vue';
import { core } from '../core/core';
import { export2CSV, export2PDF } from '../core/export';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const emit = defineEmits(['rowClick']);

const props = defineProps({
  columns: {
    type: Object,
    required: true,
  },
  rows: {
    type: Object,
    required: false,
    default: null,
  },
  totalizer: {
    type: Function,
    required: false,
  },

  rowActions: {
    /*
        Espera un array de [
          {
            icon: string,
            title: string;
            run(row: object): void;
          },
          ...
        ]
      */
    type: Object,
    required: false,
  },
  groupActions: {
    /*
        Espera un array de [
          {
            icon: string,
            title: string;
            run(selection: object[]): void;
          },
          ...
        ]
      */
    type: Object,
    required: false,
  },
  sortBy: {
    type: String,
    required: false,
  },
  sortAscending: {
    type: Boolean,
    required: false,
    default: false,
  },
  fetch: {
    type: Function,
    required: true,
  },
  itemName: {
    type: String,
    required: false,
    default: 'item/s',
  },
  disableInnerSearch: {
    type: Boolean,
    required: false,
    default: false,
  },
  disablePager: {
    type: Boolean,
    required: false,
    default: false,
  },
  pageSizeEnabled: {
    type: Boolean,
    required: false,
    default: false,
  },
  bordered: {
    type: Boolean,
    required: false,
    default: true,
  },

  rowKey: {
    type: String,
    required: false,
    default: 'name',
  },
  selectable: {
    type: Boolean,
    required: false,
    default: false,
  },

  useCustomItemTemplate: {
    type: Boolean,
    required: false,
    default: false,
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
  exportEnabled: {
    type: Boolean,
    required: false,
    default: false,
  },
});

const selected = defineModel('selected', { type: Array, default: () => [] });

const dataRows = computed(() => {
  if (props.rows != null) {
    return props.rows;
  }

  return data.value;
});

const data = ref([]);
const loading = ref(false);
const filter = ref('');
const pagination = ref({
  sortBy: props.sortBy,
  descending: false,
  page: 1,
  rowsPerPage: 10,
  rowsNumber: 0,
});

const dataTableRef = useTemplateRef('dataTableRef');

onMounted(() => {
  refresh();
});

async function onRowAction(row, action) {
  action.run(row);
}
async function refresh() {
  if (props.rows == null) {
    dataTableRef.value.requestServerInteraction();
  }
}

function getColumnTotal(col) {
  return props.totalizer(col, dataRows.value);
}

async function fetchData(filter, startRow, count, sortBy, descending) {
  if (props.rows == null && props.fetch) {
    return await props.fetch(filter, startRow, count, sortBy, descending);
  }
}

async function onRowClick(evt, row, index) {
  emit('rowClick', row);
}

async function onPaginationChange(pageNumber) {
  pagination.value.page = pageNumber;
  dataTableRef.value.requestServerInteraction();
}

async function onRequest(requestProps) {
  const { page, rowsPerPage, sortBy, descending } = requestProps.pagination;

  const fetchCount =
    rowsPerPage === 0 ? pagination.value.rowsNumber : rowsPerPage;

  const startRow = (page - 1) * rowsPerPage;

  loading.value = true;

  // Recupera los datos desde el backend
  const paginationResult = await fetchData(
    filter.value,
    startRow,
    fetchCount,
    sortBy,
    descending || props.sortAscending,
  ).finally(() => {
    // Apaga indicador de carga
    loading.value = false;
  });

  if (paginationResult) {
    // Actualiza variables
    pagination.value.rowsNumber = paginationResult.count;
    data.value = paginationResult.data;

    // Actualiza los datos de paginación
    pagination.value.page = page;
    pagination.value.rowsPerPage = rowsPerPage;
    pagination.value.sortBy = sortBy;
    pagination.value.descending = descending;
  }
}

async function exportPDF() {
  export2PDF(
    props.exportPrefix,
    props.exportTitle,
    props.exportLogo,
    t('providedBy'),
    internalColumns.value,
    data.value,
  );
}

function exportCSV() {
  if (!export2CSV(props.exportPrefix, internalColumns.value, data.value)) {
    core.ui.notifyError(t('unableToExportFile'));
  }
}

const outlined = computed(() => {
  return core.ui.useOutlinedInputs();
});

const pagesNumber = computed(() => {
  return Math.ceil(pagination.value.rowsNumber / pagination.value.rowsPerPage);
});

const count = computed(() => {
  return pagination.value.rowsNumber;
});

const internalColumns = computed(() => {
  const ellipsisStyle =
    'max-width: 250px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;';
  const r = props.columns.map((column) => {
    if (typeof column.style === 'function') {
      return {
        ...column,
        style: (row) =>
          [column.style(row), ellipsisStyle].filter(Boolean).join(' '),
      };
    }

    return {
      ...column,
      style: [column.style, ellipsisStyle].filter(Boolean).join(' '),
    };
  });

  if (props.rowActions) {
    r.push({
      name: 'actions',
      align: 'right',
      label: '',
      field: 'id',
    });
  }
  return r;
});

defineExpose({ refresh });
</script>
