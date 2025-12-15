import { HttpException, HttpStatus } from '@nestjs/common';

export class WalletNotFoundException extends HttpException {
  constructor(walletId: string) {
    super(
      {
        status: HttpStatus.NOT_FOUND,
        message: `Wallet with ID ${walletId} not found`,
        error: 'WALLET_NOT_FOUND',
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class InsufficientBalanceException extends HttpException {
  constructor(currentBalance: number, requestedAmount: number) {
    super(
      {
        status: HttpStatus.BAD_REQUEST,
        message: `Insufficient balance. Current: ${currentBalance}, Requested: ${requestedAmount}`,
        error: 'INSUFFICIENT_BALANCE',
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class InvalidAmountException extends HttpException {
  constructor(message: string = 'Amount must be positive') {
    super(
      {
        status: HttpStatus.BAD_REQUEST,
        message,
        error: 'INVALID_AMOUNT',
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class InvalidTransactionException extends HttpException {
  constructor(message: string) {
    super(
      {
        status: HttpStatus.BAD_REQUEST,
        message,
        error: 'INVALID_TRANSACTION',
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class DuplicateTransactionException extends HttpException {
  constructor() {
    super(
      {
        status: HttpStatus.CONFLICT,
        message: 'This transaction has already been processed',
        error: 'DUPLICATE_TRANSACTION',
      },
      HttpStatus.CONFLICT,
    );
  }
}
