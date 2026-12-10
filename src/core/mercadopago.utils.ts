import { loadMercadoPago } from '@mercadopago/sdk-js';

export class MercadoPagoUtils {
  async init() {
    console.debug('initializing mercadopago sdk');
    await loadMercadoPago();
  }

  async renderButton(
    containerId: string,
    publicKey: string,
    preferenceId: string,
  ) {
    // @ts-expect-error Property 'MercadoPago' does not exist on type 'Window & typeof globalThis'
    const mp = new window.MercadoPago(publicKey, { locale: 'es-AR' });

    const settings = {
      initialization: {
        preferenceId: preferenceId,
        redirectMode: 'modal',
      },
      customization: {
        valueProp: 'security_safety',
        visual: {
          buttonBackground: 'white',
          borderRadius: '5px',
        },
      },
    };

    // Ver: https://www.mercadopago.com.ar/developers/es/docs/checkout-bricks/integration-test/test-cards
    // 5287 3383 1025 3304
    // PIN: 123
    // Venc.: 11/30
    // Titular: APRO / OTHE
    // (DNI) 12345678
    // https://localhost:3000/#/ok?collection_id=1323642716&collection_status=approved&payment_id=1323642716&status=approved&external_reference=1;55088&payment_type=debit_card&merchant_order_id=31591620738&preference_id=76693910-30555389-dac9-41b9-a606-6b02d3e8ca06&site_id=MLA&processing_mode=aggregator&merchant_account_id=null

    mp.bricks().create('wallet', containerId, settings);
  }
}
