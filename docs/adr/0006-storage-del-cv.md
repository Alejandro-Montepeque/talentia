# ADR 0006 — Almacenamiento del CV por un puerto (local en dev, GCS en producción)

- **Estado:** aceptada
- **Fecha:** 2026-12-15
- **Afecta:** hito 3 (link público + postulación + storage). Aparece el módulo `applications`.

## Contexto

Al recibir una postulación por el link público llega un **PDF** (el CV). Hay que persistirlo en
algún lado: en desarrollo no queremos depender de un bucket en la nube, y en producción
(Cloud Run) el disco del contenedor es efímero, así que el CV debe ir a un almacenamiento
gestionado (Google Cloud Storage). El dominio (`ApplicationsService`) no debería saber **dónde**
vive el archivo — igual que el `StageProposer` (ADR 0004) abstrae de dónde salen las etapas.

## Decisión

Se define un **puerto** `CvStorage` (`shared/storage/cv-storage.ts`) con una sola operación:

```ts
save(tenantId, file) -> { path, fileName }
```

- La implementación del MVP en dev es `LocalCvStorage`: escribe el PDF en disco bajo
  `CV_STORAGE_DIR/<tenantId>/<aleatorio>.pdf`. El `tenantId` entra en la ruta → el aislamiento
  por tenant se refleja también en el storage.
- En producción se registra una implementación `GcsCvStorage` (mismo contrato) cambiando solo el
  `useClass` del `StorageModule`. El dominio no cambia.
- En la base de datos, `applications.cvStoragePath` guarda el **identificador opaco** que devuelve
  el puerto (ruta relativa al tenant / llave del objeto), no la ruta absoluta del servidor.

El `ApplicationsService` valida que el archivo sea PDF y no supere 10 MB **antes** de guardarlo.

## Consecuencias

- **A favor:** dev sin dependencias de nube; cambiar a GCS no toca el dominio; el aislamiento por
  tenant es explícito en la ruta.
- **En contra (lo asumimos):** el disco local no sirve en Cloud Run (efímero) → hay que
  implementar `GcsCvStorage` antes de desplegar. El servir/descargar el CV al head hunter
  (endpoint autenticado que lee del storage) se resuelve cuando se arme el ranking (hito 5).
- La vista previa/descarga del CV y las URLs firmadas quedan fuera de este ADR (se verán con el
  detalle del candidato).
