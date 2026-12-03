// Base documental FICTÍCIA do Fundo Horizonte.
// São as únicas fontes que o assistente pode usar. Cada documento tem versão, vigência e itens numerados,
// como o enunciado do desafio pede.

export type Status = 'vigente' | 'revogado' | 'futuro';

export type Item = { numero: string; texto: string };

export type Documento = {
  id: string;
  titulo: string;
  versao: string;
  inicio: string; // data em que começa a valer (AAAA-MM-DD)
  fim?: string; // último dia em que valeu; vazio = ainda vale
  status: Status;
  itens: Item[];
};

export const DOCUMENTOS: Documento[] = [
  {
    id: 'reg1',
    titulo: 'Regulamento',
    versao: 'v1',
    inicio: '2024-01-01',
    fim: '2025-12-31',
    status: 'revogado',
    itens: [
      { numero: '7.1', texto: 'O cotista solicita o resgate pelo canal oficial do fundo.' },
      { numero: '7.2', texto: 'O resgate é permitido após 60 (sessenta) dias contados da data da aplicação.' },
      { numero: '7.3', texto: 'O valor do resgate é pago em até 5 (cinco) dias úteis.' },
    ],
  },
  {
    id: 'reg2',
    titulo: 'Regulamento',
    versao: 'v2',
    inicio: '2026-01-01',
    status: 'vigente',
    itens: [
      { numero: '7.1', texto: 'O cotista solicita o resgate pelo canal oficial do fundo.' },
      { numero: '7.2', texto: 'A solicitação de resgate pode ser feita a partir de 30 (trinta) dias contados da data da aplicação.' },
      { numero: '7.3', texto: 'O valor do resgate é pago em até 5 (cinco) dias úteis.' },
      { numero: '7.4', texto: 'As taxas incidentes seguem a Tabela de Taxas vigente.' },
    ],
  },
  {
    id: 'reg3',
    titulo: 'Regulamento',
    versao: 'v3',
    inicio: '2027-07-01',
    status: 'futuro',
    itens: [
      { numero: '7.2', texto: 'A solicitação de resgate pode ser feita a partir de 15 (quinze) dias contados da data da aplicação.' },
    ],
  },
  {
    id: 'faq',
    titulo: 'FAQ aprovado',
    versao: 'v1',
    inicio: '2026-01-01',
    status: 'vigente',
    itens: [
      { numero: '1', texto: 'Quando posso pedir o resgate? A partir de 30 dias da aplicação, conforme o Regulamento v2, item 7.2.' },
      { numero: '2', texto: 'A tarifa é cobrada em qual moeda? Em dólares, conforme a Tabela de Taxas, item 2.1.' },
    ],
  },
  {
    id: 'taxas',
    titulo: 'Tabela de taxas',
    versao: 'v1',
    inicio: '2026-01-01',
    status: 'vigente',
    itens: [
      { numero: '2.1', texto: 'Tarifa de US$ 10 (dez dólares) por operação.' },
      { numero: '2.2', texto: 'Não há taxa de manutenção da conta.' },
    ],
  },
  {
    id: 'kyc',
    titulo: 'Política KYC',
    versao: 'v1',
    inicio: '2026-01-01',
    status: 'vigente',
    itens: [
      { numero: '3.1', texto: 'São documentos obrigatórios: ficha cadastral, comprovante de endereço e declaração de origem dos recursos.' },
      { numero: '3.2', texto: 'Cadastros incompletos impedem novas aplicações.' },
    ],
  },
];

export const acharDocumento = (id: string) => DOCUMENTOS.find((d) => d.id === id);

export const acharItem = (docId: string, numero: string) =>
  acharDocumento(docId)?.itens.find((i) => i.numero === numero);
