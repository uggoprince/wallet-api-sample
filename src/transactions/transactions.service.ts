import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Transaction } from './transaction.entity';
import { TransactionType } from 'src/types';

@Injectable()
export class TransactionsService {
  private readonly transactions = new Map<string, Transaction[]>();
  private readonly idempotencyStore = new Map<string, Transaction>();

  createTransaction(
    type: TransactionType,
    walletId: string,
    amount: number,
    balance: number,
    description: string,
    otherWalletId?: string,
    idempotencyKey?: string,
  ): Transaction {
    // Check for duplicate using idempotency key
    if (idempotencyKey && this.idempotencyStore.has(idempotencyKey)) {
      return this.idempotencyStore.get(idempotencyKey)!;
    }

    const transaction = new Transaction({
      id: uuidv4(),
      type,
      walletId,
      amount,
      balance,
      description,
      otherWalletId,
      idempotencyKey,
    });

    // Store transaction in wallet history
    if (!this.transactions.has(walletId)) {
      this.transactions.set(walletId, []);
    }
    this.transactions.get(walletId)!.push(transaction);

    // Store in idempotency store if key provided
    if (idempotencyKey) {
      this.idempotencyStore.set(idempotencyKey, transaction);
    }

    return transaction;
  }

  getTransactionHistory(walletId: string): Transaction[] {
    return this.transactions.get(walletId) || [];
  }

  getAllTransactions(): Transaction[] {
    const allTransactions: Transaction[] = [];
    this.transactions.forEach((txs) => allTransactions.push(...txs));
    return allTransactions.sort(
      (a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0),
    );
  }

  getTransactionByIdempotencyKey(key: string): Transaction | undefined {
    return this.idempotencyStore.get(key);
  }
}
