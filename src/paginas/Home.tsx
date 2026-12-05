import './home.css';
import { useEffect, useState, type CSSProperties } from 'react';
import { link } from '../rota.ts';
import { ROTEIRO, semMovimento } from '../dados/roteiro.ts';

// --i = posição na pilha (0 embaixo)
const FOLHAS = [
  { id: 'reg1', v: 'v1, revogado', nome: 'Regulamento', trecho: <>7.2 Resgate após 60 dias.</>, revogada: true },
  { id: 'faq', v: 'v1, vigente', nome: 'FAQ aprovado', trecho: <>Respostas comuns, alinhadas ao regulamento.</> },
  { id: 'kyc', v: 'v1, vigente', nome: 'Política KYC', trecho: <>3.1 Ficha, <b>comprovante de endereço</b> e origem dos recursos.</> },
  { id: 'taxas', v: 'v1, vigente', nome: 'Tabela de taxas', trecho: <>2.1 Tarifa de <b>US$ 10</b> por operação.</> },
  { id: 'reg2', v: 'v2, vigente', nome: 'Regulamento', trecho: <>7.2 Resgate a partir de <b>30 dias</b>.</> },
];

export function Home() {
  const [atual, setAtual] = useState(0); // qual pergunta do roteiro está passando
  const [auto, setAuto] = useState(true); // troca sozinha até alguém clicar numa pergunta
  const [digitado, setDigitado] = useState('');
  const [respondeu, setRespondeu] = useState(false);

  // digita a pergunta, mostra a resposta e avança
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

  const cena = ROTEIRO[atual];
  const ativa = respondeu ? cena.documentoId : null;

  return (
    <div className="home">
      <div className="wrap">
        <section className="hero">
          <div>
            <h1>Pergunte. <span className="contorno">A gente</span> mostra a regra.</h1>
            <p className="sub">O Complya responde em segundos dúvidas sobre resgate, taxas ou cadastro, com o documento, a versão e o item de onde saiu cada resposta.</p>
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

      <div className="wrap">
        <section className="passos" aria-label="Como funciona">
          <div><b>Com fonte</b><span>Cada resposta traz o documento, a versão e o item de onde saiu.</span></div>
          <div><b>Na versão certa</b><span>A regra antiga de 60 dias não entra nas respostas de hoje.</span></div>
          <div><b>Ou com um atendente</b><span>Se nenhum documento responde, como no Imposto de Renda, uma pessoa assume.</span></div>
        </section>
        <section className="fim">
          <p>Sua dúvida, <span className="contorno">com fonte.</span></p>
          <a className="btn-d btn-ciano" href="#/chat">Fazer uma pergunta</a>
        </section>
      </div>
    </div>
  );
}
