import './home-m.css';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { link } from '../../rota.ts';
import { ROTEIRO, semMovimento } from './roteiro.ts';

// Linhas da "base oficial" escaneada. As que têm id são as que respondem alguma pergunta;
// as outras aparecem como barras cinza (texto que o feixe lê e pula).
const LINHAS: { rot: string; id?: string; texto?: string; w?: string }[] = [
  { rot: 'Reg 7.1', w: '88%' },
  { rot: 'Reg 7.2', id: 'reg2', texto: 'Resgate a partir de 30 dias da aplicação.' },
  { rot: 'Reg 7.3', w: '70%' },
  { rot: 'Reg 8.1', w: '92%' },
  { rot: 'FAQ 4', w: '64%' },
  { rot: 'Tab 2.1', id: 'taxas', texto: 'Tarifa de US$ 10 por operação.' },
  { rot: 'Tab 2.2', w: '80%' },
  { rot: 'KYC 2.4', w: '76%' },
  { rot: 'KYC 3.1', id: 'kyc', texto: 'Ficha, comprovante de endereço e origem dos recursos.' },
  { rot: 'KYC 3.2', w: '58%' },
  { rot: 'FAQ 9', w: '84%' },
];

const PASSO_MS = 150; // tempo do feixe em cada linha

// o feixe (46px de altura) fica com a borda de baixo no fim da linha atual
const feixeTop = (el?: HTMLDivElement | null) => (el ? el.offsetTop + el.offsetHeight - 40 : 0);

// Home M · Raio-X
export function HomeM() {
  const [atual, setAtual] = useState(0);
  const [auto, setAuto] = useState(true);
  const [linhaDoFeixe, setLinhaDoFeixe] = useState(-1); // -1 = feixe desligado
  const [terminou, setTerminou] = useState(false);
  const linhasEl = useRef<(HTMLDivElement | null)[]>([]); // para saber a altura real de cada linha

  const cena = ROTEIRO[atual];
  // até onde o feixe desce: a linha que responde, ou a folha inteira quando nenhuma responde
  const fim = cena.documentoId ? LINHAS.findIndex((l) => l.id === cena.documentoId) : LINHAS.length - 1;

  useEffect(() => {
    setTerminou(false);
    if (semMovimento()) {
      setLinhaDoFeixe(-1);
      setTerminou(true);
      return;
    }
    const timers: number[] = [];
    for (let k = 0; k <= fim; k++) timers.push(window.setTimeout(() => setLinhaDoFeixe(k), k * PASSO_MS));
    timers.push(window.setTimeout(() => {
      setLinhaDoFeixe(-1);
      setTerminou(true);
      if (auto) timers.push(window.setTimeout(() => setAtual((a) => (a + 1) % ROTEIRO.length), 3800));
    }, fim * PASSO_MS + 300));
    return () => timers.forEach(clearTimeout);
  }, [atual, auto, fim]);

  // classe de cada linha: já passou pelo feixe, ou é a que respondeu
  const classe = (k: number) => {
    if (terminou) return cena.documentoId && k === fim ? 'achou' : '';
    return linhaDoFeixe >= 0 && k <= linhaDoFeixe ? 'passou' : '';
  };

  return (
    <div className="home-m">
      <div className="wrap">
        <section className="hero">
          <div>
            <h1>Lemos cada linha. Você recebe a que importa.</h1>
            <p className="sub">O assistente passa um raio-X nos documentos oficiais do fundo, para no item que responde a sua dúvida e mostra de onde ele veio.</p>
            <p className="pergunta" aria-live="polite"><span className="eu">Você</span><span>{cena.pergunta}</span></p>
            <div className="chips" aria-label="Perguntas de exemplo">
              {ROTEIRO.map((c, i) => (
                <button key={c.pergunta} type="button" aria-pressed={i === atual}
                  onClick={() => { setAuto(false); setAtual(i); }}>
                  {c.pergunta}
                </button>
              ))}
            </div>
            <a className="abrir-chat" href={link('/chat', { q: cena.pergunta })}>Fazer essa pergunta no chat</a>
          </div>

          <div className="cena" aria-label="Documento sendo escaneado em busca da resposta">
            <article className="folha">
              <div className="folha-cab"><b>Base oficial do Fundo Horizonte</b><span>5 documentos · FICTÍCIO</span></div>
              {LINHAS.map((l, k) => (
                <div key={l.rot} ref={(el) => { linhasEl.current[k] = el; }} className={`linha ${classe(k)}`}>
                  <b>{l.rot}</b>
                  {l.texto ? <span>{l.texto}</span> : <i style={{ '--w': l.w } as CSSProperties} />}
                </div>
              ))}
              <div className={`feixe ${linhaDoFeixe >= 0 ? 'on' : ''}`} aria-hidden="true"
                style={{ top: feixeTop(linhasEl.current[linhaDoFeixe]) }} />
              <span className={`sembase ${terminou && !cena.documentoId ? 'on' : ''}`} aria-hidden="true">SEM BASE</span>
            </article>
            <div className={`cartao-m ${terminou ? 'on' : ''}`} aria-live="polite">
              <p>{cena.conclusao}</p>
              <small>{cena.citacao}</small>
            </div>
          </div>
        </section>

        <section className="passos" aria-label="Como funciona">
          <div><em>1</em><b>Lê tudo</b><span>Regulamento, FAQ, tabela de taxas e política de cadastro. Só as versões que valem na data da pergunta.</span></div>
          <div><em>2</em><b>Para no item certo</b><span>O trecho que responde aparece destacado, com documento, versão e número do item.</span></div>
          <div><em>3</em><b>Ou admite que não achou</b><span>Se nenhuma linha responde, como no Imposto de Renda, a pergunta vai para um atendente.</span></div>
        </section>
        <section className="fim">
          <p>Pergunte. A gente escaneia.</p>
          <a className="btn-m" href="#/chat">Fazer uma pergunta</a>
        </section>
      </div>
    </div>
  );
}
