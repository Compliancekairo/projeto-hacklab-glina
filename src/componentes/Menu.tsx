import type { Tema } from '../preferencias.ts';

const LINKS = [
  { caminho: '/', nome: 'Início' },
  { caminho: '/chat', nome: 'Chat' },
  { caminho: '/documentos', nome: 'Documentos' },
  { caminho: '/testes', nome: 'Testes' },
  { caminho: '/sobre', nome: 'Como funciona' },
  { caminho: '/seguranca', nome: 'Segurança' },
];

type Props = { caminho: string; tema: Tema; alternarTema: () => void };

export function Menu({ caminho, tema, alternarTema }: Props) {
  // um link fica "ativo" na própria página e nas páginas filhas (ex.: /documentos/reg2)
  const ativo = (c: string) => (c === '/' ? caminho === '/' : caminho.startsWith(c));

  return (
    <header className="menu">
      <div className="wrap">
        <a className="logo" href="#/">
          <b aria-hidden="true">§</b>Projeto HackLab Glina
        </a>
        <nav aria-label="Páginas">
          {LINKS.map((l) => (
            <a key={l.caminho} href={'#' + l.caminho} aria-current={ativo(l.caminho) ? 'page' : undefined}>
              {l.nome}
            </a>
          ))}
        </nav>
        <button className="btn-tema" type="button" onClick={alternarTema}
          aria-label={tema === 'dark' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'}>
          <span aria-hidden="true">{tema === 'dark' ? '☀' : '☾'}</span>
          {tema === 'dark' ? 'Claro' : 'Escuro'}
        </button>
      </div>
    </header>
  );
}
