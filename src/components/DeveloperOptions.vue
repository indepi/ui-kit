<template>
  <q-btn
    v-if="developerMode"
    round
    dense
    flat
    text-color="warning"
    icon="bug_report"
    class="cursor-pointer q-ma-xs"
  >
    <q-tooltip>DEVEL OPTIONS</q-tooltip>
    <q-menu>
      <q-item>
        <q-card flat class="colorPalete">
          <q-card-section>
            <div class="text-secondary text-center">
              <div>DEVEL OPTIONS</div>
            </div>
          </q-card-section>
          <q-card-section>
            <q-btn
              class="full-width"
              color="negative"
              label="invalidate user session!"
              @click="invalidateSession"
            ></q-btn>
          </q-card-section>
          <q-card-section>
            <q-card flat bordered>
              <q-card-section>
                <div
                  class="color text-center text-white rounded-borders bg-primary"
                >
                  primary
                  <q-icon name="colorize" class="cursor-pointer">
                    <q-popup-proxy>
                      <q-color
                        v-model="color.primary"
                        @update:model-value="updateColors()"
                      />
                    </q-popup-proxy>
                  </q-icon>
                </div>
                <div
                  class="color text-center text-white rounded-borders bg-secondary"
                >
                  secondary
                  <q-icon name="colorize" class="cursor-pointer">
                    <q-popup-proxy>
                      <q-color
                        v-model="color.secondary"
                        @update:model-value="updateColors()"
                      />
                    </q-popup-proxy>
                  </q-icon>
                </div>
                <div
                  class="color text-center text-white rounded-borders bg-accent"
                >
                  accent
                  <q-icon name="colorize" class="cursor-pointer">
                    <q-popup-proxy>
                      <q-color
                        v-model="color.accent"
                        @update:model-value="updateColors()"
                      />
                    </q-popup-proxy>
                  </q-icon>
                </div>
                <div
                  class="color text-center text-white rounded-borders bg-dark"
                >
                  dark
                  <q-icon name="colorize" class="cursor-pointer">
                    <q-popup-proxy>
                      <q-color
                        v-model="color.dark"
                        @update:model-value="updateColors()"
                      />
                    </q-popup-proxy>
                  </q-icon>
                </div>
                <div
                  class="color text-center text-white rounded-borders bg-positive"
                >
                  positive
                  <q-icon name="colorize" class="cursor-pointer">
                    <q-popup-proxy>
                      <q-color
                        v-model="color.positive"
                        @update:model-value="updateColors()"
                      />
                    </q-popup-proxy>
                  </q-icon>
                </div>
                <div
                  class="color text-center text-white rounded-borders bg-negative"
                >
                  negative
                  <q-icon name="colorize" class="cursor-pointer">
                    <q-popup-proxy>
                      <q-color
                        v-model="color.negative"
                        @update:model-value="updateColors()"
                      />
                    </q-popup-proxy>
                  </q-icon>
                </div>
                <div
                  class="color text-center text-white rounded-borders bg-warning"
                >
                  warning
                  <q-icon name="colorize" class="cursor-pointer">
                    <q-popup-proxy>
                      <q-color
                        v-model="color.warning"
                        @update:model-value="updateColors()"
                      />
                    </q-popup-proxy>
                  </q-icon>
                </div>
                <div
                  class="color text-center text-white rounded-borders bg-info"
                >
                  info
                  <q-icon name="colorize" class="cursor-pointer">
                    <q-popup-proxy>
                      <q-color
                        v-model="color.info"
                        @update:model-value="updateColors()"
                      />
                    </q-popup-proxy>
                  </q-icon>
                </div>
              </q-card-section>
            </q-card>
          </q-card-section>
        </q-card>
      </q-item> </q-menu
  ></q-btn>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue';
import { setCssVar } from 'quasar';
import { core } from '../core/core';

const color = ref({
  primary: '',
  secondary: '',
  accent: '',
  dark: '',
  positive: '',
  negative: '',
  warning: '',
  info: '',
});

const developerMode = computed(() => {
  return process.env.DEV;
});

onMounted(() => {
  color.value.primary = core.config.getTheme()?.primary;
  color.value.secondary = core.config.getTheme()?.secondary;
  color.value.accent = core.config.getTheme()?.accent;
  color.value.dark = core.config.getTheme()?.dark;
  color.value.positive = core.config.getTheme()?.positive;
  color.value.negative = core.config.getTheme()?.negative;
  color.value.info = core.config.getTheme()?.info;
});

function updateColors() {
  setCssVar('primary', '' + color.value.primary);
  setCssVar('secondary', '' + color.value.secondary);
  setCssVar('accent', '' + color.value.accent);
  setCssVar('dark', '' + color.value.dark);
  setCssVar('positive', '' + color.value.positive);
  setCssVar('negative', '' + color.value.negative);
  setCssVar('warning', '' + color.value.warning);
  setCssVar('info', '' + color.value.info);
}

async function invalidateSession() {
  core.auth.clearCurrentUser();
}
</script>
<style lang="sass" scoped>
.colorPalete
  width: 500px
  min-height: 300px
  overflow: hidden

.color
  min-height: 25px
  line-height: 25px
  margin: 2px
</style>
