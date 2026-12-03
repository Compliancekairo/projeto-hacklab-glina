import { VARIANTES, type Variante } from '../preferencias.ts';

type Props = { variante: Variante; setVariante: (v: Variante) => void };

export function Rodape({ variante, setVariante }: Props) {
  return (
    <footer className="rodape">
      <div className="wrap">
        <span>Projeto HackLab Glina 2026. Fundo e documentos fictícios.</span>
        {/* seletor para comparar as Homes; remover antes da entrega */}
        <span className="troca-home" role="group" aria-label="Versão da página inicial">
          Versão da Home:
          {VARIANTES.map((v) => (
            <button key={v} type="button" aria-pressed={v === variante} onClick={() => setVariante(v)}>
              {v}
            </button>
          ))}
        </span>
      </div>
    </footer>
  );
}
