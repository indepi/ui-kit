<template>
  <q-btn color="primary" outline rounded icon="chat" :label="label" no-caps>
    <q-menu>
      <q-list separator>
        <q-item v-for="m in messages" :key="m" style="height: 80px">
          <q-item-section>
            <q-item-label>{{ m.title }}</q-item-label>
            <q-item-label caption>{{ m.details }}</q-item-label>
          </q-item-section>
          <q-item-section side>
            <div>
              <q-btn
                size="lg"
                dense
                rounded
                flat
                color="primary"
                icon="content_copy"
                @click="copyInputContent(m)"
              />
              <q-btn
                size="lg"
                flat
                dense
                rounded
                icon="mdi-whatsapp"
                color="green-14"
                @click="sendQuickMessage(m)"
                v-close-popup
                :disabled="!destination"
              />
              <q-btn
                size="lg"
                flat
                dense
                rounded
                icon="mail_outline"
                color="primary"
                @click="sendEmail(m)"
                v-close-popup
                :disabled="!emailAddress"
              />
            </div>
          </q-item-section>
        </q-item>
      </q-list>
    </q-menu>
  </q-btn>
</template>

<script setup>
import { core } from '../core/core';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const props = defineProps({
  label: {
    type: String,
    required: false,
    default: '',
  },
  destination: {
    type: String,
  },
  emailAddress: {
    type: String,
  },
  messages: {
    type: Object,
    required: true,
  },
});

function sendQuickMessage(msg) {
  const url =
    'https://wa.me/' +
    props.destination +
    '?text=' +
    encodeURIComponent(msg.body());

  window.open(url, '_system');
}

async function sendEmail(msg) {
  const url =
    'mailto:' +
    props.emailAddress +
    '?subject=' +
    encodeURIComponent(msg.details) +
    '&body=' +
    encodeURIComponent(msg.body());

  window.open(url, '_system');
}

function copyInputContent(msg) {
  navigator.clipboard.writeText(msg.body());
  core.ui.notifySuccess(t('copiedToClipboard'));
}
</script>
