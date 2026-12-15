import { BadRequestException, PipeTransform } from '@nestjs/common';
import type { ZodSchema } from 'zod';

/**
 * Valida (y normaliza) el body contra un esquema zod de `@talentia/shared`.
 * Mismo esquema que usa el formulario en el front → una sola fuente de verdad.
 * En error devuelve `message: string[]` (igual que class-validator), que el front ya sabe leer.
 */
export class ZodValidationPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: ZodSchema<T>) {}

  transform(value: unknown): T {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      const messages = result.error.issues.map((i) =>
        i.path.length ? `${i.path.join('.')}: ${i.message}` : i.message,
      );
      throw new BadRequestException(messages);
    }
    return result.data;
  }
}
