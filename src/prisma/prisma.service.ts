import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const adpater = new PrismaPg({
      connectionString: process.env.DATABASE_URL,
    });
    super({
      adapter: adpater,
      log:
        process.env.NODE_ENV === 'development'
          ? ['query', 'info', 'warn', 'error']
          : ['error'],
    });
  }
  onModuleInit() {
    console.log('Prisma connected to the database');
    return this.$connect();
  }
  onModuleDestroy() {
    console.log('Prisma disconnected from the database');
    return this.$disconnect();
  }
  async cleanDatabase() {
    if (process.env.NODE_ENV !== 'prod') {
      const models = Reflect.ownKeys(this).filter(
        (key) => key !== 'string' && !key.toString().startsWith('_'),
      );

      return Promise.all(
        models.map((modelKey) => {
          const model = this[modelKey as keyof PrismaService] as any;
          return model.deleteMany();
        }),
      );
    }
  }
}
