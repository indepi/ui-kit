export interface Currency {
  id: string;
  name: string;
  description: string;
  symbol: string;
}

export interface MoneyAmount {
  currency: Currency;
  value: number;
}

const DEFAULT_CURRENCIES = [
  {
    id: '1',
    name: 'ars',
    description: 'ARS',
    symbol: '$',
  },
  {
    id: '2',
    name: 'usd',
    description: 'DOLARS',
    symbol: 'u$s',
  },
] as Currency[];

export class MoneyPlugin {
  async init() {
    console.info('money plugin initialized');
  }

  getCurrencies(): Currency[] | null {
    return DEFAULT_CURRENCIES;
  }

  getDefaultCurrency(): Currency | null {
    if (DEFAULT_CURRENCIES[0]) {
      return DEFAULT_CURRENCIES[0];
    }
    return null;
  }

  getCurrencyByName(name: string): Currency | null {
    const currency = this.getCurrencies()?.find((c) => c.name == name);
    return currency ? currency : null;
  }

  createMoneyAmount(value: number): MoneyAmount | null {
    const defaultCurrency = this.getDefaultCurrency();

    if (defaultCurrency) {
      return {
        currency: defaultCurrency,
        value: value,
      };
    }

    return null;
  }
}
