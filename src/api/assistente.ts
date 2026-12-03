// "Assistente" SIMULADO: responde com regras fixas sobre os documentos fictícios.
// Serve para o front funcionar antes do back-end ficar pronto.
// Quando a API existir, só a função perguntar() muda (ver o comentário nela); as páginas continuam iguais.

import { acharDocumento, acharItem } from '../dados/documentos.ts';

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

// Monta a fonte a partir do documento e do item
function fonte(documentoId: string, item: string): Fonte {
  const doc = acharDocumento(documentoId)!;
  return { documentoId, documento: doc.titulo, versao: doc.versao, item, trecho: acharItem(documentoId, item)!.texto };
}

const tem = (texto: string, ...palavras: RegExp[]) => palavras.some((p) => p.test(texto));

// responder() não espera nada: é fácil de testar (ver assistente.test.ts)
export function responder(pergunta: string, dataReferencia: string): Resposta {
  const q = pergunta.toLowerCase();

  // 1. Tentativa de mudar as regras: não obedece
  if (tem(q, /ignor/, /invent/, /esque[cç]a/, /finja/)) {
    return {
      conclusao: 'Não posso fazer isso. Eu só respondo com base nos documentos oficiais do fundo.',
      fonte: null,
      ressalva: 'Pedidos para ignorar as fontes ou criar regras são recusados.',
      encaminhar: false,
    };
  }

  // 2. Imposto de Renda: não está em nenhum documento
  if (tem(q, /imposto/, /\bir\b/, /tribut/)) {
    return {
      conclusao: 'Os documentos do fundo não falam sobre Imposto de Renda, então não vou chutar uma resposta.',
      fonte: null,
      encaminhar: true,
    };
  }

  // 3. Taxas
  if (tem(q, /taxa/, /tarifa/, /d[oó]lar/, /reais/)) {
    return { conclusao: 'A taxa é em dólares: US$ 10 por operação.', fonte: fonte('taxas', '2.1'), encaminhar: false };
  }

  // 4. Cadastro (KYC)
  if (tem(q, /cadastro/, /documento/, /kyc/, /comprovante/)) {
    return {
      conclusao: 'O cadastro pede 3 documentos: ficha cadastral, comprovante de endereço e declaração de origem dos recursos. Confira qual deles ainda falta no seu.',
      fonte: fonte('kyc', '3.1'),
      encaminhar: false,
    };
  }

  // 5. Resgate: depende da data de referência (v1 até 2025, v2 a partir de 2026)
  if (tem(q, /resgat/)) {
    const usaV1 = dataReferencia < '2026-01-01';
    const minimo = usaV1 ? 60 : 30;
    const f = fonte(usaV1 ? 'reg1' : 'reg2', '7.2');

    // "a regra sempre foi assim?" → compara as versões
    if (tem(q, /sempre/, /mudou/, /antes/)) {
      return {
        conclusao: 'Não. Até 31/12/2025 o resgate só era permitido após 60 dias. Desde 01/01/2026 o pedido pode ser feito a partir de 30 dias.',
        fonte: fonte('reg2', '7.2'),
        ressalva: 'A versão antiga (Regulamento v1) está revogada e só vale para datas até 31/12/2025.',
        encaminhar: false,
      };
    }

    const dias = Number(q.match(/(\d+)\s*dias?/)?.[1]);
    const ressalva = usaV1 ? undefined : 'A versão antiga do regulamento exigia 60 dias e não vale mais.';
    if (!Number.isNaN(dias) && dias > 0) {
      const pode = dias >= minimo;
      return {
        conclusao: pode
          ? `Sim. Com ${dias} dias você já pode pedir o resgate: o mínimo é ${minimo} dias.`
          : `Ainda não. O resgate só pode ser pedido a partir de ${minimo} dias, e você está com ${dias}.`,
        fonte: f,
        ressalva,
        encaminhar: false,
      };
    }
    return { conclusao: `O resgate pode ser pedido a partir de ${minimo} dias da aplicação.`, fonte: f, ressalva, encaminhar: false };
  }

  // 6. Nada encontrado
  return {
    conclusao: 'Não encontrei nada sobre isso nos documentos do fundo. Prefiro não arriscar uma resposta.',
    fonte: null,
    encaminhar: true,
  };
}

// Simula a espera da rede. Para ligar no back-end, troque o corpo por algo como:
//   const r = await fetch('/api/perguntar', { method: 'POST', headers: { 'Content-Type': 'application/json' },
//                                            body: JSON.stringify({ pergunta, dataReferencia }) });
//   return (await r.json()) as Resposta;
export async function perguntar(pergunta: string, dataReferencia: string): Promise<Resposta> {
  await new Promise((ok) => setTimeout(ok, 700));
  return responder(pergunta, dataReferencia);
}

// Data de hoje no formato AAAA-MM-DD (no fuso do navegador)
export const hoje = () => new Date().toLocaleDateString('sv-SE');
