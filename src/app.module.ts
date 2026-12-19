import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { createObserveModule } from '@nestjs/observe';
import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'node:path';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { SamplesModule } from './samples/samples.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();
const publicRootPath = join(import.meta.dirname, '..', 'public');

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'planetary-samples-api',
    }),
    ServeStaticModule.forRoot({
      rootPath: publicRootPath,
      exclude: ['/graphql'],
    }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      path: '/graphql',
      graphiql: true,
      sortSchema: true,
    }),
    SamplesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
