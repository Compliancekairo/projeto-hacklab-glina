// Rotas por hash (#/chat), para funcionar em hospedagem estática.
import { useEffect, useState } from 'react';

export type Rota = { caminho: string; params: URLSearchParams };

function ler(): Rota {
  const [caminho, busca = ''] = location.hash.replace(/^#/, '').split('?');
  return { caminho: caminho || '/', params: new URLSearchParams(busca) };
}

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

// link('/chat', { q: 'Oi' }) === '#/chat?q=Oi'
export function link(caminho: string, params?: Record<string, string>): string {
  return '#' + caminho + (params ? '?' + new URLSearchParams(params).toString() : '');
}
