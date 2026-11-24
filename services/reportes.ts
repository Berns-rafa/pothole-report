import { bancoDeDados, exigirFirebaseConfigurado } from '@/firebase-config';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import type { SeveridadeReporte, TipoReporte } from '@/types/ocorrencia';

export type DadosDoReporte = {
  idNotificante: string;
  titulo: string;
  descricao: string;
  tipo: TipoReporte;
  severidade: SeveridadeReporte;
  endereco: string;
  bairro: string;
  latitude: number;
  longitude: number;
};

/**
 * Grava um reporte na coleção "ocorrencias" e devolve o ID criado pelo Firestore.
 * O UID vem do Firebase Authentication; a regra do banco confere esse valor.
 */
export async function criarReporte(dados: DadosDoReporte): Promise<string> {
  exigirFirebaseConfigurado();

  // addDoc cria um documento com ID automático na coleção de reportes.
  const documento = await addDoc(collection(bancoDeDados, 'ocorrencias'), {
    idNotificante: dados.idNotificante,
    titulo: dados.titulo.trim(),
    descricao: dados.descricao.trim() || null,
    tipo: dados.tipo,
    severidade: dados.severidade,
    endereco: dados.endereco.trim(),
    bairro: dados.bairro.trim(),
    status: 'aberto',
    latitude: dados.latitude,
    longitude: dados.longitude,
    // serverTimestamp usa o horário do servidor Firebase, evitando depender do relógio do celular.
    criadoEm: serverTimestamp(),
  });

  return documento.id;
}
