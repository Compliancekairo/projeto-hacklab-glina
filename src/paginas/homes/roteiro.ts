// Exemplos fixos da demonstração automática das Homes D e M.
// São textos de vitrine (como uma propaganda): não passam pela IA. As respostas de verdade ficam no chat.

export type Cena = { pergunta: string; documentoId: string | null; conclusao: string; citacao: string };

export const ROTEIRO: Cena[] = [
  {
    pergunta: 'Posso pedir resgate com 20 dias?',
    documentoId: 'reg2',
    conclusao: 'Ainda não. O resgate pode ser pedido a partir de 30 dias.',
    citacao: '§ Regulamento v2, item 7.2',
  },
  {
    pergunta: 'A taxa é em reais ou dólares?',
    documentoId: 'taxas',
    conclusao: 'Em dólares: US$ 10 por operação.',
    citacao: '§ Tabela de taxas v1, item 2.1',
  },
  {
    pergunta: 'Que documento falta no meu cadastro?',
    documentoId: 'kyc',
    conclusao: 'Se você já enviou a ficha e a declaração de origem, falta o comprovante de endereço.',
    citacao: '§ Política KYC v1, item 3.1',
  },
  {
    pergunta: 'Quanto vou pagar de IR?',
    documentoId: null,
    conclusao: 'Os documentos não falam disso. Vou chamar um atendente.',
    citacao: 'Sem fonte · encaminhado a um atendente',
  },
];

// Respeita quem pediu ao sistema para reduzir animações
export const semMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
