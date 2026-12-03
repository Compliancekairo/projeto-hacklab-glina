// Preferências guardadas no navegador: tema (claro/escuro) e qual versão da Home mostrar.
import { useEffect, useState } from 'react';

export type Tema = 'light' | 'dark';

export const VARIANTES = ['A', 'D', 'M'] as const;
export type Variante = (typeof VARIANTES)[number];
export const VARIANTE_PADRAO: Variante = 'D';

// localStorage pode falhar (aba anônima, bloqueio): por isso o try/catch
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
    /* sem armazenamento: a escolha só vale até fechar a aba */
  }
}

export function useTema() {
  const [tema, setTema] = useState<Tema>(() => {
    const s = lerSalvo('hacklab-tema');
    if (s === 'light' || s === 'dark') return s;
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  // o CSS troca as cores olhando o atributo data-theme do <html>
  useEffect(() => {
    document.documentElement.dataset.theme = tema;
    salvar('hacklab-tema', tema);
  }, [tema]);
  return { tema, alternarTema: () => setTema((t) => (t === 'dark' ? 'light' : 'dark')) };
}

export function useVariante() {
  const [variante, setVariante] = useState<Variante>(() => {
    const s = lerSalvo('hacklab-home');
    return (VARIANTES as readonly string[]).includes(s ?? '') ? (s as Variante) : VARIANTE_PADRAO;
  });
  useEffect(() => salvar('hacklab-home', variante), [variante]);
  return { variante, setVariante };
}
