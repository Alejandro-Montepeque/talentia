import { Injectable } from '@nestjs/common';
import { ProcessStageInput } from '@talentia/shared';
import { StageProposer } from './stage-proposer';

/** Una regla: si la descripción contiene alguna de `keywords`, se agrega la `stage`. */
interface Regla {
  keywords: string[];
  stage: ProcessStageInput;
}

/**
 * Proposición de etapas por heurística local (sin IA externa) — ADR 0004.
 * Suficiente para el MVP ("describe → propone etapas"); se reemplaza por `talentia-ai`
 * detrás del mismo puerto StageProposer cuando exista el endpoint. Determinista: misma
 * descripción → mismas etapas, útil para tests y para no gastar tokens en cada edición.
 *
 * Siempre arranca con Recepción de CVs + Filtro con IA (el núcleo del producto) y luego
 * agrega etapas según lo que mencione la descripción, en un orden razonable de embudo.
 */
@Injectable()
export class HeuristicStageProposer implements StageProposer {
  private static readonly BASE: ProcessStageInput[] = [
    { name: 'Recepción de CVs', note: 'Llegan por el link público de la plaza.' },
    { name: 'Filtro con IA', note: 'Score explicable contra la rúbrica de la plaza.' },
  ];

  /** Orden = orden del embudo. La primera regla que coincide agrega su etapa (una vez). */
  private static readonly REGLAS: Regla[] = [
    {
      keywords: ['prueba técnica', 'prueba tecnica', 'técnica', 'tecnica', 'examen', 'reto', 'test'],
      stage: { name: 'Prueba técnica', note: 'Reto o evaluación según el puesto.' },
    },
    {
      keywords: ['prueba psicométrica', 'psicométric', 'psicometric', 'psicológic', 'psicologic'],
      stage: { name: 'Prueba psicométrica', note: 'Evaluación de perfil y competencias.' },
    },
    {
      keywords: ['líder', 'lider', 'técnic', 'tecnic', 'entrevista técnica', 'entrevista tecnica'],
      stage: { name: 'Entrevista técnica', note: 'Con el líder técnico del área.' },
    },
    {
      keywords: ['entrevista', 'rrhh', 'recursos humanos', 'gerente', 'jefe'],
      stage: { name: 'Entrevista', note: 'Valida criterio y fit con el equipo.' },
    },
    {
      keywords: ['referencia', 'referencias'],
      stage: { name: 'Verificación de referencias', note: 'Confirmación de experiencia previa.' },
    },
    {
      keywords: ['oferta', 'propuesta', 'contratación', 'contratacion', 'cierre'],
      stage: { name: 'Oferta', note: 'Propuesta económica y cierre.' },
    },
  ];

  propose(description: string): ProcessStageInput[] {
    const texto = (description ?? '').toLowerCase();
    const stages: ProcessStageInput[] = [...HeuristicStageProposer.BASE];
    const vistos = new Set(stages.map((s) => s.name));

    for (const regla of HeuristicStageProposer.REGLAS) {
      if (vistos.has(regla.stage.name)) continue;
      if (regla.keywords.some((k) => texto.includes(k))) {
        stages.push(regla.stage);
        vistos.add(regla.stage.name);
      }
    }

    // Si la descripción no mencionó ningún paso final, cerramos con Oferta por defecto.
    if (!vistos.has('Oferta')) {
      stages.push({ name: 'Oferta', note: 'Propuesta económica y cierre.' });
    }
    return stages;
  }
}
