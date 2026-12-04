import { buscarOcorrencias } from '@/services/ocorrencias';
import type { Ocorrencia } from '@/types/ocorrencia';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

/** Carrega as ocorrências ao entrar ou voltar para a tela. */
export function useOcorrencias(idNotificante?: string | null, ordem: 'recentes' | 'historico' = 'recentes') {
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const recarregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const lista = await buscarOcorrencias(idNotificante, ordem);
      setOcorrencias(lista);
    } catch (erroBusca) {
      console.warn('Falha ao buscar reportes no Firestore:', erroBusca);
      setErro(erroBusca instanceof Error ? erroBusca.message : 'Não foi possível carregar os reportes.');
    } finally {
      setCarregando(false);
    }
  }, [idNotificante, ordem]);

  // useFocusEffect consulta novamente quando a tela recebe foco, incluindo o retorno do formulário.
  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      setCarregando(true);
      setErro(null);
      buscarOcorrencias(idNotificante, ordem)
        .then((lista) => { if (ativo) setOcorrencias(lista); })
        .catch((erroBusca: unknown) => {
          console.warn('Falha ao buscar reportes no Firestore:', erroBusca);
          if (ativo) setErro(erroBusca instanceof Error ? erroBusca.message : 'Não foi possível carregar os reportes.');
        })
        .finally(() => { if (ativo) setCarregando(false); });
      return () => { ativo = false; };
    }, [idNotificante, ordem])
  );

  return { ocorrencias, carregando, erro, recarregar };
}
