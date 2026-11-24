import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { StatusReporte } from '@/types/ocorrencia';

function statusValido(valor?: string): StatusReporte {
  if (valor === 'Em execução') return 'Em execução';
  if (valor === 'Resolvido') return 'Resolvido';
  return 'Aberto';
}

export default function Detalhe() {
  const params = useLocalSearchParams<{
    id?: string; origem?: string; endereco?: string; titulo?: string; severidade?: string;
    descricao?: string; status?: string; tipo?: string; diasAberto?: string;
    logado?: string; nome?: string; email?: string;
  }>();
  const status = statusValido(params.status);
  const endereco = params.endereco ?? 'Endereço não informado';
  const titulo = params.titulo ?? `Ocorrência #${params.id ?? ''}`;
  const severidade = params.severidade ?? 'Moderado';
  const diasAberto = Number(params.diasAberto ?? 0);
  const corStatus = status === 'Aberto' ? '#d03b3b' : status === 'Em execução' ? '#9c6209' : '#1f66c4';

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <AppHeader title={`Ocorrência #${params.id ?? ''}`} back />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.param}>Origem: {params.origem ?? 'direto'} • Tipo: {params.tipo ?? 'Buraco'} • Severidade: {severidade}</Text>
        <View style={styles.photo}><Ionicons name="location-outline" size={46} color="#fff" /><Text style={styles.photoText}>Localização do reporte</Text></View>
        <Text style={styles.title}>{titulo}</Text>
        <View style={styles.statusRow}>
          <View style={[styles.badge, { backgroundColor: corStatus }]}><Text style={styles.badgeText}>{status}</Text></View>
          <Text style={styles.muted}>Aberta há {diasAberto} dias</Text>
        </View>
        <View style={styles.card}><Ionicons name="location-outline" size={20} color="#8a93a1" /><Text style={styles.cardText}>{endereco}</Text></View>
        {params.descricao ? <View style={styles.card}><Text style={styles.cardText}>{params.descricao}</Text></View> : null}
        <Text style={styles.title}>Histórico</Text>
        <View style={styles.timeline}><View style={styles.dot} /><View><Text style={styles.timelineTitle}>Reporte criado e salvo no Firebase</Text><Text style={styles.muted}>Documento: {params.id ?? 'não informado'}</Text></View></View>
        <View style={styles.actions}>
          <TouchableOpacity style={styles.outline} disabled><Ionicons name="heart-outline" size={18} /><Text>Apoiar</Text></TouchableOpacity>
          <TouchableOpacity style={styles.outline} disabled><Ionicons name="chatbubble-outline" size={18} /><Text>Comentar</Text></TouchableOpacity>
        </View>
      </ScrollView>
      <BottomNav active="Mapa" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' },
  body: { padding: 16, gap: 12 },
  param: { fontSize: 11, color: '#5b6472', fontStyle: 'italic' },
  photo: { height: 150, borderRadius: 18, backgroundColor: '#a9b8c9', alignItems: 'center', justifyContent: 'center' },
  photoText: { color: '#fff', fontWeight: '700', marginTop: 5 },
  title: { fontSize: 16, fontWeight: '800', color: '#161a20' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: { borderRadius: 7, paddingHorizontal: 10, paddingVertical: 5 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  muted: { color: '#8a93a1', fontSize: 11 },
  card: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#d7dce2', padding: 13, flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardText: { color: '#161a20', flex: 1 },
  timeline: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#108245', marginTop: 4 },
  timelineTitle: { fontSize: 12, fontWeight: '700', color: '#161a20' },
  actions: { flexDirection: 'row', gap: 8 },
  outline: { flex: 1, borderWidth: 1, borderColor: '#d7dce2', backgroundColor: '#fff', padding: 12, borderRadius: 13, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6, opacity: 0.55 },
});
