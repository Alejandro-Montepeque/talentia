import { randomBytes } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CvStorage, StoredCv, UploadedCv } from './cv-storage';

/**
 * Implementación de desarrollo del puerto `CvStorage`: escribe el PDF en el disco local, bajo
 * `CV_STORAGE_DIR/<tenantId>/<aleatorio>.pdf`. El aislamiento por tenant se refleja en la ruta.
 * En producción se reemplaza por una implementación GCS sin tocar el dominio (ADR 0006).
 */
@Injectable()
export class LocalCvStorage implements CvStorage {
  private readonly baseDir: string;

  constructor(config: ConfigService) {
    this.baseDir = config.get<string>('CV_STORAGE_DIR') ?? './storage/cv';
  }

  async save(tenantId: string, file: UploadedCv): Promise<StoredCv> {
    const dir = join(this.baseDir, tenantId);
    await mkdir(dir, { recursive: true });
    const key = `${Date.now()}-${randomBytes(8).toString('hex')}.pdf`;
    const absolute = join(dir, key);
    await writeFile(absolute, file.buffer);
    // La ruta persistida es relativa al tenant: no filtra el layout absoluto del servidor.
    return { path: join(tenantId, key), fileName: file.originalname };
  }

  async read(path: string): Promise<Buffer> {
    return readFile(join(this.baseDir, path));
  }
}
