/**
 * Puerto de almacenamiento del CV (ADR 0006). El dominio guarda el PDF por esta interfaz,
 * sin saber dónde vive. Hoy: disco local (dev). Mañana: Cloud Storage (GCS) — mismo contrato.
 */
export const CV_STORAGE = Symbol('CV_STORAGE');

/** Archivo subido (subconjunto de Express.Multer.File que nos interesa). */
export interface UploadedCv {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

export interface StoredCv {
  /** Identificador opaco para recuperar el archivo (ruta/llave según el backend de storage). */
  path: string;
  /** Nombre original del archivo, tal como lo subió el candidato. */
  fileName: string;
}

export interface CvStorage {
  /** Persiste el PDF de un candidato bajo un tenant y devuelve su ubicación. */
  save(tenantId: string, file: UploadedCv): Promise<StoredCv>;
  /** Recupera los bytes del PDF por la `path` opaca que devolvió `save` (p. ej. para scoring). */
  read(path: string): Promise<Buffer>;
}
