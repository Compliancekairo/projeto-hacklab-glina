import { useEffect } from 'react';
import { DOCUMENTOS, acharDocumento } from '../dados/documentos.ts';
import { SeloStatus, vigencia } from '../componentes/SeloStatus.tsx';

// Lista das fontes oficiais
export function Documentos() {
  return (
    <section className="wrap pagina">
      <div className="pagina-cab">
        <div>
          <h1>Documentos</h1>
          <p>O assistente só usa estas fontes. Cada resposta do chat aponta para um item daqui.</p>
        </div>
      </div>
      <div className="grade-docs">
        {DOCUMENTOS.map((d) => (
          <a key={d.id} className={`cartao cartao-doc ${d.status}`} href={`#/documentos/${d.id}`}>
            <h2>{d.titulo} {d.versao}</h2>
            <p className="meta">{vigencia(d.inicio, d.fim)} · {d.itens.length} itens</p>
            <div className="selos"><SeloStatus status={d.status} /><span className="selo selo-ficticio">Fictício</span></div>
          </a>
        ))}
      </div>
    </section>
  );
}

// Um documento aberto, com o item citado em destaque (ex.: #/documentos/reg2?item=7.2)
export function DocumentoAberto({ id, itemCitado }: { id: string; itemCitado?: string }) {
  const doc = acharDocumento(id);

  // rola até o item citado
  useEffect(() => {
    if (itemCitado) document.getElementById('item-' + itemCitado)?.scrollIntoView({ block: 'center' });
  }, [itemCitado]);

  if (!doc) {
    return (
      <section className="wrap pagina">
        <p>Não encontramos esse documento.</p>
        <a className="voltar" href="#/documentos">← Voltar para documentos</a>
      </section>
    );
  }

  const vigente = DOCUMENTOS.find((d) => d.titulo === doc.titulo && d.status === 'vigente');

  return (
    <section className="wrap pagina doc-aberto">
      <a className="voltar" href="#/documentos">← Voltar para documentos</a>

      {doc.status === 'revogado' && (
        <p className="aviso">Versão antiga. Não vale mais desde {vigencia(doc.inicio, doc.fim).split(' a ')[1]}.
          {vigente && <> A versão que vale hoje é a <a href={`#/documentos/${vigente.id}`}>{vigente.versao}</a>.</>}</p>
      )}
      {doc.status === 'futuro' && (
        <p className="aviso">Versão futura: só começa a valer {vigencia(doc.inicio)}. Ela não entra nas respostas antes disso.</p>
      )}

      <div className="doc-cab">
        <h1>{doc.titulo} {doc.versao}</h1>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <SeloStatus status={doc.status} />
          <span className="selo selo-ficticio">Fictício</span>
          <span style={{ fontSize: 14, color: 'var(--suave)' }}>{vigencia(doc.inicio, doc.fim)}</span>
        </div>
      </div>

      <div className="doc-itens">
        {doc.itens.map((i) => (
          <p key={i.numero} id={'item-' + i.numero} className={`doc-item ${i.numero === itemCitado ? 'citado' : ''}`}>
            <b>{i.numero}</b>
            <span>{i.texto}{i.numero === itemCitado && <strong> · citado no chat</strong>}</span>
          </p>
        ))}
      </div>
    </section>
  );
}
