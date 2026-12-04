import { useEffect, useState } from 'react';

export type Tema = 'light' | 'dark';

// localStorage pode falhar em aba anônima ou com o armazenamento bloqueado
function lerSalvo(chave: string): string | null {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
}
function salvar(chave: string, valor: string) {
  try {
    localStorage.setItem(chave, valor);
  } catch {
    /* sem armazenamento */
  }
}

export function useTema() {
  const [tema, setTema] = useState<Tema>(() => {
    const s = lerSalvo('hacklab-tema');
    if (s === 'light' || s === 'dark') return s;
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  useEffect(() => {
    document.documentElement.dataset.theme = tema;
    salvar('hacklab-tema', tema);
  }, [tema]);
  return { tema, alternarTema: () => setTema((t) => (t === 'dark' ? 'light' : 'dark')) };
}
