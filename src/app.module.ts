import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { AuthModule } from './auth/auth.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AiIdeasModule } from './ai-ideas/ai-ideas.module';
import { RevenueModule } from './revenue/revenue.module';
import { FansModule } from './fans/fans.module';
import { DealsModule } from './deals/deals.module';
import { TranscriptionModule } from './transcription/transcription.module';

// Seed services
import { AiIdeasService } from './ai-ideas/ai-ideas.service';
import { DealsService } from './deals/deals.service';
import { FansService } from './fans/fans.service';
import { RevenueService } from './revenue/revenue.service';
import { AnalyticsService } from './analytics/analytics.service';

@Module({
  imports: [
    // ─────────────────────────────────────────────
    // ENV CONFIG
    // ─────────────────────────────────────────────
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // ─────────────────────────────────────────────
    // POSTGRESQL DATABASE
    // ─────────────────────────────────────────────
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],

      inject: [ConfigService],

      useFactory: (config: ConfigService) => ({
        type: 'postgres',

        host: config.get<string>('DB_HOST'),

        port: Number(config.get<string>('DB_PORT')),

        username: config.get<string>('DB_USERNAME'),

        password: config.get<string>('DB_PASSWORD'),

        database: config.get<string>('DB_NAME'),

        autoLoadEntities: true,

        synchronize: true,
      }),
    }),

    // ─────────────────────────────────────────────
    // GRAPHQL
    // ─────────────────────────────────────────────
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,

      autoSchemaFile: true,

      playground: true,

      introspection: true,

      context: ({ req }) => ({ req }),
    }),

    // ─────────────────────────────────────────────
    // FEATURE MODULES
    // ─────────────────────────────────────────────
    AuthModule,
    AnalyticsModule,
    AiIdeasModule,
    RevenueModule,
    FansModule,
    DealsModule,
    TranscriptionModule,
  ],

  controllers: [AppController],

  providers: [AppService],
})

export class AppModule implements OnModuleInit {
  constructor(
    private aiIdeasService: AiIdeasService,
    private dealsService: DealsService,
    private fansService: FansService,
    private revenueService: RevenueService,
    private analyticsService: AnalyticsService,
  ) {}

  // ─────────────────────────────────────────────
  // SEED DATABASE
  // ─────────────────────────────────────────────
  async onModuleInit() {
    await Promise.all([
      this.aiIdeasService.seedDefaultIdeas(),
      this.dealsService.seed(),
      this.fansService.seed(),
      this.revenueService.seed(),
      this.analyticsService.seed(),
    ]);
  }
}