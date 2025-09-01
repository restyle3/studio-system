import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { DocumentsModule } from './documents/documents.module';
import { AdminModule } from './admin/admin.module';
import { TokensModule } from './tokens/tokens.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    // Usa campos explícitos do .env (evita "client password must be a string")
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST ?? 'localhost',
      port: Number(process.env.DB_PORT ?? 5432),
      username: process.env.DB_USER ?? 'studio',
      password: process.env.DB_PASS ?? 'studio',
      database: process.env.DB_NAME ?? 'studio',
      autoLoadEntities: true,
      synchronize: true, // em produção: false + migrations
    }),

    DocumentsModule,
    AdminModule,
    TokensModule,
  ],
})
export class AppModule {}
