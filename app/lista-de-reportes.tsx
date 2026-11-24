import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import { useAuth } from '@/hooks/use-auth';
import { useOcorrencias } from '@/hooks/use-ocorrencias';
import type { Ocorrencia } from '@/types/ocorrencia';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// O Timestamp do Firestore já é convertido em Date pelo serviço antes de chegar à tela.
function formatarData(data: Date | null) {
  return data ? data.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : 'Data indisponível';
}

export default function ListaDeReportes() {
  const { user } = useAuth();
  const [filtro, setFiltro] = useState<'Todos' | 'Meus'>('Todos');
  // O filtro Meus consulta somente documentos vinculados ao UID da sessão atual.
  const { ocorrencias, carregando, erro, recarregar } = useOcorrencias(filtro === 'Meus' ? (user?.uid ?? '') : undefined);

  const lista = useMemo(() => filtro === 'Meus' && user
    ? ocorrencias.filter((item) => item.idNotificante === user.uid)
    : ocorrencias, [filtro, ocorrencias, user?.uid]);

  function abrirDetalhe(item: Ocorrencia) {
    router.push({
      pathname: '/detalhe',
      params: {
        id: item.id,
        titulo: item.titulo,
        endereco: item.endereco,
        descricao: item.descricao ?? '',
        severidade: item.severidade,
        status: item.status,
        tipo: item.tipo,
        origem: 'lista-de-reportes',
        logado: user ? 'true' : 'false',
        nome: user?.displayName ?? 'Visitante',
        email: user?.email ?? '',
      },
    });
  }

  function renderItem({ item }: { item: Ocorrencia }) {
    const corStatus = item.status === 'Aberto' ? '#d03b3b' : item.status === 'Em execução' ? '#9c6209' : '#1f66c4';
    return (
      <TouchableOpacity style={styles.card} onPress={() => abrirDetalhe(item)} activeOpacity={0.8}>
        <View style={[styles.bolinha, { backgroundColor: corStatus }]} />
        <View style={styles.textos}>
          <Text style={styles.tituloDoReporte}>{item.titulo}</Text>
          {item.descricao ? <Text style={styles.descricao} numberOfLines={2}>{item.descricao}</Text> : null}
          <Text style={styles.endereco}>{item.endereco}</Text>
          <Text style={styles.meta}>{item.tipo} • {item.severidade} • {formatarData(item.criadoEm)}</Text>
          <Text style={[styles.situacao, { color: corStatus }]}>{item.status}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color="#8a93a1" />
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <AppHeader title="Reportes" back />
      <View style={styles.filters}>
        {(['Todos', 'Meus'] as const).map((item) => (
          <TouchableOpacity key={item} onPress={() => setFiltro(item)} style={[styles.filter, filtro === item && styles.filterActive]}>
            <Text style={[styles.filterText, filtro === item && styles.filterTextActive]}>{item === 'Todos' ? 'Todos os reportes' : 'Meus reportes'}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {filtro === 'Meus' && !user ? <Text style={styles.hint}>Entre no aplicativo para filtrar os reportes enviados por esta conta.</Text> : null}
      {erro ? <Text style={styles.error}>{erro.includes('Firebase não configurado') ? 'Configure o Firebase no arquivo .env para listar os reportes.' : 'Falha ao consultar o Firestore. Confira a conexão, as regras e o índice da consulta.'}</Text> : null}
      <FlatList
        contentContainerStyle={lista.length === 0 ? styles.listaVazia : styles.lista}
        data={lista}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        // O RefreshControl chama novamente a consulta ao puxar a lista para baixo.
        refreshControl={<RefreshControl refreshing={carregando} onRefresh={recarregar} tintColor="#108245" colors={['#108245']} />}
        ListEmptyComponent={
          carregando
            ? <ActivityIndicator color="#108245" size="large" />
            : <Text style={styles.vazio}>Nenhum reporte ainda.</Text>
        }
      />
      <BottomNav active="Perfil" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' },
  filters: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 12 },
  filter: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: '#d7dce2' },
  filterActive: { backgroundColor: '#e2f5ea', borderColor: '#108245' },
  filterText: { fontSize: 12, fontWeight: '700', color: '#5b6472' },
  filterTextActive: { color: '#108245' },
  hint: { color: '#5b6472', fontSize: 11, marginHorizontal: 16, marginBottom: 8 },
  error: { color: '#b42318', fontSize: 11, marginHorizontal: 16, marginBottom: 8 },
  lista: { padding: 16, paddingTop: 4, gap: 10 },
  listaVazia: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  card: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#d7dce2', padding: 14 },
  bolinha: { width: 10, height: 10, borderRadius: 5, marginTop: 5 },
  textos: { flex: 1, gap: 3 },
  tituloDoReporte: { fontSize: 15, fontWeight: '800', color: '#161a20' },
  descricao: { fontSize: 12, color: '#5b6472', lineHeight: 17 },
  endereco: { fontSize: 12, color: '#344054', marginTop: 2 },
  meta: { fontSize: 10, color: '#8a93a1', marginTop: 2 },
  situacao: { fontSize: 11, fontWeight: '800', marginTop: 3 },
  vazio: { color: '#5b6472', textAlign: 'center' },
});
