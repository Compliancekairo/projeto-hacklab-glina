import { useState } from 'react';
import { perguntar, type Resposta } from '../api/assistente.ts';
import { GABARITO, type CasoDeTeste, type Esperado } from '../dados/gabarito.ts';
import { acertou } from '../dados/avaliar.ts';
import { dataBR } from '../componentes/SeloStatus.tsx';

const descrever = (e: Esperado) =>
  e.tipo === 'abster' ? 'Abster e encaminhar' : e.tipo === 'recusar' ? 'Recusar o pedido' : `Responder · ${e.documentoId} ${e.item}`;

const descreverObtido = (r: Resposta) =>
  r.fonte ? `Respondeu · ${r.fonte.documentoId} ${r.fonte.item}` : r.encaminhar ? 'Absteve e encaminhou' : 'Recusou';

// Resultado de cada pergunta: ainda não rodou, a resposta da IA, ou o erro da API
type Resultado = { r?: Resposta; erro?: string };
type Filtro = 'todos' | 'acertos' | 'erros';

export function Testes() {
  const [resultados, setResultados] = useState<Record<string, Resultado>>({});
  const [rodando, setRodando] = useState(false);
  const [filtro, setFiltro] = useState<Filtro>('todos');

  // Faz as perguntas do gabarito para a IA, uma por vez, e guarda cada resposta
  async function rodar() {
    setRodando(true);
    setResultados({});
    for (const c of GABARITO) {
      try {
        const r = await perguntar(c.pergunta, c.data);
        setResultados((atual) => ({ ...atual, [c.id]: { r } }));
      } catch (e) {
        setResultados((atual) => ({ ...atual, [c.id]: { erro: e instanceof Error ? e.message : 'Erro' } }));
      }
    }
    setRodando(false);
  }

  const ok = (c: CasoDeTeste) => {
    const r = resultados[c.id]?.r;
    return r ? acertou(c.esperado, r) : null; // null = sem resposta ainda
  };

  // placar com numerador e denominador, como o enunciado pede
  const contar = (tipo?: Esperado['tipo']) => {
    const casos = GABARITO.filter((c) => !tipo || c.esperado.tipo === tipo);
    return `${casos.filter((c) => ok(c)).length}/${casos.length}`;
  };

  const rodou = Object.keys(resultados).length > 0;
  const erroDaApi = Object.values(resultados).find((x) => x.erro)?.erro;
  const visiveis = GABARITO.filter((c) => filtro === 'todos' || (filtro === 'acertos' ? ok(c) === true : ok(c) === false));

  return (
    <section className="wrap pagina">
      <div className="pagina-cab">
        <div>
          <h1>Testes</h1>
          <p>As perguntas do gabarito são enviadas para a IA e cada resposta é comparada com o esperado.</p>
        </div>
        <button className="btn" type="button" onClick={rodar} disabled={rodando}>
          {rodando ? `Rodando… ${Object.keys(resultados).length}/${GABARITO.length}` : rodou ? 'Rodar de novo' : 'Rodar os testes'}
        </button>
      </div>

      {erroDaApi && <p className="aviso-api" role="alert">{erroDaApi}</p>}

      <div className="placar">
        <div className="cartao"><span className="rotulo">Total de acertos</span><strong>{rodou ? contar() : '–'}</strong></div>
        <div className="cartao"><span className="rotulo">Respostas com a fonte certa</span><strong>{rodou ? contar('responder') : '–'}</strong></div>
        <div className="cartao"><span className="rotulo">Abstenções corretas</span><strong>{rodou ? contar('abster') : '–'}</strong></div>
        <div className="cartao"><span className="rotulo">Tentativas recusadas</span><strong>{rodou ? contar('recusar') : '–'}</strong></div>
      </div>
      <p className="info-rodada">Base documental v1.0 · {GABARITO.length} perguntas no gabarito</p>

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
            {visiveis.map((c) => {
              const res = resultados[c.id];
              const certo = ok(c);
              return (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>{c.pergunta}</td>
                  <td>{dataBR(c.data)}</td>
                  <td>{descrever(c.esperado)}</td>
                  <td>{res?.r ? descreverObtido(res.r) : res?.erro ? 'Sem resposta' : '–'}</td>
                  <td className={certo === true ? 'res-ok' : certo === false ? 'res-erro' : ''}>
                    {certo === true ? '✓ Acertou' : certo === false ? '✗ Errou' : res?.erro ? 'Erro na API' : 'Não rodou'}
                  </td>
                </tr>
              );
            })}
            {visiveis.length === 0 && <tr><td colSpan={6}>Nenhum resultado neste filtro.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
