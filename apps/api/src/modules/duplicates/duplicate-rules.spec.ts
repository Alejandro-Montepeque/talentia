import { matchByRules, RuleIdentity } from './duplicate-rules';

const id = (over: Partial<RuleIdentity> & { id: string }): RuleIdentity => ({
  fullName: 'Nombre Apellido',
  email: 'persona@correo.com',
  phone: null,
  ...over,
});

describe('matchByRules', () => {
  it('no marca nada cuando nadie coincide', () => {
    const target = id({ id: 'a', email: 'ana@x.com', phone: '7000-0001', fullName: 'Ana Pérez' });
    const others = [id({ id: 'b', email: 'beto@x.com', phone: '7000-0002', fullName: 'Beto Gil' })];
    expect(matchByRules(target, others)).toEqual([]);
  });

  it('se excluye a sí misma (mismo id, datos idénticos)', () => {
    const target = id({ id: 'a' });
    expect(matchByRules(target, [target])).toEqual([]);
  });

  it('mismo correo es la señal más fuerte (confianza 1.0)', () => {
    const target = id({ id: 'a', email: 'Ana@Correo.com', phone: null, fullName: 'Ana' });
    const others = [id({ id: 'b', email: 'ana@correo.com', phone: '1234567', fullName: 'Otra' })];
    const [m] = matchByRules(target, others);
    expect(m).toMatchObject({ matchedApplicationId: 'b', confidence: 1 });
    expect(m.evidence).toContain('correo');
  });

  it('empata teléfono ignorando código de país y separadores (últimos 8 dígitos)', () => {
    const target = id({ id: 'a', email: 'ana@x.com', phone: '+503 7720-5305', fullName: 'Ana' });
    const others = [id({ id: 'b', email: 'otra@x.com', phone: '77205305', fullName: 'Otra' })];
    const [m] = matchByRules(target, others);
    expect(m).toMatchObject({ matchedApplicationId: 'b', confidence: 0.9 });
    expect(m.evidence.toLowerCase()).toContain('teléfono');
  });

  it('empata nombre sin acentos/ñ ni puntuación (confianza 0.6)', () => {
    const target = id({ id: 'a', email: 'uno@x.com', phone: null, fullName: 'José Núñez' });
    const others = [id({ id: 'b', email: 'dos@x.com', phone: null, fullName: 'Jose Nunez' })];
    const [m] = matchByRules(target, others);
    expect(m).toMatchObject({ matchedApplicationId: 'b', confidence: 0.6 });
  });

  it('dos señales suben la confianza (correo + teléfono > solo correo)', () => {
    const target = id({ id: 'a', email: 'ana@x.com', phone: '7720-5305', fullName: 'Ana' });
    const others = [id({ id: 'b', email: 'ana@x.com', phone: '77205305', fullName: 'Distinta' })];
    const [m] = matchByRules(target, others);
    expect(m.confidence).toBe(1); // max(1, 0.9) + 0.1 → tope 1
    expect(m.evidence).toContain('correo');
    expect(m.evidence.toLowerCase()).toContain('teléfono');
  });

  it('un teléfono demasiado corto no es comparable (no marca)', () => {
    const target = id({ id: 'a', email: 'ana@x.com', phone: '123', fullName: 'Ana' });
    const others = [id({ id: 'b', email: 'beto@x.com', phone: '123', fullName: 'Beto' })];
    expect(matchByRules(target, others)).toEqual([]);
  });
});
