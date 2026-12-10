# @indepi/ui-kit

Librería de componentes Vue 3 + Quasar y comportamiento frontend reutilizable, extraída de SiRES
sin nada del dominio de negocio (reservas, tenants, etc.).

## Qué incluye

**Componentes** (`src/components`): `DataTable`, `ListDataTable`, `DialogContainer`, `ConfirmDialog`,
`EditorPage`, `BasicPage`, `BoxContainer`, `ConfigPanel`, inputs (`InputText`, `InputEmail`, `InputPassword`,
`InputPhone`, `InputWhatsapp`, `InputNumber`, `InputMoney`, `InputURL`, `InputCuit`), `DateSelector`,
`DateRange`, `DateRangeCard`, `HourSelector`, `CronEditor`, `GenericSelector`, `LocationSelector`,
`LocationMapSelector`, `MapView`, `AddressEditor`, `SignDialog`, `QuickMessage`, `RichTextEditor`,
`AuthInfo`, `DeveloperOptions`, `MainMenuItem`, `BigButton`, `DetailLine`, `ReportParamsForm`; y las páginas `ErrorNotFound` y `ForbiddenPage`.

**Núcleo** (`src/core`), accesible como `core`: `core.api` (axios + auth + errores), `core.auth` (classic / firebase / drul),
`core.config`, `core.storage` (cifrado local), `core.cookies`, `core.ui` (notify, loading, diálogos, tema, formato),
`core.rules` (validaciones de Quasar), `core.dateUtils`, `core.geoUtils`, utilidades de mapa/ubicación (OpenLayers,
Nominatim, Google Places), `MercadoPagoUtils` (botón de pago de MercadoPago) y export CSV/PDF.

**Puntos de extensión** (plugins que la app reemplaza): `errorsPlugin`, `moneyPlugin`, `httpHeadersPlugin`, `routesPlugin`.

**i18n**: mensajes por defecto en `es-AR`, `es-ES`, `en-US`, `pt-BR` (los de las claves que usan los componentes).
Se mezclan con los de la app sin pisarlos.

## Uso

Requiere en la app: `vue`, `quasar`, `vue-i18n` (modo composition), `vue-router`, `pinia`.

```ts
// boot/ui-kit.ts (Quasar)
import { boot } from 'quasar/wrappers';
import { installUiKit, core } from '@indepi/ui-kit';
import '@indepi/ui-kit/style.css';
import { i18n } from './i18n';

export default boot(({ app, router }) => {
  installUiKit(app, {
    i18n,                         // opcional: sin esto el kit instala el suyo
    router,
    config: 'cfg/config.json',    // URL u objeto (BACKEND_URL, AUTH_MODE, THEME, FIREBASE, ...)
    versionUrl: '/version.json',  // o null
    storagePassphrase: 'cambiame',
    routes: { auth: '/login' },
    plugins: { /* errorsPlugin, moneyPlugin, httpHeadersPlugin, routesPlugin */ },
  });
});
// luego, cuando la app esté lista: await core.init();
```

```vue
<script setup lang="ts">
import { DataTable, InputEmail } from '@indepi/ui-kit';
</script>
```

Los componentes usan clases de Quasar, así que la app debe registrar los componentes de Quasar que use (o todos).

`ReportParamsForm` resuelve los parámetros `date` y de texto. Para otros tipos (de dominio) la app provee el slot
`param-<tipo>`, que recibe `param` y `values`:

```vue
<ReportParamsForm v-model="values" :params="params">
  <template #param-resourceType="{ param, values }">
    <MiSelectorDeTipo v-model="values[param.name]" />
  </template>
</ReportParamsForm>
```

`storagePassphrase` cifra los datos locales: si la app ya tiene datos guardados, hay que pasar la misma clave que usaba
antes o se pierden (por ejemplo, las sesiones).

## Desarrollo

```sh
npm install
npm run typecheck
npm run build      # dist/ (ES + CJS + tipos + css)
```

## Notas

- Se extrajo copiando desde `sires/frontend/src`; desde la 0.2.0 SiRES la consume como dependencia git fijada a un tag
  (`github:indepi/ui-kit#vX.Y.Z`).
- `date-fns` v2 y otros subpaths se resuelven con un bundler (Vite/Quasar); no se importa directo desde Node ESM.
- `InputCuit` y `rules.cuit` son específicos de Argentina; se dejaron por ser genéricos de validación.
- Quedaron fuera por ser de negocio o de la app: stores de reservas/tenants, `sires/*` y selectores de dominio.
