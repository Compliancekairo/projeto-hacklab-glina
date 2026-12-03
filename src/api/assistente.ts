// Conversa com o back-end (a IA). O front só envia a pergunta e mostra a resposta.
// O endereço da API vem da variável VITE_API_URL (arquivo .env.local ou configuração da Vercel).

// Formato da resposta combinado com o back-end
export type Fonte = {
  documentoId: string; // ex.: 'reg2' (usado no link para a página do documento)
  documento: string; // ex.: 'Regulamento'
  versao: string; // ex.: 'v2'
  item: string; // ex.: '7.2'
  trecho: string; // o texto exato do item citado
};

export type Resposta = {
  conclusao: string; // a resposta em português simples
  fonte: Fonte | null; // null quando não há documento que responda
  ressalva?: string; // aviso extra, ex.: "a versão antiga dizia outra coisa"
  encaminhar: boolean; // true = sem base: oferecer falar com um humano
};

const API_URL = import.meta.env.VITE_API_URL as string | undefined;

// Envia a pergunta para POST {VITE_API_URL}/perguntar e devolve a resposta.
// Lança um erro (que o chat mostra para a pessoa) se a API não estiver configurada ou falhar.
export async function perguntar(pergunta: string, dataReferencia: string): Promise<Resposta> {
  if (!API_URL) {
    throw new Error('O assistente ainda não está ligado. Configure VITE_API_URL com o endereço da API.');
  }
  let r: Response;
  try {
    r = await fetch(`${API_URL.replace(/\/$/, '')}/perguntar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pergunta, dataReferencia }),
    });
  } catch {
    // sem internet, API desligada ou bloqueada pelo navegador (CORS)
    throw new Error('Não consegui falar com o assistente. Verifique se a API está no ar e tente de novo.');
  }
  if (!r.ok) throw new Error(`O assistente respondeu com erro (${r.status}). Tente de novo.`);
  return (await r.json()) as Resposta;
}

// Data de hoje no formato AAAA-MM-DD (no fuso do navegador)
export const hoje = () => new Date().toLocaleDateString('sv-SE');
