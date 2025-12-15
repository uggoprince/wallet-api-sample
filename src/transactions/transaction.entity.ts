import { TransactionObject, TransactionType } from 'src/types';

export class Transaction {
  id: string;
  type: TransactionType;
  walletId: string;
  amount: number;
  balance: number;
  otherWalletId?: string;
  description: string;
  createdAt?: Date;
  idempotencyKey?: string;

  constructor(params: TransactionObject) {
    this.id = params.id;
    this.type = params.type;
    this.walletId = params.walletId;
    this.amount = params.amount;
    this.balance = params.balance;
    this.otherWalletId = params.otherWalletId;
    this.description = params.description;
    this.createdAt = new Date();
    this.idempotencyKey = params.idempotencyKey;
  }
}
