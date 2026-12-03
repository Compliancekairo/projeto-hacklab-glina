import type { Status } from '../dados/documentos.ts';

const NOMES: Record<Status, string> = { vigente: 'Vigente', revogado: 'Revogado', futuro: 'Futuro · ainda não vale' };

export function SeloStatus({ status }: { status: Status }) {
  return <span className={`selo selo-${status}`}>{NOMES[status]}</span>;
}

// "01/01/2026 a 31/12/2025" etc., no formato brasileiro
export const dataBR = (iso: string) => iso.split('-').reverse().join('/');
export const vigencia = (inicio: string, fim?: string) =>
  fim ? `${dataBR(inicio)} a ${dataBR(fim)}` : `desde ${dataBR(inicio)}`;
