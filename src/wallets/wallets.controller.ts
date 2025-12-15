import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { WalletsService } from './wallets.service';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { FundWalletDto } from './dto/fund-wallet.dto';
import { TransferDto } from './dto/transfer.dto';

@Controller('wallets')
export class WalletsController {
  constructor(private readonly walletsService: WalletsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  createWallet(@Body() createWalletDto: CreateWalletDto) {
    const wallet = this.walletsService.createWallet(createWalletDto);
    return {
      success: true,
      data: {
        id: wallet.id,
        currency: wallet.currency,
        balance: wallet.balance,
        createdAt: wallet.createdAt,
      },
      message: 'Wallet created successfully',
    };
  }

  @Get()
  getAllWallets() {
    const wallets = this.walletsService.getAllWallets();
    return {
      success: true,
      data: wallets.map((w) => ({
        id: w.id,
        currency: w.currency,
        balance: w.balance,
        createdAt: w.createdAt,
        updatedAt: w.updatedAt,
      })),
      count: wallets.length,
    };
  }

  @Get(':id')
  getWalletById(@Param('id') id: string) {
    const wallet = this.walletsService.getWalletById(id);
    return {
      success: true,
      data: {
        id: wallet.id,
        currency: wallet.currency,
        balance: wallet.balance,
        createdAt: wallet.createdAt,
        updatedAt: wallet.updatedAt,
      },
    };
  }

  @Get(':id/details')
  getWalletDetails(@Param('id') id: string) {
    const { wallet, transactions } =
      this.walletsService.getWalletWithHistory(id);
    return {
      success: true,
      data: {
        wallet: {
          id: wallet.id,
          currency: wallet.currency,
          balance: wallet.balance,
          createdAt: wallet.createdAt,
          updatedAt: wallet.updatedAt,
        },
        transactionHistory: transactions,
        transactionCount: transactions.length,
      },
    };
  }

  @Post(':id/fund')
  fundWallet(@Param('id') id: string, @Body() fundWalletDto: FundWalletDto) {
    const wallet = this.walletsService.fundWallet(id, fundWalletDto);
    return {
      success: true,
      data: {
        id: wallet.id,
        currency: wallet.currency,
        balance: wallet.balance,
        updatedAt: wallet.updatedAt,
      },
      message: 'Wallet funded successfully',
    };
  }

  @Post(':id/transfer')
  transferFunds(
    @Param('id') fromWalletId: string,
    @Body() transferDto: TransferDto,
  ) {
    const { from, to } = this.walletsService.transferBetweenWallets(
      fromWalletId,
      transferDto,
    );

    return {
      success: true,
      data: {
        from: {
          id: from.id,
          balance: from.balance,
        },
        to: {
          id: to.id,
          balance: to.balance,
        },
        amount: transferDto.amount,
        timestamp: new Date(),
      },
      message: 'Transfer completed successfully',
    };
  }
}
