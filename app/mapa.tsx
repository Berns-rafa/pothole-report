import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import ReportMap, { type MapRegion } from '@/components/ReportMap';
import { useOcorrencias } from '@/hooks/use-ocorrencias';
import { buscarEnderecoPorCoordenadas, buscarEnderecoPorTexto } from '@/services/geocoding';
import { corStatusReporte, simboloStatusReporte } from '@/services/google-maps';
import { guardarLocalSelecionado } from '@/services/local-selecionado';
import type { StatusReporte } from '@/types/ocorrencia';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Keyboard, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Visão neutra do Brasil; a tela não presume que a pessoa esteja em uma cidade específica.
const INITIAL: MapRegion = { latitude: -14.235, longitude: -51.9253, latitudeDelta: 24, longitudeDelta: 34 };

export default function Mapa() {
  const params = useLocalSearchParams<{
    logado?: string; nome?: string; email?: string; origem?: string; focoLatitude?: string; focoLongitude?: string;
    acessoConvidado?: string; modoSelecao?: string;
  }>();
  const modoSelecao = params.modoSelecao === 'true';
  const [region, setRegion] = useState<MapRegion>(INITIAL);
  const [carregando, setCarregando] = useState(false);
  const [selecionandoPonto, setSelecionandoPonto] = useState(false);
  const [buscandoEndereco, setBuscandoEndereco] = useState(false);
  const [buscaEndereco, setBuscaEndereco] = useState('');
  const [erroBusca, setErroBusca] = useState<string | null>(null);
  const [localTexto, setLocalTexto] = useState('Mapa de ocorr\u00eancias');
  const [filtro, setFiltro] = useState<'Todos' | 'Aberto' | 'Em execução' | 'Resolvido'>('Todos');
  const { ocorrencias, carregando: carregandoReportes, erro } = useOcorrencias();

  const filtrados = useMemo(() => filtro === 'Todos' ? ocorrencias : ocorrencias.filter(r => r.status === filtro), [filtro, ocorrencias]);

  useEffect(() => {
    const latitude = Number(params.focoLatitude);
    const longitude = Number(params.focoLongitude);
    if (params.focoLatitude && params.focoLongitude && Number.isFinite(latitude) && Number.isFinite(longitude)) {
      setRegion({ latitude, longitude, latitudeDelta: 0.012, longitudeDelta: 0.012 });
    }
  }, [params.focoLatitude, params.focoLongitude]);

  async function selecionarLocalNoMapa(ponto: { latitude: number; longitude: number }) {
    if (!modoSelecao || selecionandoPonto) return;
    setSelecionandoPonto(true);
    setErroBusca(null);

    try {
      const local = await buscarEnderecoPorCoordenadas(ponto.latitude, ponto.longitude);
      if (!local?.endereco?.trim() || (local.endereco.toLowerCase().startsWith('endere') && local.endereco.toLowerCase().includes('identific'))) {
        setErroBusca('N\u00e3o foi poss\u00edvel localizar este ponto. Confirme que a Maps JavaScript API e a Geocoding API est\u00e3o ativas e que a chave permite este dom\u00ednio.');
        return;
      }

      guardarLocalSelecionado({
        latitude: ponto.latitude,
        longitude: ponto.longitude,
        endereco: local.endereco,
        bairro: local.bairro,
      });
      router.back();
    } catch (erroGeocodificacao) {
      console.warn('Falha ao identificar o endere\u00e7o do ponto escolhido:', erroGeocodificacao);
      setErroBusca('N\u00e3o foi poss\u00edvel localizar o endere\u00e7o. Verifique sua conex\u00e3o e tente novamente.');
    } finally {
      setSelecionandoPonto(false);
    }
  }
  async function buscarEndereco() {
    const consulta = buscaEndereco.trim();
    if (!consulta || buscandoEndereco) return;

    Keyboard.dismiss();
    setBuscandoEndereco(true);
    setErroBusca(null);
    try {
      const resultado = await buscarEnderecoPorTexto(consulta);
      if (!resultado) {
        setErroBusca('Endereço não encontrado. Tente incluir bairro ou cidade.');
        return;
      }
      setRegion({
        latitude: resultado.latitude,
        longitude: resultado.longitude,
        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
      });
      setLocalTexto(resultado.resumoLocal);
    } catch (erroGeocodificacao) {
      console.warn('Falha ao buscar endereço:', erroGeocodificacao);
      setErroBusca('Não foi possível buscar o endereço. Tente novamente.');
    } finally {
      setBuscandoEndereco(false);
    }
  }

  async function usarMinhaLocalizacao() {
    setCarregando(true);
    setErroBusca(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocalTexto('Permissão de localização negada');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setRegion({ latitude: pos.coords.latitude, longitude: pos.coords.longitude, latitudeDelta: 0.025, longitudeDelta: 0.025 });
      const endereco = await buscarEnderecoPorCoordenadas(pos.coords.latitude, pos.coords.longitude);
      setLocalTexto(endereco?.resumoLocal || 'Localização atual');
    } catch {
      setLocalTexto('Não foi possível obter a localização');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <AppHeader title={modoSelecao ? 'Escolha o local' : localTexto} back={modoSelecao} showGuestStatus={params.acessoConvidado === 'true'} />
      {modoSelecao ? <Text style={styles.selectionHint}>{selecionandoPonto ? 'Identificando o endereço...' : 'Toque no mapa onde fica o buraco.'}</Text> : null}
      <View style={styles.searchRow}>
        <View style={styles.search}>
          <Ionicons name="search" size={18} color="#8a93a1" />
          <TextInput
            placeholder="Buscar endereço, bairro..."
            style={styles.searchInput}
            value={buscaEndereco}
            onChangeText={(texto) => {
              setBuscaEndereco(texto);
              if (erroBusca) setErroBusca(null);
            }}
            returnKeyType="search"
            onSubmitEditing={buscarEndereco}
          />
          {buscaEndereco.trim().length > 0 ? (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Buscar endereço"
              onPress={buscarEndereco}
              disabled={buscandoEndereco}
              style={styles.searchAction}
            >
              {buscandoEndereco ? (
                <ActivityIndicator size="small" color="#108245" />
              ) : (
                <Ionicons name="arrow-forward-circle" size={22} color="#108245" />
              )}
            </TouchableOpacity>
          ) : null}
        </View>
        <TouchableOpacity style={styles.locationButton} onPress={usarMinhaLocalizacao}>{carregando ? <ActivityIndicator color="#fff" /> : <Ionicons name="locate" size={20} color="#fff" />}</TouchableOpacity>
      </View>
      {erroBusca ? <Text style={styles.error}>{erroBusca}</Text> : null}
      {!modoSelecao ? <View style={styles.filters}>
        {(['Todos', 'Aberto', 'Em execução', 'Resolvido'] as const).map((item) => {
          const status = item === 'Todos' ? null : item as StatusReporte;
          const cor = status ? corStatusReporte(status) : undefined;
          return (
            <TouchableOpacity key={item} onPress={() => setFiltro(item)} style={[styles.pill, filtro === item && styles.pillActive]}>
              {status ? <Ionicons name={simboloStatusReporte(status)} size={14} color={cor} /> : null}
              <Text style={[styles.pillText, filtro === item && styles.pillTextActive, cor ? { color: cor } : null]}>{item}</Text>
            </TouchableOpacity>
          );
        })}
      </View> : null}
      {!modoSelecao && carregandoReportes ? <View style={styles.loading}><ActivityIndicator color="#108245" /><Text style={styles.message}>Carregando ocorrências...</Text></View> : null}
      {!modoSelecao && erro ? <Text style={styles.error}>Não foi possível carregar as ocorrências. Verifique sua conexão e tente novamente.</Text> : null}
      <View style={styles.mapWrap}>
        <ReportMap
          region={region}
          reports={modoSelecao ? [] : filtrados}
          onRegionChange={setRegion}
          onSelectLocation={modoSelecao ? selecionarLocalNoMapa : undefined}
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
              imagemUrl: report.imagemUrl ?? '',
              severidade: report.severidade,
              status: report.status,
              tipo: report.tipo,
              diasAberto: String(report.diasAberto),
            },
          })}
        />
        {!modoSelecao ? <View style={styles.legend}><Text style={styles.legendText}>{filtrados.length} ocorrências exibidas</Text></View> : null}
      </View>
      {!modoSelecao ? <TouchableOpacity style={styles.fab} onPress={() => router.push({ pathname: '/criacao_reporte', params: { origem: 'mapa', logado: params.logado ?? 'false', nome: params.nome ?? 'Visitante', email: params.email ?? '' } })}><Ionicons name="add" size={30} color="#fff" /></TouchableOpacity> : null}
      {!modoSelecao ? <BottomNav active="Mapa" /> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' },
  selectionHint: { color: '#108245', fontSize: 12, fontWeight: '700', textAlign: 'center', paddingVertical: 9, backgroundColor: '#e2f5ea' },
  searchRow: { flexDirection: 'row', gap: 8, padding: 12, paddingBottom: 8 }, search: { flex: 1, height: 46, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#d7dce2', borderRadius: 14, paddingHorizontal: 12 }, searchInput: { flex: 1, color: '#161a20' }, searchAction: { padding: 2 }, locationButton: { width: 46, height: 46, borderRadius: 14, backgroundColor: '#108245', alignItems: 'center', justifyContent: 'center' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 12, paddingBottom: 10 }, pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 11, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: '#d7dce2', backgroundColor: '#fff' }, pillActive: { backgroundColor: '#e2f5ea', borderColor: '#108245' }, pillText: { color: '#5b6472', fontSize: 11, fontWeight: '700' }, pillTextActive: { color: '#108245' },
  loading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 6 }, message: { fontSize: 11, color: '#5b6472' }, error: { marginHorizontal: 12, marginBottom: 6, color: '#b42318', fontSize: 11 },
  mapWrap: { flex: 1, marginHorizontal: 12, marginBottom: 8, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: '#d7dce2', backgroundColor: '#e5efe4' }, legend: { position: 'absolute', left: 10, bottom: 10, backgroundColor: '#ffffffee', borderRadius: 9, paddingHorizontal: 10, paddingVertical: 7 }, legendText: { fontSize: 10, color: '#5b6472', fontWeight: '600' },
  fab: { position: 'absolute', right: 24, bottom: 86, width: 58, height: 58, borderRadius: 29, backgroundColor: '#108245', alignItems: 'center', justifyContent: 'center', elevation: 7, shadowColor: '#000', shadowOpacity: .2, shadowRadius: 8 },
});
