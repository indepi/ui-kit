<template>
  <q-dialog
    ref="dialog"
    persistent
    :position="position"
    :full-height="fullscreen"
    :full-width="fullscreen || fullWidth"
  >
    <q-card flat class="dialog-card justify-center">
      <q-toolbar class="bg-grey-3">
        <q-icon v-if="icon" :name="icon" color="primary" size="sm" />

        <q-toolbar-title class="text-subtitle1">{{ title }}</q-toolbar-title>
        <slot name="title"> </slot>

        <q-btn
          icon="more_vert"
          color="primary"
          v-if="menu"
          dense
          tabindex="0"
          flat
          rounded
          class="q-mr-sm"
        >
          <q-menu auto-close>
            <q-list style="min-width: 100px">
              <q-item
                v-for="ma in menu"
                clickable
                @click="onMenuAction(ma)"
                :key="ma"
              >
                <q-item-section avatar
                  ><q-icon
                    :name="ma.icon"
                    :color="ma.warning ? 'negative' : 'primary'"
                /></q-item-section>
                <q-item-section>{{ ma.title }}</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>

        <q-btn
          flat
          dense
          rounded
          icon="close"
          v-close-popup
          color="primary"
          @click="popDialog"
        />
      </q-toolbar>

      <q-card-section>
        <q-form ref="dialogForm" class="dialog-form flex flex-center">
          <slot></slot>
        </q-form>
      </q-card-section>

      <q-card-actions
        :align="buttonsCentered ? 'around' : 'right'"
        class="bg-grey-2"
      >
        <div class="flex">
          <div class="q-mr-sm">
            <slot name="actions"></slot>
          </div>
          <div class="q-gutter-sm">
            <q-btn
              v-if="cancelVisible || acceptVisible"
              :label="cancelText"
              flat
              no-caps
              rounded
              v-close-popup
              color="primary"
              @click="cancel"
            />
            <q-btn
              v-if="acceptVisible"
              no-caps
              :label="acceptText"
              :color="confirm ? 'negative' : 'primary'"
              rounded
              :disable="!acceptEnabled || acceptPressed"
              @click="accept"
              :loading="acceptPressed"
            />
          </div>
        </div>
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script>
import { core } from '../core/core';
import { defineComponent } from 'vue';

export default defineComponent({
  props: {
    title: {
      type: String,
      required: true,
    },
    icon: {
      type: String,
      required: false,
    },
    buttonsCentered: {
      type: Boolean,
      required: false,
      default: false,
    },
    acceptVisible: {
      type: Boolean,
      required: false,
      default: false,
    },
    cancelVisible: {
      type: Boolean,
      required: false,
      default: false,
    },
    acceptEnabled: {
      type: Boolean,
      required: false,
      default: true,
    },
    acceptLabel: {
      type: String,
      required: false,
    },
    cancelLabel: {
      type: String,
      required: false,
    },
    fullscreen: {
      type: Boolean,
      required: false,
      default: false,
    },
    confirm: {
      type: Boolean,
      required: false,
      default: false,
    },
    menu: {
      /*
        Espera un array de [
          {
            icon: string,
            title: string;
            warning: boolean (false),
            run(): void;
          },
          ...
        ]
      */
      type: Object,
      required: false,
    },
  },
  computed: {
    acceptText() {
      if (this.acceptLabel) {
        return this.acceptLabel;
      } else {
        return this.$t('accept');
      }
    },
    cancelText() {
      if (this.cancelLabel) {
        return this.cancelLabel;
      } else {
        return this.$t('close');
      }
    },
    position() {
      return this.$q.screen.lt.md ? 'top' : 'standard';
    },
    fullWidth() {
      return this.$q.screen.lt.md;
    },
  },
  data() {
    return {
      acceptPressed: false,
    };
  },

  emits: ['accept', 'cancel', 'show'],

  methods: {
    show() {
      this.$refs.dialog.show();
      core.ui.pushDialog(this.$refs.dialog);
      this.$emit('show');
    },

    hide() {
      this.$refs.dialog.hide();
      this.popDialog();
    },

    popDialog() {
      core.ui.popDialog();
    },

    async accept() {
      const valid = await this.$refs.dialogForm.validate();
      if (valid) {
        // Desactivamos el botón momentaneamente
        this.acceptPressed = true;

        this.$emit('accept', this);

        // Lo volvemos a activar en caso de que haya ocurrido un error
        setTimeout(() => {
          this.acceptPressed = false;
        }, 2000);
      }
    },

    cancel() {
      this.$emit('cancel');
      core.ui.popDialog();
    },

    async onMenuAction(action) {
      action.run();
    },
  },
});
</script>
<style lang="sass" scoped>
.dialog-card
  max-width: 90vw
.dialog-form
  overflow-y: auto
  max-height: 580px
  min-width: 320px
</style>
