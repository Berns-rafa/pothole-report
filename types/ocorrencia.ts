export type StatusReporte = 'Aberto' | 'Em execução' | 'Resolvido';
export type SeveridadeReporte = 'Leve' | 'Moderado' | 'Grave';
export type TipoReporte = 'Buraco' | 'Calçada' | 'Iluminação' | 'Outro';

/** Formato usado pelas telas depois de converter o documento do Firestore. */
export type Ocorrencia = {
  id: string;
  idNotificante: string;
  titulo: string;
  descricao?: string;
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
