import type { PayoutMethod } from '../types';

export interface PayoutMeta {
  id: PayoutMethod;
  label: string;
  short: string;
  description: string;
}

export const PAYOUT_META: Record<PayoutMethod, PayoutMeta> = {
  upi: {
    id: 'upi',
    label: 'UPI',
    short: 'UPI',
    description: 'Programs that pay directly via UPI or instant Indian bank transfer.',
  },
  gift_card: {
    id: 'gift_card',
    label: 'Gift Card',
    short: 'Gift Cards',
    description: 'Programs that redeem rewards as Amazon, brand, or digital gift cards.',
  },
  paypal: {
    id: 'paypal',
    label: 'PayPal',
    short: 'PayPal',
    description: 'Programs offering cashouts directly to a PayPal account.',
  },
  ai_credits: {
    id: 'ai_credits',
    label: 'AI Credits',
    short: 'AI Credits',
    description: 'Free tokens, compute credits, and LLM balances for AI tools.',
  },
  crypto: {
    id: 'crypto',
    label: 'Crypto',
    short: 'Crypto',
    description: 'Programs that pay in USDC, Bitcoin, or other supported tokens.',
  },
  cash: {
    id: 'cash',
    label: 'Cash / Revenue Share',
    short: 'Cash',
    description: 'Cash bonuses, bank transfers, or ongoing ad revenue share.',
  },
  discount: {
    id: 'discount',
    label: 'Discounts / Top-Up Bonus',
    short: 'Discounts',
    description: 'Promo codes, cashback, and extra balance on purchases or top-ups.',
  },
  other: {
    id: 'other',
    label: 'Other Rewards',
    short: 'Other',
    description: 'In-app coins, points, gems, and other platform rewards.',
  },
};

export const PAYOUT_LIST: PayoutMeta[] = [
  PAYOUT_META.upi,
  PAYOUT_META.gift_card,
  PAYOUT_META.paypal,
  PAYOUT_META.ai_credits,
  PAYOUT_META.crypto,
  PAYOUT_META.cash,
  PAYOUT_META.discount,
];
