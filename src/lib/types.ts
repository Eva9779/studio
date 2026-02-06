export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'paypal' | 'unknown';

export type Transaction = {
  id: string;
  amount: number;
  cardLast4: string;
  cardBrand: CardBrand;
  date: Date;
  email?: string;
  status: 'Success' | 'Failed';
};
