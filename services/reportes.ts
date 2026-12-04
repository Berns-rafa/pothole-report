import { bancoDeDados, exigirFirebaseConfigurado, obterArmazenamentoFirebase } from '@/firebase-config';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes, type StorageReference } from 'firebase/storage';
import type { SeveridadeReporte, TipoReporte } from '@/types/ocorrencia';

const TAMANHO_MAXIMO_FOTO = 5 * 1024 * 1024;
const TIPOS_DE_FOTO_ACEITOS = /^image\/(jpeg|png|webp|heic|heif)$/;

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
  imagemUri?: string;
  imagemMimeType?: string | null;
};

/** Grava a foto no Firebase Storage e o reporte com a URL no Cloud Firestore. */
export async function criarReporte(dados: DadosDoReporte): Promise<string> {
  exigirFirebaseConfigurado();

  let imagemRef: StorageReference | null = null;
  try {
    let imagemUrl: string | null = null;
    if (dados.imagemUri) {
      const resposta = await fetch(dados.imagemUri);
      if (!resposta.ok) throw new Error('Não foi possível ler a imagem selecionada.');

      const bytes = new Uint8Array(await resposta.arrayBuffer());
      if (bytes.byteLength > TAMANHO_MAXIMO_FOTO) {
        throw new Error('A imagem deve ter no máximo 5 MB.');
      }

      const contentType = (dados.imagemMimeType || 'image/jpeg').split(';')[0].toLowerCase();
      if (!TIPOS_DE_FOTO_ACEITOS.test(contentType)) {
        throw new Error('Formato de imagem não aceito. Use JPG, PNG, WebP ou HEIC.');
      }

      const extensao = contentType.split('/')[1].replace('jpeg', 'jpg');
      const nomeArquivo = `${Date.now()}-${Math.random().toString(36).slice(2)}.${extensao}`;
      imagemRef = ref(obterArmazenamentoFirebase(), `ocorrencias/${dados.idNotificante}/${nomeArquivo}`);
      await uploadBytes(imagemRef, bytes, { contentType });
      imagemUrl = await getDownloadURL(imagemRef);
    }

    const documento = await addDoc(collection(bancoDeDados, 'ocorrencias'), {
      idNotificante: dados.idNotificante,
      titulo: dados.titulo.trim(),
      descricao: dados.descricao.trim() || null,
      tipo: dados.tipo,
      severidade: dados.severidade,
      endereco: dados.endereco.trim(),
      bairro: dados.bairro.trim(),
      imagemUrl,
      status: 'aberto',
      latitude: dados.latitude,
      longitude: dados.longitude,
      criadoEm: serverTimestamp(),
    });

    return documento.id;
  } catch (erro) {
    // Evita deixar a foto no Storage se a gravação do documento falhar.
    if (imagemRef) {
      await deleteObject(imagemRef).catch((erroRemocao) => {
        console.warn('Não foi possível remover a imagem do reporte incompleto:', erroRemocao);
      });
    }
    throw erro;
  }
}
