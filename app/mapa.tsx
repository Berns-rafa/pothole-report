import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import { useOcorrencias } from '@/hooks/use-ocorrencias';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import ReportMap, { type MapRegion } from '@/components/ReportMap';
import { SafeAreaView } from 'react-native-safe-area-context';

const INITIAL: MapRegion = { latitude: -15.6014, longitude: -56.0979, latitudeDelta: 0.045, longitudeDelta: 0.045 };

export default function Mapa() {
  const params = useLocalSearchParams<{ logado?: string; nome?: string; email?: string; origem?: string; mensagem?: string }>();
  const estaLogado = params.logado === 'true';
  const [region, setRegion] = useState<MapRegion>(INITIAL);
  const [carregando, setCarregando] = useState(false);
  const [localTexto, setLocalTexto] = useState('Cuiabá, MT');
  const [filtro, setFiltro] = useState<'Todos' | 'Aberto' | 'Em execução' | 'Resolvido'>('Todos');
  const { ocorrencias, carregando: carregandoReportes, erro } = useOcorrencias();

  const filtrados = useMemo(() => filtro === 'Todos' ? ocorrencias : ocorrencias.filter(r => r.status === filtro), [filtro, ocorrencias]);

  useEffect(() => {
    // O parâmetro recebido demonstra passagem de dados entre telas.
    if (params.origem) console.log('Parâmetro logado recebido:', params.logado, '=>', estaLogado, '| origem:', params.origem, params.mensagem ?? '');
  }, [estaLogado, params.logado, params.origem, params.mensagem]);

  async function usarMinhaLocalizacao() {
    setCarregando(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocalTexto('Permissão de localização negada');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setRegion({ latitude: pos.coords.latitude, longitude: pos.coords.longitude, latitudeDelta: 0.025, longitudeDelta: 0.025 });
      const endereco = await Location.reverseGeocodeAsync({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
      const e = endereco[0];
      if (e) setLocalTexto([e.district, e.city, e.region].filter(Boolean).join(', ') || 'Localização atual');
    } catch {
      setLocalTexto('Não foi possível obter a localização');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <AppHeader title={localTexto} />
      {params.mensagem ? <Text style={styles.parametro}>Parâmetro recebido: {params.mensagem}</Text> : null}
      <View style={styles.searchRow}>
        <View style={styles.search}><Ionicons name="search" size={18} color="#8a93a1" /><TextInput placeholder="Buscar endereço, bairro..." style={styles.searchInput} /></View>
        <TouchableOpacity style={styles.locationButton} onPress={usarMinhaLocalizacao}>{carregando ? <ActivityIndicator color="#fff" /> : <Ionicons name="locate" size={20} color="#fff" />}</TouchableOpacity>
      </View>
      <View style={styles.filters}>
        {(['Todos','Aberto','Em execução','Resolvido'] as const).map(item => <TouchableOpacity key={item} onPress={() => setFiltro(item)} style={[styles.pill, filtro === item && styles.pillActive]}><Text style={[styles.pillText, filtro === item && styles.pillTextActive]}>{item}</Text></TouchableOpacity>)}
      </View>
      {carregandoReportes ? <View style={styles.loading}><ActivityIndicator color="#108245" /><Text style={styles.message}>Buscando reportes no Firebase...</Text></View> : null}
      {erro ? <Text style={styles.error}>{erro.includes('Firebase não configurado') ? 'Configure o Firebase no arquivo .env para carregar os reportes.' : 'Não foi possível carregar os reportes. Confira conexão, regras e índice do Firestore.'}</Text> : null}
      <View style={styles.mapWrap}>
        <ReportMap
          region={region}
          reports={filtrados}
          onRegionChange={setRegion}
          onOpenReport={(report) => router.push({
            pathname: '/detalhe',
            params: {
              id: report.id,
              origem: 'mapa',
              endereco: report.endereco,
              logado: params.logado ?? 'false',
              nome: params.nome ?? 'Visitante',
              email: params.email ?? '',
              titulo: report.titulo,
              descricao: report.descricao ?? '',
              severidade: report.severidade,
              status: report.status,
              tipo: report.tipo,
              diasAberto: String(report.diasAberto),
            },
          })}
        />
        <View style={styles.legend}><Text style={styles.legendText}>{filtrados.length} ocorrências exibidas</Text></View>
      </View>
      <TouchableOpacity style={styles.fab} onPress={() => router.push({ pathname: '/criacao_reporte', params: { latitude: String(region.latitude), longitude: String(region.longitude), origem: 'mapa', logado: params.logado ?? 'false', nome: params.nome ?? 'Visitante', email: params.email ?? '' } })}><Ionicons name="add" size={30} color="#fff" /></TouchableOpacity>
      <BottomNav active="Mapa" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' }, parametro: { marginHorizontal: 16, marginTop: 8, fontSize: 11, color: '#5b6472', fontStyle: 'italic' },
  searchRow: { flexDirection: 'row', gap: 8, padding: 12, paddingBottom: 8 }, search: { flex: 1, height: 46, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#d7dce2', borderRadius: 14, paddingHorizontal: 12 }, searchInput: { flex: 1, color: '#161a20' }, locationButton: { width: 46, height: 46, borderRadius: 14, backgroundColor: '#108245', alignItems: 'center', justifyContent: 'center' },
  filters: { flexDirection: 'row', gap: 6, paddingHorizontal: 12, paddingBottom: 10 }, pill: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: '#d7dce2', backgroundColor: '#fff' }, pillActive: { backgroundColor: '#e2f5ea', borderColor: '#108245' }, pillText: { color: '#5b6472', fontSize: 11, fontWeight: '700' }, pillTextActive: { color: '#108245' },
  loading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 6 }, message: { fontSize: 11, color: '#5b6472' }, error: { marginHorizontal: 12, marginBottom: 6, color: '#b42318', fontSize: 11 },
  mapWrap: { flex: 1, marginHorizontal: 12, marginBottom: 8, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: '#d7dce2', backgroundColor: '#e5efe4' }, legend: { position: 'absolute', left: 10, bottom: 10, backgroundColor: '#ffffffee', borderRadius: 9, paddingHorizontal: 10, paddingVertical: 7 }, legendText: { fontSize: 10, color: '#5b6472', fontWeight: '600' },
  fab: { position: 'absolute', right: 24, bottom: 86, width: 58, height: 58, borderRadius: 29, backgroundColor: '#108245', alignItems: 'center', justifyContent: 'center', elevation: 7, shadowColor: '#000', shadowOpacity: .2, shadowRadius: 8 },
});
