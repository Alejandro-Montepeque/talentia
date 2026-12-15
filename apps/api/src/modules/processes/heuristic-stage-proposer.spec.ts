import { HeuristicStageProposer } from './heuristic-stage-proposer';

describe('HeuristicStageProposer', () => {
  const proposer = new HeuristicStageProposer();
  const nombres = (desc: string) => proposer.propose(desc).map((s) => s.name);

  it('siempre arranca con Recepción de CVs y Filtro con IA', () => {
    const res = nombres('cualquier proceso');
    expect(res.slice(0, 2)).toEqual(['Recepción de CVs', 'Filtro con IA']);
  });

  it('agrega las etapas mencionadas en el orden del embudo', () => {
    const res = nombres(
      'Recibimos CVs, hacen una prueba técnica, luego entrevista con el líder y al final la oferta.',
    );
    expect(res).toContain('Prueba técnica');
    expect(res).toContain('Oferta');
    expect(res.indexOf('Prueba técnica')).toBeLessThan(res.indexOf('Oferta'));
  });

  it('cierra con Oferta por defecto aunque no se mencione un paso final', () => {
    const res = nombres('Solo recibimos CVs y los filtramos.');
    expect(res[res.length - 1]).toBe('Oferta');
  });

  it('no repite una etapa aunque la descripción la mencione varias veces', () => {
    const res = nombres('entrevista, otra entrevista y una entrevista más, luego oferta');
    const entrevistas = res.filter((n) => n === 'Entrevista').length;
    expect(entrevistas).toBeLessThanOrEqual(1);
  });

  it('es determinista: misma descripción → mismas etapas', () => {
    const desc = 'prueba técnica y entrevista';
    expect(proposer.propose(desc)).toEqual(proposer.propose(desc));
  });
});
