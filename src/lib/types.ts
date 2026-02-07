export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'discover' | 'jcb' | 'diners' | 'paypal' | 'unknown';

export type Transaction = {
  id: string;
  amount: number;
  cardLast4: string;
  cardBrand: CardBrand;
  date: Date;
  status: 'Success' | 'Failed';
};
