export enum TransactionType {
  CREATE = 'CREATE',
  FUND = 'FUND',
  TRANSFER = 'TRANSFER',
}

export interface TransactionObject {
  id: string;
  type: TransactionType;
  walletId: string;
  amount: number;
  balance: number;
  description: string;
  otherWalletId?: string;
  idempotencyKey?: string;
  createdAt?: Date;
}
