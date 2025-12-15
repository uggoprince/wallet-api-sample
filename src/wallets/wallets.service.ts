import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Wallet } from './wallet.entity';
import { TransactionsService } from '../transactions/transactions.service';
import {
  WalletNotFoundException,
  InsufficientBalanceException,
  InvalidAmountException,
  InvalidTransactionException,
  DuplicateTransactionException,
} from '../common/exceptions/custom-exceptions';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { FundWalletDto } from './dto/fund-wallet.dto';
import { TransferDto } from './dto/transfer.dto';
import { TransactionType } from 'src/types';
import { Transaction } from 'src/transactions/transaction.entity';

@Injectable()
export class WalletsService {
  private readonly wallets = new Map<string, Wallet>();

  constructor(private readonly transactionsService: TransactionsService) {}

  createWallet(createWalletDto: CreateWalletDto): Wallet {
    const walletId = uuidv4();
    const wallet = new Wallet(
      walletId,
      createWalletDto.currency || 'USD',
      createWalletDto.initialBalance || 0,
    );

    this.wallets.set(walletId, wallet);

    // Record creation transaction
    this.transactionsService.createTransaction(
      TransactionType.CREATE,
      walletId,
      createWalletDto.initialBalance || 0,
      wallet.balance,
      'Wallet created',
    );

    return wallet;
  }

  getWalletById(walletId: string): Wallet {
    const wallet = this.wallets.get(walletId);
    if (!wallet) {
      throw new WalletNotFoundException(walletId);
    }
    return wallet;
  }

  getAllWallets(): Wallet[] {
    return Array.from(this.wallets.values());
  }

  fundWallet(walletId: string, fundWalletDto: FundWalletDto): Wallet {
    const wallet = this.getWalletById(walletId);

    // Validate amount
    if (fundWalletDto.amount <= 0) {
      throw new InvalidAmountException('Fund amount must be positive');
    }

    // Check for duplicate transaction (idempotency)
    if (fundWalletDto.idempotencyKey) {
      const existingTx =
        this.transactionsService.getTransactionByIdempotencyKey(
          fundWalletDto.idempotencyKey,
        );
      if (existingTx && existingTx.type === TransactionType.FUND) {
        throw new DuplicateTransactionException();
      }
    }

    // Update balance
    wallet.balance += fundWalletDto.amount;
    wallet.updatedAt = new Date();

    // Record transaction
    this.transactionsService.createTransaction(
      TransactionType.FUND,
      walletId,
      fundWalletDto.amount,
      wallet.balance,
      `Funded with ${fundWalletDto.amount}`,
      undefined,
      fundWalletDto.idempotencyKey,
    );

    return wallet;
  }

  transferBetweenWallets(
    fromWalletId: string,
    transferDto: TransferDto,
  ): { from: Wallet; to: Wallet } {
    // Validate amount
    if (transferDto.amount <= 0) {
      throw new InvalidAmountException('Transfer amount must be positive');
    }

    // Prevent self-transfer
    if (fromWalletId === transferDto.toWalletId) {
      throw new InvalidTransactionException(
        'Cannot transfer to the same wallet',
      );
    }

    // Get both wallets
    const fromWallet = this.getWalletById(fromWalletId);
    const toWallet = this.getWalletById(transferDto.toWalletId);

    // Check balance
    if (fromWallet.balance < transferDto.amount) {
      throw new InsufficientBalanceException(
        fromWallet.balance,
        transferDto.amount,
      );
    }

    // Check for duplicate transaction (idempotency)
    if (transferDto.idempotencyKey) {
      const existingTx =
        this.transactionsService.getTransactionByIdempotencyKey(
          transferDto.idempotencyKey,
        );
      if (existingTx && existingTx.type === TransactionType.TRANSFER) {
        throw new DuplicateTransactionException();
      }
    }

    // Execute transfer
    fromWallet.balance -= transferDto.amount;
    toWallet.balance += transferDto.amount;
    fromWallet.updatedAt = new Date();
    toWallet.updatedAt = new Date();

    // Record transactions for both wallets
    this.transactionsService.createTransaction(
      TransactionType.TRANSFER,
      fromWalletId,
      transferDto.amount,
      fromWallet.balance,
      `Transferred ${transferDto.amount} to ${transferDto.toWalletId}`,
      transferDto.toWalletId,
      transferDto.idempotencyKey,
    );

    this.transactionsService.createTransaction(
      TransactionType.TRANSFER,
      transferDto.toWalletId,
      transferDto.amount,
      toWallet.balance,
      `Received ${transferDto.amount} from ${fromWalletId}`,
      fromWalletId,
      transferDto.idempotencyKey,
    );

    return { from: fromWallet, to: toWallet };
  }

  getWalletWithHistory(walletId: string): {
    wallet: Wallet;
    transactions: Transaction[];
  } {
    const wallet = this.getWalletById(walletId);
    const transactions =
      this.transactionsService.getTransactionHistory(walletId);

    return {
      wallet,
      transactions: transactions.map((tx) => ({
        id: tx.id,
        walletId: tx.walletId,
        type: tx.type,
        amount: tx.amount,
        balance: tx.balance,
        description: tx.description,
        otherWalletId: tx.otherWalletId,
        createdAt: tx.createdAt,
      })),
    };
  }
}
