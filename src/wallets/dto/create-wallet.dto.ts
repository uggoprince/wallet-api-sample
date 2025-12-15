import { IsString, IsOptional, IsNumber, Min } from 'class-validator';

export class CreateWalletDto {
  @IsString()
  @IsOptional()
  currency?: string = 'USD';

  @IsNumber()
  @Min(0, { message: 'Initial balance must be non-negative' })
  @IsOptional()
  initialBalance?: number = 0;
}
