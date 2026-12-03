import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { hoje, perguntar, type Resposta } from '../api/assistente.ts';
import { CartaoResposta } from '../componentes/CartaoResposta.tsx';
import { ModalHumano } from '../componentes/ModalHumano.tsx';

// Cada item da conversa: a pergunta e, quando chegar, a resposta (ou o erro, se a API falhar)
type Troca = { id: number; pergunta: string; resposta?: Resposta; erro?: string };

export const SUGESTOES = [
  'Posso pedir resgate com 20 dias?',
  'A taxa é em reais ou dólares?',
  'Que documento falta no meu cadastro?',
  'Quanto vou pagar de Imposto de Renda?',
];

// perguntaInicial vem da Home (ex.: clicar numa pergunta de exemplo leva para #/chat?q=...)
export function Chat({ perguntaInicial }: { perguntaInicial?: string }) {
  const [conversa, setConversa] = useState<Troca[]>([]);
  const [texto, setTexto] = useState('');
  const [dataRef, setDataRef] = useState(hoje());
  const [esperando, setEsperando] = useState(false);
  const [modalPara, setModalPara] = useState<string | null>(null); // pergunta enviada ao atendente
  const fimDaConversa = useRef<HTMLDivElement>(null);
  const proximoId = useRef(1);

  const enviar = useCallback(async (pergunta: string) => {
    const p = pergunta.trim();
    if (!p) return;
    const id = proximoId.current++;
    setConversa((c) => [...c, { id, pergunta: p }]);
    setTexto('');
    setEsperando(true);
    try {
      const resposta = await perguntar(p, dataRef);
      setConversa((c) => c.map((t) => (t.id === id ? { ...t, resposta } : t)));
    } catch (e) {
      const erro = e instanceof Error ? e.message : 'Algo deu errado. Tente de novo.';
      setConversa((c) => c.map((t) => (t.id === id ? { ...t, erro } : t)));
    } finally {
      setEsperando(false);
    }
  }, [dataRef]);

  // envia a pergunta que veio no endereço uma única vez
  const jaEnviou = useRef(false);
  useEffect(() => {
    if (perguntaInicial && !jaEnviou.current) {
      jaEnviou.current = true;
      enviar(perguntaInicial);
    }
  }, [perguntaInicial, enviar]);

  // rola até a última mensagem. As chaves {} importam: em navegadores novos scrollIntoView devolve
  // uma Promise, e um useEffect só pode devolver uma função (ou nada)
  useEffect(() => {
    fimDaConversa.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [conversa, esperando]);

  const fecharModal = useCallback(() => setModalPara(null), []);

  function aoEnviar(e: FormEvent) {
    e.preventDefault();
    enviar(texto);
  }

  return (
    <section className="wrap chat">
      <div className="chat-topo">
        <h1>Chat</h1>
        <label>
          Data de referência
          <input type="date" value={dataRef} onChange={(e) => setDataRef(e.target.value || hoje())} />
        </label>
        {conversa.length > 0 && (
          <button className="btn btn-sec" type="button" onClick={() => setConversa([])}>Nova conversa</button>
        )}
      </div>

      <div className="mensagens" aria-live="polite">
        {conversa.length === 0 && (
          <div className="vazio">
            <h2>Pergunte sobre as regras do fundo</h2>
            <p>Resgate, taxas ou cadastro. Toda resposta mostra o documento e o item de onde veio. Mude a data de referência para ver a regra que valia em outra época.</p>
            <div className="sugestoes">
              {SUGESTOES.map((s) => <button key={s} type="button" onClick={() => enviar(s)}>{s}</button>)}
            </div>
          </div>
        )}

        {conversa.map((t) => (
          <div key={t.id} style={{ display: 'contents' }}>
            <p className="msg-voce">{t.pergunta}</p>
            {t.resposta && (
              <div className="msg-assistente">
                <CartaoResposta resposta={t.resposta} onFalarComHumano={() => setModalPara(t.pergunta)} />
              </div>
            )}
            {t.erro && (
              <div className="msg-assistente">
                <div className="cartao resposta erro" role="alert">
                  <span className="rotulo">Sem resposta</span>
                  <p>{t.erro}</p>
                  <button className="btn btn-sec" type="button" onClick={() => enviar(t.pergunta)}>Tentar de novo</button>
                </div>
              </div>
            )}
          </div>
        ))}

        {esperando && <p className="pensando"><i /><i /><i /> Procurando nos documentos…</p>}
        <div ref={fimDaConversa} />
      </div>

      <form className="campo-pergunta" onSubmit={aoEnviar}>
        <label htmlFor="pergunta" style={{ position: 'absolute', left: -9999 }}>Sua pergunta</label>
        <input id="pergunta" value={texto} onChange={(e) => setTexto(e.target.value)}
          placeholder="Posso pedir resgate com 20 dias?" autoComplete="off" />
        <button className="btn" type="submit" disabled={esperando}>Perguntar</button>
      </form>

      {modalPara && <ModalHumano pergunta={modalPara} onFechar={fecharModal} />}
    </section>
  );
}
