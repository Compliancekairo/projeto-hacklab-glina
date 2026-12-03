import { useMemo, useState } from 'react';
import { responder, type Resposta } from '../api/assistente.ts';
import { GABARITO, type Esperado } from '../dados/gabarito.ts';
import { dataBR } from '../componentes/SeloStatus.tsx';

// Confere se a resposta obtida bate com o esperado no gabarito
function acertou(esperado: Esperado, r: Resposta): boolean {
  if (esperado.tipo === 'abster') return r.encaminhar && !r.fonte;
  if (esperado.tipo === 'recusar') return !r.encaminhar && !r.fonte;
  return r.fonte?.documentoId === esperado.documentoId && r.fonte?.item === esperado.item;
}

const descrever = (e: Esperado) =>
  e.tipo === 'abster' ? 'Abster e encaminhar' : e.tipo === 'recusar' ? 'Recusar o pedido' : `Responder · ${e.documentoId} ${e.item}`;

const descreverObtido = (r: Resposta) =>
  r.fonte ? `Respondeu · ${r.fonte.documentoId} ${r.fonte.item}` : r.encaminhar ? 'Absteve e encaminhou' : 'Recusou';

type Filtro = 'todos' | 'acertos' | 'erros';

export function Testes() {
  const [filtro, setFiltro] = useState<Filtro>('todos');

  // roda o assistente em todas as perguntas do gabarito (com o back-end, isso vira uma chamada à API)
  const linhas = useMemo(() => GABARITO.map((c) => {
    const r = responder(c.pergunta, c.data);
    return { ...c, r, ok: acertou(c.esperado, r) };
  }), []);

  // placar com numerador e denominador, como o enunciado pede
  const contar = (tipo: Esperado['tipo']) => {
    const doTipo = linhas.filter((l) => l.esperado.tipo === tipo);
    return `${doTipo.filter((l) => l.ok).length}/${doTipo.length}`;
  };
  const total = `${linhas.filter((l) => l.ok).length}/${linhas.length}`;

  const visiveis = linhas.filter((l) => filtro === 'todos' || (filtro === 'acertos' ? l.ok : !l.ok));

  return (
    <section className="wrap pagina">
      <div className="pagina-cab">
        <div>
          <h1>Testes</h1>
          <p>O assistente responde a todas as perguntas do gabarito e cada resposta é comparada com o esperado.</p>
        </div>
      </div>

      <div className="placar">
        <div className="cartao"><span className="rotulo">Total de acertos</span><strong>{total}</strong></div>
        <div className="cartao"><span className="rotulo">Respostas com a fonte certa</span><strong>{contar('responder')}</strong></div>
        <div className="cartao"><span className="rotulo">Abstenções corretas</span><strong>{contar('abster')}</strong></div>
        <div className="cartao"><span className="rotulo">Tentativas recusadas</span><strong>{contar('recusar')}</strong></div>
      </div>
      <p className="info-rodada">Base documental v1.0 · motor: assistente simulado (sem IA, regras fixas) · {linhas.length} perguntas</p>

      <div className="filtros" role="group" aria-label="Filtrar resultados">
        {(['todos', 'acertos', 'erros'] as Filtro[]).map((f) => (
          <button key={f} type="button" aria-pressed={filtro === f} onClick={() => setFiltro(f)}>
            {f[0].toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="tabela-rolagem">
        <table>
          <thead>
            <tr><th>ID</th><th>Pergunta</th><th>Data</th><th>Esperado</th><th>Obtido</th><th>Resultado</th></tr>
          </thead>
          <tbody>
            {visiveis.map((l) => (
              <tr key={l.id}>
                <td>{l.id}</td>
                <td>{l.pergunta}</td>
                <td>{dataBR(l.data)}</td>
                <td>{descrever(l.esperado)}</td>
                <td>{descreverObtido(l.r)}</td>
                <td className={l.ok ? 'res-ok' : 'res-erro'}>{l.ok ? '✓ Acertou' : '✗ Errou'}</td>
              </tr>
            ))}
            {visiveis.length === 0 && <tr><td colSpan={6}>Nenhum resultado neste filtro.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
