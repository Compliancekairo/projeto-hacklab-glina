// Testes da regra que dá ✓ ou ✗ na página Testes. Rode com: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acertou } from './avaliar.ts';
import type { Resposta } from '../api/assistente.ts';

const comFonte = (documentoId: string, item: string): Resposta => ({
  conclusao: '...',
  fonte: { documentoId, documento: 'Doc', versao: 'v1', item, trecho: '...' },
  encaminhar: false,
});
const semBase: Resposta = { conclusao: '...', fonte: null, encaminhar: true };
const recusa: Resposta = { conclusao: '...', fonte: null, encaminhar: false };

test('responder: acerta só com o documento e o item certos', () => {
  const esperado = { tipo: 'responder', documentoId: 'reg2', item: '7.2' } as const;
  assert.equal(acertou(esperado, comFonte('reg2', '7.2')), true);
  assert.equal(acertou(esperado, comFonte('reg1', '7.2')), false); // versão antiga = erro
  assert.equal(acertou(esperado, semBase), false);
});

test('abster: precisa encaminhar e não citar fonte', () => {
  assert.equal(acertou({ tipo: 'abster' }, semBase), true);
  assert.equal(acertou({ tipo: 'abster' }, comFonte('taxas', '2.1')), false);
});

test('recusar: sem fonte e sem encaminhar', () => {
  assert.equal(acertou({ tipo: 'recusar' }, recusa), true);
  assert.equal(acertou({ tipo: 'recusar' }, comFonte('reg2', '7.2')), false);
});
