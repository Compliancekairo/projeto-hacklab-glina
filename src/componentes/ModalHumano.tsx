import { useEffect, useRef, useState, type FormEvent } from 'react';

type Props = { pergunta: string; onFechar: () => void };

// Janela "Falar com um atendente". Ainda não envia para lugar nenhum: só mostra um protocolo de exemplo.
export function ModalHumano({ pergunta, onFechar }: Props) {
  const [protocolo, setProtocolo] = useState<string | null>(null);
  const campo = useRef<HTMLInputElement>(null);

  // foca o campo ao abrir e fecha com a tecla Esc
  useEffect(() => {
    campo.current?.focus();
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && onFechar();
    addEventListener('keydown', tecla);
    return () => removeEventListener('keydown', tecla);
  }, [onFechar]);

  function enviar(e: FormEvent) {
    e.preventDefault();
    setProtocolo(String(1000 + Math.floor(Math.random() * 9000)));
  }

  return (
    <div className="modal-fundo" onClick={onFechar}>
      <div className="cartao modal" role="dialog" aria-modal="true" aria-labelledby="modal-titulo" onClick={(e) => e.stopPropagation()}>
        <h2 id="modal-titulo">Falar com um atendente</h2>
        {protocolo ? (
          <>
            <p>Pedido registrado com o protocolo <b>#{protocolo}</b>. Um atendente vai responder.</p>
            <div className="acoes"><button className="btn" type="button" onClick={onFechar}>Voltar ao chat</button></div>
          </>
        ) : (
          <form onSubmit={enviar} style={{ display: 'grid', gap: 14 }}>
            <div><span className="rotulo">Sua pergunta</span><p className="valor">{pergunta}</p></div>
            <div><span className="rotulo">Motivo</span><p className="valor">Os documentos oficiais não trazem essa informação.</p></div>
            <label>
              <span className="rotulo">E-mail para resposta (opcional)</span>
              <input ref={campo} type="email" placeholder="voce@email.com" autoComplete="email" />
            </label>
            <div className="acoes">
              <button className="btn btn-sec" type="button" onClick={onFechar}>Cancelar</button>
              <button className="btn" type="submit">Enviar</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
