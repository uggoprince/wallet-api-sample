import { Test, TestingModule } from '@nestjs/testing';
import { WalletsService } from './wallets.service';
import { TransactionsService } from '../transactions/transactions.service';
import {
  WalletNotFoundException,
  InsufficientBalanceException,
  InvalidAmountException,
  InvalidTransactionException,
} from '../common/exceptions/custom-exceptions';

describe('WalletsService', () => {
  let service: WalletsService;
  let transactionsService: TransactionsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [WalletsService, TransactionsService],
    }).compile();

    service = module.get<WalletsService>(WalletsService);
    transactionsService = module.get<TransactionsService>(TransactionsService);
  });

  describe('createWallet', () => {
    it('should create a wallet with default currency USD', () => {
      const wallet = service.createWallet({});
      expect(wallet.id).toBeDefined();
      expect(wallet.currency).toBe('USD');
      expect(wallet.balance).toBe(0);
    });

    it('should create a wallet with custom currency and initial balance', () => {
      const wallet = service.createWallet({
        currency: 'EUR',
        initialBalance: 100,
      });
      expect(wallet.currency).toBe('EUR');
      expect(wallet.balance).toBe(100);
    });

    it('should record creation transaction', () => {
      const wallet = service.createWallet({ initialBalance: 50 });
      const history = transactionsService.getTransactionHistory(wallet.id);
      expect(history).toHaveLength(1);
      expect(history[0].type).toBe('CREATE');
    });
  });

  describe('getWalletById', () => {
    it('should return wallet if exists', () => {
      const createdWallet = service.createWallet({});
      const wallet = service.getWalletById(createdWallet.id);
      expect(wallet.id).toBe(createdWallet.id);
    });

    it('should throw WalletNotFoundException if not exists', () => {
      expect(() => service.getWalletById('non-existent-id')).toThrow(
        WalletNotFoundException,
      );
    });
  });

  describe('fundWallet', () => {
    it('should add funds to wallet', () => {
      const wallet = service.createWallet({ initialBalance: 100 });
      const fundedWallet = service.fundWallet(wallet.id, { amount: 50 });
      expect(fundedWallet.balance).toBe(150);
    });

    it('should throw InvalidAmountException for zero amount', () => {
      const wallet = service.createWallet({});
      expect(() => service.fundWallet(wallet.id, { amount: 0 })).toThrow(
        InvalidAmountException,
      );
    });

    it('should throw InvalidAmountException for negative amount', () => {
      const wallet = service.createWallet({});
      expect(() => service.fundWallet(wallet.id, { amount: -50 })).toThrow(
        InvalidAmountException,
      );
    });

    it('should record fund transaction', () => {
      const wallet = service.createWallet({});
      service.fundWallet(wallet.id, { amount: 100 });
      const history = transactionsService.getTransactionHistory(wallet.id);
      expect(history).toHaveLength(2); // CREATE + FUND
      expect(history[1].type).toBe('FUND');
      expect(history[1].amount).toBe(100);
    });
  });

  describe('transferBetweenWallets', () => {
    it('should transfer funds from one wallet to another', () => {
      const wallet1 = service.createWallet({ initialBalance: 100 });
      const wallet2 = service.createWallet({ initialBalance: 50 });

      const { from, to } = service.transferBetweenWallets(wallet1.id, {
        toWalletId: wallet2.id,
        amount: 30,
      });

      expect(from.balance).toBe(70);
      expect(to.balance).toBe(80);
    });

    it('should throw InsufficientBalanceException when balance is low', () => {
      const wallet1 = service.createWallet({ initialBalance: 50 });
      const wallet2 = service.createWallet({ initialBalance: 0 });

      expect(() =>
        service.transferBetweenWallets(wallet1.id, {
          toWalletId: wallet2.id,
          amount: 100,
        }),
      ).toThrow(InsufficientBalanceException);
    });

    it('should throw InvalidTransactionException for self-transfer', () => {
      const wallet = service.createWallet({ initialBalance: 100 });

      expect(() =>
        service.transferBetweenWallets(wallet.id, {
          toWalletId: wallet.id,
          amount: 50,
        }),
      ).toThrow(InvalidTransactionException);
    });

    it('should throw WalletNotFoundException for non-existent recipient', () => {
      const wallet = service.createWallet({ initialBalance: 100 });

      expect(() =>
        service.transferBetweenWallets(wallet.id, {
          toWalletId: 'non-existent',
          amount: 50,
        }),
      ).toThrow(WalletNotFoundException);
    });

    it('should record transfer transactions for both wallets', () => {
      const wallet1 = service.createWallet({ initialBalance: 100 });
      const wallet2 = service.createWallet({ initialBalance: 50 });

      service.transferBetweenWallets(wallet1.id, {
        toWalletId: wallet2.id,
        amount: 30,
      });

      const history1 = transactionsService.getTransactionHistory(wallet1.id);
      const history2 = transactionsService.getTransactionHistory(wallet2.id);

      expect(history1).toHaveLength(2); // CREATE + TRANSFER
      expect(history2).toHaveLength(2); // CREATE + TRANSFER
      expect(history1[1].type).toBe('TRANSFER');
      expect(history2[1].type).toBe('TRANSFER');
    });
  });

  describe('getWalletWithHistory', () => {
    it('should return wallet with transaction history', () => {
      const wallet = service.createWallet({ initialBalance: 100 });
      service.fundWallet(wallet.id, { amount: 50 });

      const { wallet: w, transactions } = service.getWalletWithHistory(
        wallet.id,
      );

      expect(w.id).toBe(wallet.id);
      expect(transactions).toHaveLength(2);
      expect(transactions[0].type).toBe('CREATE');
      expect(transactions[1].type).toBe('FUND');
    });
  });
});
