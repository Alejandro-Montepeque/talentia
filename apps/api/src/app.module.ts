import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AppConfigModule } from './shared/config/config.module';
import { PrismaModule } from './shared/database/prisma.module';
import { JwtAuthGuard } from './shared/auth-guards/jwt-auth.guard';
import { RolesGuard } from './shared/auth-guards/roles.guard';
import { AuthModule } from './modules/auth/auth.module';
import { CompaniesModule } from './modules/companies/companies.module';
import { UsersModule } from './modules/users/users.module';
import { ProcessesModule } from './modules/processes/processes.module';
import { VacanciesModule } from './modules/vacancies/vacancies.module';
import { ApplicationsModule } from './modules/applications/applications.module';
import { ScoringModule } from './modules/scoring/scoring.module';
import { DuplicatesModule } from './modules/duplicates/duplicates.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    AppConfigModule,
    EventEmitterModule.forRoot(),
    PrismaModule,
    AuthModule,
    CompaniesModule,
    UsersModule,
    ProcessesModule,
    VacanciesModule,
    ApplicationsModule,
    ScoringModule,
    DuplicatesModule,
  ],
  controllers: [HealthController],
  providers: [
    // Orden importa: autentica (JWT) y luego autoriza (roles). Ambos globales.
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
