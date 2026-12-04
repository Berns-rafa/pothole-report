import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import { useAuth } from '@/hooks/use-auth';
import { useOcorrencias } from '@/hooks/use-ocorrencias';
import { corStatusReporte } from '@/services/google-maps';
import type { Ocorrencia } from '@/types/ocorrencia';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

function formatarData(data: Date | null) {
  return data ? data.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : 'Data indisponível';
}

export default function Historico() {
  const { user } = useAuth();
  const { ocorrencias, carregando, erro, recarregar } = useOcorrencias(null, 'historico');

  function abrirDetalhe(item: Ocorrencia) {
    router.push({
      pathname: '/detalhe',
      params: {
        id: item.id,
        titulo: item.titulo,
        endereco: item.endereco,
        descricao: item.descricao ?? '',
        imagemUrl: item.imagemUrl ?? '',
        severidade: item.severidade,
        status: item.status,
        tipo: item.tipo,
        diasAberto: String(item.diasAberto),
        origem: 'historico',
        logado: user ? 'true' : 'false',
        nome: user?.displayName ?? 'Visitante',
        email: user?.email ?? '',
      },
    });
  }

  function renderItem({ item, index }: { item: Ocorrencia; index: number }) {
    const corStatus = corStatusReporte(item.status);
    return (
      <TouchableOpacity style={styles.card} onPress={() => abrirDetalhe(item)} activeOpacity={0.8}>
        <View style={styles.timeline}>
          <View style={styles.indexCircle}><Text style={styles.indexText}>{index + 1}</Text></View>
          {index < ocorrencias.length - 1 ? <View style={styles.line} /> : null}
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.date}>{formatarData(item.criadoEm)}</Text>
          <Text style={styles.title}>{item.titulo}</Text>
          <Text style={styles.address} numberOfLines={2}>{item.endereco}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.meta}>{item.severidade}</Text>
            <View style={[styles.statusDot, { backgroundColor: corStatus }]} />
            <Text style={[styles.status, { color: corStatus }]}>{item.status}</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={18} color="#8a93a1" />
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <AppHeader title="Histórico" />
      <Text style={styles.subtitle}>Ocorrências da primeira registrada até a mais recente.</Text>
      {erro ? <Text style={styles.error}>Não foi possível carregar o histórico. Verifique sua conexão e tente novamente.</Text> : null}
      <FlatList
        contentContainerStyle={ocorrencias.length ? styles.list : styles.emptyList}
        data={ocorrencias}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={carregando} onRefresh={recarregar} tintColor="#108245" colors={['#108245']} />}
        ListEmptyComponent={carregando
          ? <ActivityIndicator color="#108245" size="large" />
          : <Text style={styles.empty}>Ainda não há ocorrências no histórico.</Text>}
      />
      <BottomNav active="Histórico" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' },
  subtitle: { color: '#5b6472', fontSize: 12, paddingHorizontal: 16, paddingBottom: 10 },
  error: { color: '#b42318', fontSize: 11, marginHorizontal: 16, marginBottom: 8 },
  list: { paddingHorizontal: 16, paddingBottom: 14 },
  emptyList: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  card: { minHeight: 92, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#d7dce2', padding: 12, marginBottom: 9 },
  timeline: { width: 28, alignSelf: 'stretch', alignItems: 'center' },
  indexCircle: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#e2f5ea', alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  indexText: { color: '#108245', fontSize: 11, fontWeight: '800' },
  line: { position: 'absolute', top: 26, bottom: -10, width: 2, backgroundColor: '#cce8d6' },
  cardBody: { flex: 1, gap: 3 },
  date: { color: '#8a93a1', fontSize: 10, fontWeight: '600' },
  title: { color: '#161a20', fontSize: 14, fontWeight: '800' },
  address: { color: '#5b6472', fontSize: 11 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  meta: { color: '#8a93a1', fontSize: 10 },
  statusDot: { width: 6, height: 6, borderRadius: 3, marginLeft: 3 },
  status: { fontSize: 10, fontWeight: '700' },
  empty: { color: '#5b6472', textAlign: 'center' },
});
