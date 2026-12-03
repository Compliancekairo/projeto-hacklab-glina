// Navegação simples pelo "#" do endereço (ex.: #/chat?q=...).
// Funciona em qualquer hospedagem estática (GitHub Pages) sem biblioteca de rotas.
import { useEffect, useState } from 'react';

export type Rota = { caminho: string; params: URLSearchParams };

function ler(): Rota {
  const [caminho, busca = ''] = location.hash.replace(/^#/, '').split('?');
  return { caminho: caminho || '/', params: new URLSearchParams(busca) };
}

// Hook: devolve a rota atual e atualiza a página quando o endereço muda
export function useRota(): Rota {
  const [rota, setRota] = useState(ler);
  useEffect(() => {
    const mudou = () => {
      setRota(ler());
      window.scrollTo(0, 0);
    };
    addEventListener('hashchange', mudou);
    return () => removeEventListener('hashchange', mudou);
  }, []);
  return rota;
}

// Monta um link: link('/chat', { q: 'Oi' }) → '#/chat?q=Oi'
export function link(caminho: string, params?: Record<string, string>): string {
  return '#' + caminho + (params ? '?' + new URLSearchParams(params).toString() : '');
}
