export class Wallet {
  id: string;
  currency: string;
  balance: number;
  createdAt: Date;
  updatedAt: Date;

  constructor(id: string, currency: string = 'USD', balance: number = 0) {
    this.id = id;
    this.currency = currency;
    this.balance = balance;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }
}
