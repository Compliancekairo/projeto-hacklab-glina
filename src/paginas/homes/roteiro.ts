// Perguntas da demonstração automática das Homes D e M.
// As respostas vêm do mesmo assistente do chat, então Home e chat dizem sempre a mesma coisa.
import { hoje, responder } from '../../api/assistente.ts';

export type Cena = { pergunta: string; documentoId: string | null; conclusao: string; citacao: string };

const PERGUNTAS = [
  'Posso pedir resgate com 20 dias?',
  'A taxa é em reais ou dólares?',
  'Que documento falta no meu cadastro?',
  'Quanto vou pagar de IR?',
];

export const ROTEIRO: Cena[] = PERGUNTAS.map((pergunta) => {
  const r = responder(pergunta, hoje());
  return {
    pergunta,
    documentoId: r.fonte?.documentoId ?? null,
    conclusao: r.conclusao,
    citacao: r.fonte ? `§ ${r.fonte.documento} ${r.fonte.versao}, item ${r.fonte.item}` : 'Sem fonte · encaminhado a um atendente',
  };
});

// Respeita quem pediu ao sistema para reduzir animações
export const semMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
