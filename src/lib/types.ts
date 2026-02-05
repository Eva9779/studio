export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'unknown';

export type Transaction = {
  id: string;
  amount: number;
  cardLast4: string;
  cardBrand: CardBrand;
  date: Date;
  email: string;
  status: 'Success' | 'Failed';
};
