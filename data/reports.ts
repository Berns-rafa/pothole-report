export type ReportStatus = 'Aberto' | 'Em execução' | 'Resolvido';

export type Report = {
  id: string;
  endereco: string;
  bairro: string;
  status: ReportStatus;
  severidade: 'Leve' | 'Moderado' | 'Grave';
  latitude: number;
  longitude: number;
  diasAberto: number;
  apoios: number;
};

export const reports: Report[] = [
  { id: 'A1B2', endereco: 'Av. Getúlio Vargas, 850', bairro: 'Centro Norte', status: 'Em execução', severidade: 'Moderado', latitude: -15.5967, longitude: -56.0965, diasAberto: 9, apoios: 34 },
  { id: 'C3D4', endereco: 'Av. Isaac Póvoas, 1270', bairro: 'Centro', status: 'Aberto', severidade: 'Grave', latitude: -15.6004, longitude: -56.1018, diasAberto: 32, apoios: 51 },
  { id: 'E5F6', endereco: 'Av. Beira Rio, 900', bairro: 'Porto', status: 'Resolvido', severidade: 'Leve', latitude: -15.6115, longitude: -56.1074, diasAberto: 3, apoios: 12 },
];
