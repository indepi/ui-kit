// Componentes
export { default as AddressEditor } from './components/AddressEditor.vue';
export { default as AuthInfo } from './components/AuthInfo.vue';
export { default as BasicPage } from './components/BasicPage.vue';
export { default as BigButton } from './components/BigButton.vue';
export { default as BoxContainer } from './components/BoxContainer.vue';
export { default as ConfigPanel } from './components/ConfigPanel.vue';
export { default as ConfirmDialog } from './components/ConfirmDialog.vue';
export { default as CronEditor } from './components/CronEditor.vue';
export { default as DataTable } from './components/DataTable.vue';
export { default as DateRange } from './components/DateRange.vue';
export { default as DateRangeCard } from './components/DateRangeCard.vue';
export { default as DateSelector } from './components/DateSelector.vue';
export { default as DetailLine } from './components/DetailLine.vue';
export { default as DeveloperOptions } from './components/DeveloperOptions.vue';
export { default as DialogContainer } from './components/DialogContainer.vue';
export { default as EditorPage } from './components/EditorPage.vue';
export { default as GenericSelector } from './components/GenericSelector.vue';
export { default as HourSelector } from './components/HourSelector.vue';
export { default as InputCuit } from './components/InputCuit.vue';
export { default as InputEmail } from './components/InputEmail.vue';
export { default as InputMoney } from './components/InputMoney.vue';
export { default as InputNumber } from './components/InputNumber.vue';
export { default as InputPassword } from './components/InputPassword.vue';
export { default as InputPhone } from './components/InputPhone.vue';
export { default as InputText } from './components/InputText.vue';
export { default as InputURL } from './components/InputURL.vue';
export { default as InputWhatsapp } from './components/InputWhatsapp.vue';
export { default as ListDataTable } from './components/ListDataTable.vue';
export { default as LocationMapSelector } from './components/LocationMapSelector.vue';
export { default as LocationSelector } from './components/LocationSelector.vue';
export { default as MainMenuItem } from './components/MainMenuItem.vue';
export { default as MapView } from './components/MapView.vue';
export { default as QuickMessage } from './components/QuickMessage.vue';
export { default as ReportParamsForm } from './components/ReportParamsForm.vue';
export { default as RichTextEditor } from './components/RichTextEditor.vue';
export { default as SignDialog } from './components/SignDialog.vue';
export { default as ErrorNotFound } from './pages/ErrorNotFound.vue';
export { default as ForbiddenPage } from './pages/ForbiddenPage.vue';

// Núcleo
export { core, Core } from './core/core';
export { API } from './core/api';
export { Auth } from './core/auth';
export { Config } from './core/config';
export type { Theme, FirebaseConfig, SupportedLocale } from './core/config';
export { Cookies } from './core/cookies';
export { DateUtils } from './core/date.utils';
export { export2CSV, export2PDF } from './core/export';
export { GeoUtils } from './core/geo.utils';
export { default as globals } from './core/globals';
export { MapUtils } from './core/map.utils';
export { MercadoPagoUtils } from './core/mercadopago.utils';
export { Rules } from './core/rules';
export { Storage } from './core/storage';
export { UI } from './core/ui';
export { NominatimUtils } from './core/location/nominatim.utils';
export { GooglePlacesUtils } from './core/location/google-places.utils';
export { ErrorsPlugin } from './core/plugins/errors-plugin';
export { HttpHeadersPlugin } from './core/plugins/http-headers-plugin';
export { MoneyPlugin } from './core/plugins/money-plugin';
export type { Currency, MoneyAmount } from './core/plugins/money-plugin';
export { RoutesPlugin } from './core/plugins/routes-plugin';

// Store
export { useUIStore } from './stores/ui';

// Integración
export { installUiKit } from './install';
export type { UiKitOptions } from './install';
export { i18n, messages, setHostI18n } from './i18n';
