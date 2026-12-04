export type StatusReporte = 'Aberto' | 'Em execução' | 'Resolvido';
export type SeveridadeReporte = 'Pequeno' | 'Médio' | 'Grande';
export type TipoReporte = 'Buraco';

export type Ocorrencia = {
  id: string;
  idNotificante: string;
  titulo: string;
  descricao?: string;
  imagemUrl?: string;
  tipo: TipoReporte;
  status: StatusReporte;
  severidade: SeveridadeReporte;
  endereco: string;
  bairro: string;
  latitude: number;
  longitude: number;
  criadoEm: Date | null;
  diasAberto: number;
  apoios: number;
};
