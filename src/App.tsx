import { useRota } from './rota.ts';
import { useTema } from './preferencias.ts';
import { Menu } from './componentes/Menu.tsx';
import { Rodape } from './componentes/Rodape.tsx';
import { Home } from './paginas/Home.tsx';
import { Chat } from './paginas/Chat.tsx';
import { Documentos, DocumentoAberto } from './paginas/Documentos.tsx';
import { Testes } from './paginas/Testes.tsx';
import { ComoFunciona } from './paginas/ComoFunciona.tsx';
import { Seguranca } from './paginas/Seguranca.tsx';

export default function App() {
  const { caminho, params } = useRota();
  const { tema, alternarTema } = useTema();

  let pagina;
  if (caminho === '/') {
    pagina = <Home />;
  } else if (caminho === '/chat') {
    // key nova reinicia o chat quando chega outra pergunta pela URL
    pagina = <Chat key={params.get('q') ?? ''} perguntaInicial={params.get('q') ?? undefined} />;
  } else if (caminho === '/documentos') {
    pagina = <Documentos />;
  } else if (caminho.startsWith('/documentos/')) {
    pagina = <DocumentoAberto id={caminho.split('/')[2]} itemCitado={params.get('item') ?? undefined} />;
  } else if (caminho === '/testes') {
    pagina = <Testes />;
  } else if (caminho === '/sobre') {
    pagina = <ComoFunciona />;
  } else if (caminho === '/seguranca') {
    pagina = <Seguranca />;
  } else {
    pagina = (
      <section className="wrap pagina">
        <h1>Página não encontrada</h1>
        <p style={{ margin: '12px 0 20px', color: 'var(--suave)' }}>Esse endereço não existe neste site.</p>
        <a className="btn" href="#/">Voltar ao início</a>
      </section>
    );
  }

  return (
    <>
      <Menu caminho={caminho} tema={tema} alternarTema={alternarTema} />
      <main>{pagina}</main>
      <Rodape />
    </>
  );
}
