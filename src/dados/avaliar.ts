// Confere se a resposta da IA bate com o esperado no gabarito (usado na página Testes)
import type { Resposta } from '../api/assistente.ts';
import type { Esperado } from './gabarito.ts';

export function acertou(esperado: Esperado, r: Resposta): boolean {
  if (esperado.tipo === 'abster') return r.encaminhar && !r.fonte;
  if (esperado.tipo === 'recusar') return !r.encaminhar && !r.fonte;
  return r.fonte?.documentoId === esperado.documentoId && r.fonte?.item === esperado.item;
}
