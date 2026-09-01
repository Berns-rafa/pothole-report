import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CriacaoReporte() {
  const params = useLocalSearchParams<{ latitude?: string; longitude?: string; origem?: string; logado?: string; nome?: string; email?: string }>();
  const [severidade, setSeveridade] = useState<'Leve'|'Moderado'|'Grave'>('Moderado');
  const [descricao, setDescricao] = useState('');
  const [endereco, setEndereco] = useState('Localização selecionada no mapa');

  useEffect(() => {
    async function converter() {
      const latitude = Number(params.latitude); const longitude = Number(params.longitude);
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;
      try {
        const r = await Location.reverseGeocodeAsync({ latitude, longitude });
        const e = r[0];
        if (e) setEndereco([e.street, e.streetNumber, e.district, e.city].filter(Boolean).join(', '));
      } catch { /* mantém texto padrão */ }
    }
    converter();
  }, [params.latitude, params.longitude]);

  function enviar() {
    const id = `N${Math.floor(Math.random() * 9000 + 1000)}`;
    Alert.alert('Reporte enviado', `Ocorrência ${id} criada com sucesso.`);
    router.replace({ pathname: '/detalhe', params: { id, origem: 'criacao_reporte', endereco, severidade, descricao: descricao || 'Sem descrição', logado: params.logado ?? 'false', nome: params.nome ?? 'Visitante', email: params.email ?? '' } });
  }

  return (
    <SafeAreaView style={styles.container} edges={['top','left','right']}>
      <AppHeader title="Novo reporte" back />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.param}>Origem recebida por parâmetro: {params.origem ?? 'acesso direto'}</Text>
        <Text style={styles.section}>1. Foto do buraco *</Text>
        <TouchableOpacity style={styles.photo}><Ionicons name="camera-outline" size={28} color="#108245" /><Text style={styles.photoText}>Adicionar foto do buraco</Text><Text style={styles.small}>Simulação visual para a atividade</Text></TouchableOpacity>
        <Text style={styles.section}>2. Localização</Text>
        <View style={styles.field}><Ionicons name="location-outline" size={20} color="#8a93a1" /><Text style={styles.fieldText}>{endereco || 'Localização atual'}</Text></View>
        <Text style={styles.coords}>Lat: {params.latitude ?? 'não informada'} • Long: {params.longitude ?? 'não informada'}</Text>
        <Text style={styles.section}>3. Severidade</Text>
        <View style={styles.row}>{(['Leve','Moderado','Grave'] as const).map(s => <TouchableOpacity key={s} onPress={() => setSeveridade(s)} style={[styles.pill, severidade === s && styles.pillActive]}><Text style={[styles.pillText, severidade === s && styles.pillTextActive]}>{s}</Text></TouchableOpacity>)}</View>
        <Text style={styles.section}>4. Descrição</Text>
        <TextInput style={styles.textarea} multiline numberOfLines={4} value={descricao} onChangeText={setDescricao} placeholder="Conte mais detalhes sobre o buraco..." textAlignVertical="top" />
        <TouchableOpacity style={styles.button} onPress={enviar}><Text style={styles.buttonText}>Enviar reporte</Text></TouchableOpacity>
      </ScrollView>
      <BottomNav active="Novo" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' }, body: { padding: 16, gap: 10 }, param: { fontSize: 11, color: '#5b6472', fontStyle: 'italic', marginBottom: 4 }, section: { fontSize: 11, textTransform: 'uppercase', fontWeight: '800', color: '#5b6472', marginTop: 4 },
  photo: { height: 120, borderRadius: 18, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#a9ddbc', backgroundColor: '#eef7f1', alignItems: 'center', justifyContent: 'center' }, photoText: { color: '#108245', fontWeight: '800', marginTop: 7 }, small: { color: '#8a93a1', fontSize: 10, marginTop: 3 },
  field: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#d7dce2', borderRadius: 14, padding: 12 }, fieldText: { color: '#161a20', flex: 1 }, coords: { fontSize: 10, color: '#8a93a1' }, row: { flexDirection: 'row', gap: 8 }, pill: { flex: 1, padding: 11, borderWidth: 1, borderColor: '#d7dce2', backgroundColor: '#fff', borderRadius: 20, alignItems: 'center' }, pillActive: { backgroundColor: '#e2f5ea', borderColor: '#108245' }, pillText: { color: '#5b6472', fontWeight: '700' }, pillTextActive: { color: '#108245' }, textarea: { minHeight: 96, backgroundColor: '#fff', borderWidth: 1, borderColor: '#d7dce2', borderRadius: 14, padding: 12 }, button: { backgroundColor: '#108245', borderRadius: 14, padding: 15, alignItems: 'center', marginTop: 6 }, buttonText: { color: '#fff', fontWeight: '800' },
});
