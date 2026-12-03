import type { Resposta } from '../api/assistente.ts';
import { link } from '../rota.ts';

type Props = { resposta: Resposta; onFalarComHumano: () => void };

// O cartão segue o formato do enunciado: (1) conclusão, (2) fonte, (3) ressalva, (4) encaminhamento humano
export function CartaoResposta({ resposta, onFalarComHumano }: Props) {
  const { conclusao, fonte, ressalva, encaminhar } = resposta;

  // Sem base nos documentos: cartão de abstenção, com outra cor
  if (encaminhar) {
    return (
      <div className="cartao resposta abster">
        <span className="rotulo">Sem base nos documentos</span>
        <p className="conclusao">{conclusao}</p>
        <button className="btn" type="button" onClick={onFalarComHumano}>
          Falar com um atendente
        </button>
      </div>
    );
  }

  return (
    <div className="cartao resposta">
      <p className="conclusao">{conclusao}</p>
      {fonte && (
        <>
          <a className="chip-fonte" href={link(`/documentos/${fonte.documentoId}`, { item: fonte.item })}>
            § {fonte.documento} {fonte.versao}, item {fonte.item}
          </a>
          <blockquote>“{fonte.trecho}”</blockquote>
        </>
      )}
      {ressalva && <p className="ressalva">{ressalva}</p>}
    </div>
  );
}
