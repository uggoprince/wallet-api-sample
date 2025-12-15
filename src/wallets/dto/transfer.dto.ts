import { IsString, IsNumber, Min, IsOptional } from 'class-validator';

export class TransferDto {
  @IsString()
  toWalletId: string;

  @IsNumber()
  @Min(0.01, { message: 'Amount must be greater than 0' })
  amount: number;

  @IsString()
  @IsOptional()
  idempotencyKey?: string;
}
