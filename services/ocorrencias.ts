import { bancoDeDados, exigirFirebaseConfigurado } from '@/firebase-config';
import type { Ocorrencia, SeveridadeReporte, StatusReporte, TipoReporte } from '@/types/ocorrencia';
import { collection, getDocs, limit, orderBy, query, Timestamp, where } from 'firebase/firestore';

function converterStatus(status: unknown): StatusReporte {
  const valor = String(status ?? '').toLowerCase();
  if (valor === 'em execução' || valor === 'em_execucao' || valor === 'em execucao') return 'Em execução';
  if (valor === 'resolvido' || valor === 'resolvida') return 'Resolvido';
  return 'Aberto';
}

function converterData(valor: unknown): Date | null {
  if (valor instanceof Timestamp) return valor.toDate();
  if (valor instanceof Date) return valor;
  return null;
}

function diasDesde(data: Date | null): number {
  if (!data) return 0;
  return Math.max(0, Math.floor((Date.now() - data.getTime()) / 86_400_000));
}

/** Busca os últimos 50 reportes do Firestore, do mais novo para o mais antigo. */
export async function buscarOcorrencias(idNotificante?: string | null): Promise<Ocorrencia[]> {
  exigirFirebaseConfigurado();

  const colecao = collection(bancoDeDados, 'ocorrencias');
  // Para "Meus reportes", o where limita a consulta ao UID; sem filtro, buscamos todos.
  const consulta = idNotificante !== undefined && idNotificante !== null
    ? query(colecao, where('idNotificante', '==', idNotificante), orderBy('criadoEm', 'desc'), limit(50))
    : query(colecao, orderBy('criadoEm', 'desc'), limit(50));
  const resultado = await getDocs(consulta);

  // Cada documento do Firestore é convertido para o formato que o mapa e a lista usam.
  return resultado.docs.map((documento) => {
    const dados = documento.data();
    const criadoEm = converterData(dados.criadoEm);
    const severidade = ['Leve', 'Moderado', 'Grave'].includes(dados.severidade)
      ? (dados.severidade as SeveridadeReporte)
      : 'Moderado';
    const tipo = ['Buraco', 'Calçada', 'Iluminação', 'Outro'].includes(dados.tipo)
      ? (dados.tipo as TipoReporte)
      : 'Buraco';

    return {
      id: documento.id,
      idNotificante: String(dados.idNotificante ?? ''),
      titulo: String(dados.titulo ?? 'Reporte sem título'),
      descricao: dados.descricao ? String(dados.descricao) : undefined,
      tipo,
      status: converterStatus(dados.status),
      severidade,
      endereco: String(dados.endereco ?? 'Endereço não informado'),
      bairro: String(dados.bairro ?? ''),
      latitude: Number(dados.latitude ?? 0),
      longitude: Number(dados.longitude ?? 0),
      criadoEm,
      diasAberto: diasDesde(criadoEm),
      apoios: Number(dados.apoios ?? 0),
    };
  });
}
