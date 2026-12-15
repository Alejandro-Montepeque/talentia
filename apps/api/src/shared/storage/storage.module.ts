import { Module } from '@nestjs/common';
import { CV_STORAGE } from './cv-storage';
import { LocalCvStorage } from './local-cv-storage';

/**
 * Infra de almacenamiento del CV. Expone el token `CV_STORAGE` (ADR 0006).
 * Dev → disco local; producción → GCS (se cambia solo el `useClass`).
 */
@Module({
  providers: [{ provide: CV_STORAGE, useClass: LocalCvStorage }],
  exports: [CV_STORAGE],
})
export class StorageModule {}
