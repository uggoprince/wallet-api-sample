import { Module } from '@nestjs/common';
import { WalletsController } from './wallets.controller';
import { WalletsService } from './wallets.service';
import { TransactionsService } from '../transactions/transactions.service';

@Module({
  controllers: [WalletsController],
  providers: [WalletsService, TransactionsService],
  exports: [WalletsService],
})
export class WalletsModule {}
