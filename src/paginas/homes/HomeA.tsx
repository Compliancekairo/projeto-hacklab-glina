import './home-a.css';
import { link } from '../../rota.ts';

// Home A · O trecho riscado (as animações do risco e do marca-texto são só CSS)
export function HomeA() {
  return (
    <div className="home-a">
      <div className="wrap">
        <section className="hero">
          <div>
            <h1>Regras mudam. Sua resposta acompanha.</h1>
            <p className="sub">Pergunte sobre resgate, taxas ou cadastro. O assistente responde em português simples e mostra o trecho exato do regulamento que vale hoje.</p>
            <div className="acoes">
              <a className="btn-a btn-azul" href="#/chat">Fazer uma pergunta</a>
              <a className="btn-a btn-linha" href="#/documentos">Ver os documentos</a>
            </div>
          </div>
          <div className="cena" aria-label="Exemplo: resposta ligada ao item 7.2 do regulamento">
            <div className="folha">
              <div className="folha-cab"><b>Regulamento do Fundo Horizonte</b><span className="selo-a">v2 · vigente</span></div>
              <p className="item"><b>7.1</b><span>O cotista solicita o resgate pelo canal oficial.</span></p>
              <p className="item alvo"><b>7.2</b><span><span className="marca">A solicitação de resgate pode ser feita a partir de <span className="velho">60 dias</span> <span className="novo">30 dias</span> da aplicação.</span></span></p>
              <p className="item"><b>7.3</b><span>O valor é pago em até 5 dias úteis.</span></p>
              <span className="carimbo">FICTÍCIO</span>
            </div>
            <div className="resposta-a">
              <p className="pergunta">“Posso pedir resgate com 20 dias?”</p>
              <p className="conclusao">Ainda não. O pedido pode ser feito a partir de 30 dias.</p>
              <a className="fonte" href={link('/documentos/reg2', { item: '7.2' })}>§ Regulamento v2, item 7.2</a>
              <p className="ressalva">Até 31/12/2025 valia a v1, que exigia 60 dias.</p>
            </div>
          </div>
        </section>
      </div>

      <section className="tipos">
        <div className="wrap">
          <h2>Três jeitos de responder, nenhum deles chutando.</h2>
          <p className="intro">O assistente só usa os documentos oficiais. Quando eles não bastam, ele diz isso e chama uma pessoa. Clique numa pergunta para testar no chat.</p>
          <a className="linha-r" href={link('/chat', { q: 'A taxa é em reais ou em dólares?' })}>
            <p className="q">A taxa é em reais ou em dólares?</p>
            <p className="a"><b>Em dólares: US$ 10 por operação.</b> O trecho da Tabela de Taxas aparece junto da resposta.</p>
            <span className="etq e1">Responde com a fonte</span>
          </a>
          <a className="linha-r" href={link('/chat', { q: 'A regra de resgate sempre foi de 30 dias?' })}>
            <p className="q">A regra sempre foi de 30 dias?</p>
            <p className="a"><b>Não.</b> Até 2025 eram 60 dias. Ele mostra as duas versões e diz qual vale para a sua data.</p>
            <span className="etq e2">Compara versões</span>
          </a>
          <a className="linha-r" href={link('/chat', { q: 'Quanto vou pagar de Imposto de Renda?' })}>
            <p className="q">Quanto vou pagar de Imposto de Renda?</p>
            <p className="a"><b>Os documentos não falam disso.</b> Em vez de inventar, ele encaminha sua pergunta para um atendente.</p>
            <span className="etq e3">Chama uma pessoa</span>
          </a>
        </div>
      </section>
    </div>
  );
}
