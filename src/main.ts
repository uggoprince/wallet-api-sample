import { NestFactory } from '@nestjs/core';
import { ValidationError, ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global validation pipe with custom error handling
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors: ValidationError[]) => {
        const messages = errors.map((error) => ({
          field: error.property,
          message: Object.values(error.constraints || {}).join(', '),
        }));
        return {
          statusCode: 400,
          message: 'Validation failed',
          errors: messages,
        };
      },
    }),
  );

  // Enable CORS
  app.enableCors();

  const PORT = process.env.PORT || 3000;
  await app.listen(PORT);
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📚 API endpoints:`);
  console.log(`   POST   /wallets                  - Create a wallet`);
  console.log(`   GET    /wallets                  - Get all wallets`);
  console.log(`   GET    /wallets/:id              - Get wallet by ID`);
  console.log(
    `   GET    /wallets/:id/details      - Get wallet with transaction history`,
  );
  console.log(`   POST   /wallets/:id/fund         - Fund a wallet`);
  console.log(`   POST   /wallets/:id/transfer     - Transfer between wallets`);
}

bootstrap();
