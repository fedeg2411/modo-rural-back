import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CategoriesModule } from './categories/categories.module';
import { CompaniesModule } from './companies/companies.module';
import { UsersModule } from './users/users.module';
import { ListingFavoritesModule } from './listing-favorites/listing-favorites.module';
import { ListingViewsModule } from './listing-views/listing-views.module';
import { ListingMediaModule } from './listing-media/listing-media.module';
import { ListingsModule } from './listings/listings.module';
import { ListingPriceModule } from './listing-price/listing-price.module';
import { ListingFinancingModule } from './listing-financing/listing-financing.module';
import { LeadsModule } from './leads/leads.module';
import { AuthModule } from './auth/auth.module';
import { AdsModule } from './ads/ads.module';
import { ContactRequestsModule } from './contact-requests/contact-requests.module';
import { UserContactsModule } from './user-contacts/user-contacts.module';
import { ConversationsModule } from './conversations/conversations.module';
import { BannersModule } from './banners/banners.module';
import { AppSettingsModule } from './app-settings/app-settings.module';
import { RoleLimitsModule } from './role-limits/role-limits.module';
import { RoleChangeRequestsModule } from './role-change-requests/role-change-requests.module';
import { EmailModule } from './email/email.module';
import { UserProfileModule } from './user-profile/user-profile.module';
import { NotificationsModule } from './notifications/notifications.module';
import { StorageModule } from './storage/storage.module';

@Module({
  imports: [
    // Configuración global de variables de entorno
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ScheduleModule.forRoot(),

    // Configuración de TypeORM con Supabase PostgreSQL
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST'),
        port: parseInt(configService.get('DB_PORT') ?? '5432', 10),
        username: configService.get('DB_USER'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_NAME'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: false, // ¡IMPORTANTE! No sincronizar automáticamente en producción
        logging: ['error', 'schema', 'warn'], // logs básicos de TypeORM
        ssl: {
          rejectUnauthorized: false, // Necesario para Supabase
        },
      }),
    }),
    CategoriesModule,
    CompaniesModule,
    ListingsModule,
    UsersModule,
    ListingFavoritesModule,
    ListingViewsModule,
    ListingMediaModule,
    ListingPriceModule,
    ListingFinancingModule,
    LeadsModule,
    AuthModule,
    AdsModule,
    ContactRequestsModule,
    UserContactsModule,
    ConversationsModule,
    BannersModule,
    AppSettingsModule,
    RoleLimitsModule,
    RoleChangeRequestsModule,
    EmailModule,
    UserProfileModule,
    NotificationsModule,
    StorageModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
