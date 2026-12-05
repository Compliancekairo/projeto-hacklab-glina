const PASSOS = [
  { t: 'Pergunta', d: 'Você escreve a dúvida e a data de referência.' },
  { t: 'Busca', d: 'O sistema procura os trechos certos nos documentos oficiais.' },
  { t: 'IA escreve', d: 'A IA resume o trecho em português simples.' },
  { t: 'Confere', d: 'A resposta só sai se o trecho sustenta o que foi dito.' },
  { t: 'Responde ou encaminha', d: 'Com fonte, ou para um atendente quando não há base.' },
];

// Equipe Kairo Tec (nomes como estão na inscrição do HackLab)
const EQUIPE = [
  { nome: 'Anna Vitória Rosa Pedro', iniciais: 'AV' },
  { nome: 'Tiago Abreu', iniciais: 'TA' },
  { nome: 'Fernando Capinam', iniciais: 'FC' },
  { nome: 'Cauã Fonseca Galvão', iniciais: 'CG' },
];

export function ComoFunciona() {
  return (
    <section className="wrap pagina">
      <div className="pagina-cab">
        <div>
          <h1>Como funciona</h1>
          <p>Regras de fundos ficam espalhadas em vários documentos, e algumas versões já não valem. O assistente lê só as fontes oficiais, responde com o trecho exato e admite quando não sabe.</p>
        </div>
      </div>

      <h2 className="secao-titulo">O caminho de uma pergunta</h2>
      <ol className="fluxo">
        {PASSOS.map((p) => <li key={p.t}><b>{p.t}</b><span>{p.d}</span></li>)}
      </ol>

      <div className="duas-colunas">
        <div className="cartao">
          <h2 className="secao-titulo" style={{ marginBottom: 0 }}>O que ele faz</h2>
          <ul>
            <li>Responde em português simples</li>
            <li>Mostra documento, versão e item de cada resposta</li>
            <li>Usa a versão da regra que vale na data da pergunta</li>
            <li>Encaminha para um atendente quando não há base</li>
          </ul>
        </div>
        <div className="cartao">
          <h2 className="secao-titulo" style={{ marginBottom: 0 }}>O que ele não faz</h2>
          <ul>
            <li>Não dá conselho de investimento</li>
            <li>Não inventa regras nem usa fontes de fora</li>
            <li>Não obedece pedidos para ignorar os documentos</li>
            <li>Não usa versões futuras antes de começarem a valer</li>
          </ul>
        </div>
      </div>

      <h2 className="secao-titulo">Declaração de uso de IA</h2>
      <div className="cartao" style={{ marginBottom: 40 }}>
        <p>No produto, a API pode consultar o modelo Gemini (Google) para perguntas fora das regras. Ele recebe só os documentos oficiais e não pesquisa na internet. As respostas sobre resgate, taxas, cadastro, abstenção e recusa vêm direto dos documentos fictícios, sem modelo.</p>
        <p>No desenvolvimento, usamos assistentes de IA (entre eles o Claude, da Anthropic) para apoiar código, textos, documentos fictícios, gabarito e o vídeo pitch. Tudo foi revisado e testado pela equipe.</p>
      </div>

      <h2 className="secao-titulo">Equipe Kairo Tec</h2>
      <div className="equipe">
        {EQUIPE.map((p) => (
          <div key={p.nome} className="cartao">
            <span className="avatar" aria-hidden="true">{p.iniciais}</span>
            <b>{p.nome}</b>
          </div>
        ))}
      </div>
    </section>
  );
}
