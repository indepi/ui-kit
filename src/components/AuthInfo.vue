<template>
  <div v-if="!user">
    <q-avatar
      @click="login"
      color="white"
      text-color="primary"
      icon="person"
      class="cursor-pointer"
    ></q-avatar>
  </div>
  <div v-if="user">
    <q-tooltip>{{ user.name }}</q-tooltip>
    <q-avatar v-if="photoAvailable">
      <img :src="user.image" referrerpolicy="no-referrer" />
      <q-menu auto-close>
        <q-item>
          <q-card v-if="user" flat class="authInfo">
            <q-card-section>
              <div class="text-secondary text-center">
                <div>{{ $t('userSession') }}</div>
              </div>
            </q-card-section>
            <q-card-section>
              <div class="row">
                <div class="col-3">
                  <q-avatar size="60px">
                    <q-img :src="user.image" referrerpolicy="no-referrer" />
                  </q-avatar>
                </div>
                <div class="col-9 q-pa-sm">
                  <div class="text-primary text-bold">
                    {{ userDescription }}
                  </div>
                  <div class="text-grey-7 text-caption">{{ user.name }}</div>
                </div>
              </div>
              <q-btn
                v-if="!hideDetails"
                @click="userDetails"
                outline
                rounded
                class="full-width q-mt-md"
                size="sm"
                color="primary"
                :label="$t('details')"
              ></q-btn>
            </q-card-section>

            <q-card-actions align="around" class="q-mt-lg">
              <q-btn
                @click="logout"
                flat
                color="primary"
                rounded
                icon="logout"
                >{{ $t('logout') }}</q-btn
              >
            </q-card-actions>
          </q-card>
        </q-item>
      </q-menu>
    </q-avatar>

    <q-avatar
      v-else
      color="white"
      text-color="primary"
      icon="person"
      class="cursor-pointer q-ma-xs"
    >
      <q-menu auto-close>
        <q-item>
          <q-card v-if="user" flat class="authInfo">
            <q-card-section>
              <div class="text-secondary text-center">
                <div>{{ $t('userSession') }}</div>
              </div>
            </q-card-section>
            <q-card-section>
              <div class="row">
                <div class="col-3">
                  <q-icon color="primary" name="account_circle" size="xl" />
                </div>
                <div class="col-9">
                  <div class="text-primary text-bold">
                    {{ userDescription }}
                  </div>
                  <div class="text-grey-7 text-caption">{{ user.name }}</div>
                </div>
                <q-btn
                  v-if="!hideDetails"
                  @click="userDetails"
                  outline
                  rounded
                  class="full-width q-mt-md"
                  size="sm"
                  color="primary"
                  :label="$t('details')"
                ></q-btn>
              </div>
            </q-card-section>

            <q-card-actions vertical align="around">
              <q-btn @click="logout" flat color="secondary" icon="logout">{{
                $t('logout')
              }}</q-btn>
            </q-card-actions>
          </q-card>
        </q-item>
      </q-menu></q-avatar
    >
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { core } from '../core/core';

const props = defineProps({
  extra: {
    type: Boolean,
    required: false,
    default: false,
  },
  hideDetails: {
    type: Boolean,
    required: false,
    default: false,
  },
  description: {
    type: String,
    required: false,
  },
});

const emit = defineEmits(['before-login', 'logout', 'details']);
const router = useRouter();
const { t } = useI18n();

const user = computed(() => core.auth.getCurrentUser());

const photoAvailable = computed(() => {
  return !!(user.value && user.value.image != null);
});

const userDescription = computed(() => {
  return props.description ? props.description : user.value?.description;
});

async function logout() {
  await core.auth.logout();
  core.ui.notifySuccess(t('sessionClosed'));
  router.replace('/auth');
  emit('logout');
}

async function login() {
  emit('before-login');
  router.push('/auth');
}

function userDetails() {
  emit('details');
}
</script>
<style lang="sass" scoped>
.authInfo
  width: 320px
</style>
