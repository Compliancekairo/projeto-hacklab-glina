import './home-d.css';
import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react';
import { link } from '../../rota.ts';
import { ROTEIRO, semMovimento } from './roteiro.ts';

// Folhas da pilha 3D: --i é a altura de cada uma (0 = embaixo)
const FOLHAS = [
  { id: 'reg1', v: 'v1 · revogado', nome: 'Regulamento', trecho: <>7.2 Resgate após 60 dias.</>, revogada: true },
  { id: 'faq', v: 'v1 · vigente', nome: 'FAQ aprovado', trecho: <>Respostas comuns, alinhadas ao regulamento.</> },
  { id: 'kyc', v: 'v1 · vigente', nome: 'Política KYC', trecho: <>3.1 Ficha, <b>comprovante de endereço</b> e origem dos recursos.</> },
  { id: 'taxas', v: 'v1 · vigente', nome: 'Tabela de taxas', trecho: <>2.1 Tarifa de <b>US$ 10</b> por operação.</> },
  { id: 'reg2', v: 'v2 · vigente', nome: 'Regulamento', trecho: <>7.2 Resgate a partir de <b>30 dias</b>.</> },
];

// Home D · Arquivo vivo
export function HomeD() {
  const [atual, setAtual] = useState(0); // qual pergunta do roteiro está passando
  const [auto, setAuto] = useState(true); // troca sozinha até alguém clicar numa pergunta
  const [digitado, setDigitado] = useState('');
  const [respondeu, setRespondeu] = useState(false);
  const numeros = useRef<HTMLDivElement>(null);
  const [riscado, setRiscado] = useState(false);

  // Digita a pergunta letra por letra, mostra a resposta e passa para a próxima
  useEffect(() => {
    const cena = ROTEIRO[atual];
    setRespondeu(false);
    if (semMovimento()) {
      setDigitado(cena.pergunta);
      setRespondeu(true);
      return;
    }
    const timers: number[] = [];
    let n = 0;
    const digitar = () => {
      n++;
      setDigitado(cena.pergunta.slice(0, n));
      if (n < cena.pergunta.length) {
        timers.push(window.setTimeout(digitar, 38));
        return;
      }
      timers.push(window.setTimeout(() => {
        setRespondeu(true);
        if (auto) timers.push(window.setTimeout(() => setAtual((a) => (a + 1) % ROTEIRO.length), 3600));
      }, 350));
    };
    digitar();
    return () => timers.forEach(clearTimeout); // limpa os timers ao trocar de pergunta ou sair da página
  }, [atual, auto]);

  // Risca o "60" quando a seção aparece na tela
  useEffect(() => {
    const el = numeros.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setRiscado(true); obs.disconnect(); }
    }, { threshold: 0.4 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const cena = ROTEIRO[atual];
  const ativa = respondeu ? cena.documentoId : null;

  return (
    <div className="home-d">
      <div className="wrap">
        <section className="hero">
          <div>
            <h1>Pergunte. <span className="contorno">A gente</span> mostra a regra.</h1>
            <p className="sub">Dúvidas sobre resgate, taxas ou cadastro respondidas em segundos, com o documento, a versão e o item de onde saiu cada resposta.</p>
            <div className="console" aria-live="polite"><span className="eu">Você</span><span className="digitando">{digitado}</span></div>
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

          <div className="palco" aria-label="Os documentos oficiais empilhados; o que responde a pergunta sai da pilha">
            <div className={`pilha ${respondeu && !cena.documentoId ? 'vazia' : ''}`}>
              {FOLHAS.map((f, i) => (
                <article key={f.id} style={{ '--i': i } as CSSProperties}
                  className={`folha ${f.revogada ? 'revogada' : ''} ${ativa === f.id ? 'ativa' : ''}`}>
                  <span className="v">{f.v}</span>
                  <h2>{f.nome}</h2>
                  <div className="itens"><i /><i /><i /></div>
                  <p className="trecho">{f.trecho}</p>
                </article>
              ))}
            </div>
            <div className={`resposta-d ${respondeu ? 'on' : ''}`} aria-live="polite">
              <p>{cena.conclusao}</p>
              <small>{cena.citacao}</small>
            </div>
            <div className={`carimbo-d ${respondeu && !cena.documentoId ? 'on' : ''}`} aria-hidden="true">NÃO SEI</div>
          </div>
        </section>
      </div>

      <div className="faixa" aria-hidden="true">
        <div className="faixa-trilho">
          {[0, 1].map((k) => (
            // a lista aparece duas vezes para a faixa rolar sem emenda
            <Fragment key={k}>
              <span>Regulamento v2 · item 7.2</span><span>Tabela de taxas · item 2.1</span><span>Política KYC · item 3.1</span><span>FAQ aprovado</span><span>Sem fonte? Chama uma pessoa</span>
            </Fragment>
          ))}
        </div>
      </div>

      <section className="versoes">
        <div className="wrap grade">
          <div ref={numeros} className={`numeros ${riscado ? 'riscado' : ''}`} aria-label="60 dias riscado, substituído por 30 dias">
            <span className="velho">60</span><span className="novo">30<sup>dias</sup></span>
          </div>
          <h2>Regra velha não entra na resposta.</h2>
          <div>
            <p>O regulamento mudou: o resgate, que exigia 60 dias, passou a ser permitido a partir de 30. O assistente sabe qual versão vale na data da sua pergunta e avisa quando a regra mudou.</p>
            <p>Se a pergunta for sobre algo que os documentos não cobrem, como Imposto de Renda, ele não inventa. Encaminha para um atendente.</p>
            <a className="cit" href={link('/documentos/reg2', { item: '7.2' })}>§ Regulamento v2, item 7.2</a>
          </div>
        </div>
      </section>

      <section className="final">
        <div className="wrap">
          <h2>Sua dúvida, <span className="contorno">com fonte.</span></h2>
          <div className="acoes">
            <a className="btn-d btn-ciano" href="#/chat">Fazer uma pergunta</a>
            <a className="btn-d btn-contorno" href="#/documentos">Ver os documentos</a>
          </div>
        </div>
      </section>
    </div>
  );
}
