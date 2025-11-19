import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheModule } from '@nestjs/cache-manager';
import { ItemsModule } from './items/items.module';
import { Item } from './items/entities/item.entity';

@Module({
  imports: [
    CacheModule.register({
      ttl: 60000, 
      max: 1000, 
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_DATABASE || 'test18_db',
      entities: [Item],
      synchronize: process.env.NODE_ENV !== 'production',
      logging: false,
      extra: {
        max: parseInt(process.env.DB_POOL_MAX || '50'),
        min: parseInt(process.env.DB_POOL_MIN || '10'),
        idleTimeoutMillis: parseInt(process.env.DB_POOL_IDLE_TIMEOUT || '30000'),
        connectionTimeoutMillis: parseInt(process.env.DB_POOL_CONNECTION_TIMEOUT || '5000'),
        statement_timeout: 30000,
        query_timeout: 30000,
      },
    }),
    ItemsModule,
  ],
})
export class AppModule {}

