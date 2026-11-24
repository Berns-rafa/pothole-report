import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import { useAuth } from '@/hooks/use-auth';
import { criarReporte } from '@/services/reportes';
import type { SeveridadeReporte, TipoReporte } from '@/types/ocorrencia';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const TIPOS: TipoReporte[] = ['Buraco', 'Calçada', 'Iluminação', 'Outro'];
const SEVERIDADES: SeveridadeReporte[] = ['Leve', 'Moderado', 'Grave'];

export default function CriacaoReporte() {
  const params = useLocalSearchParams<{ latitude?: string; longitude?: string; origem?: string; logado?: string; nome?: string; email?: string }>();
  const { user, carregandoAuth } = useAuth();
  const [tipo, setTipo] = useState<TipoReporte>('Buraco');
  const [severidade, setSeveridade] = useState<SeveridadeReporte>('Moderado');
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [endereco, setEndereco] = useState('Localização selecionada no mapa');
  const [bairro, setBairro] = useState('');
  const [enviando, setEnviando] = useState(false);

  // O mapa envia latitude/longitude; o geocodificador reverso transforma o ponto em endereço legível.
  useEffect(() => {
    async function converterCoordenadas() {
      const latitude = Number(params.latitude);
      const longitude = Number(params.longitude);
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;
      try {
        const resultado = await Location.reverseGeocodeAsync({ latitude, longitude });
        const local = resultado[0];
        if (local) {
          const enderecoCompleto = [local.street, local.streetNumber].filter(Boolean).join(', ');
          setEndereco(enderecoCompleto || [local.district, local.city].filter(Boolean).join(', ') || 'Endereço não identificado');
          setBairro(local.district ?? '');
        }
      } catch (erro) {
        console.warn('Não foi possível converter as coordenadas em endereço:', erro);
      }
    }
    void converterCoordenadas();
  }, [params.latitude, params.longitude]);

  // Validamos os campos antes de gravar para não enviar reporte incompleto ou sem usuário autenticado.
  async function enviar() {
    if (!titulo.trim()) {
      Alert.alert('Título obrigatório', 'Informe um título para o reporte.');
      return;
    }
    if (carregandoAuth) return;
    if (!user) {
      Alert.alert('Login necessário', 'Entre no aplicativo para enviar um reporte.', [
        { text: 'Agora não', style: 'cancel' },
        { text: 'Entrar', onPress: () => router.push({ pathname: '/login', params: { origem: 'criacao_reporte' } }) },
      ]);
      return;
    }

    const latitude = Number(params.latitude);
    const longitude = Number(params.longitude);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      Alert.alert('Localização indisponível', 'Volte ao mapa e selecione a localização do problema.');
      return;
    }

    setEnviando(true);
    try {
      const id = await criarReporte({
        idNotificante: user.uid,
        titulo: titulo.trim(),
        descricao,
        tipo,
        severidade,
        endereco,
        bairro,
        latitude,
        longitude,
      });

      Alert.alert('Reporte enviado', 'Obrigado por ajudar a cidade!', [
        {
          text: 'OK',
          onPress: () => router.replace({
            pathname: '/detalhe',
            params: {
              id,
              titulo: titulo.trim(),
              endereco,
              severidade,
              descricao: descricao || 'Sem descrição',
              status: 'Aberto',
              tipo,
              origem: 'criacao_reporte',
              logado: 'true',
              nome: user.displayName ?? 'Usuário',
              email: user.email ?? '',
            },
          }),
        },
      ]);
    } catch (erro) {
      console.warn('Falha ao gravar reporte no Firebase:', erro);
      const mensagem = erro instanceof Error ? erro.message : 'Tente novamente em instantes.';
      Alert.alert('Não foi possível enviar', mensagem.includes('Firebase não configurado')
        ? 'Configure as variáveis do Firebase no arquivo .env e reinicie o Expo.'
        : 'Confira sua conexão, a autenticação e as regras do Firestore.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <AppHeader title="Novo reporte" back />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Text style={styles.section}>1. Título do reporte *</Text>
        <TextInput
          style={styles.input}
          value={titulo}
          onChangeText={setTitulo}
          placeholder="Ex.: Buraco na Rua das Palmeiras"
          maxLength={100}
        />

        <Text style={styles.section}>2. Tipo de problema</Text>
        <View style={styles.row}>
          {TIPOS.map((item) => (
            <TouchableOpacity key={item} onPress={() => setTipo(item)} style={[styles.pill, tipo === item && styles.pillActive]}>
              <Text style={[styles.pillText, tipo === item && styles.pillTextActive]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.section}>3. Foto do problema</Text>
        <View style={styles.photo}>
          <Ionicons name="camera-outline" size={28} color="#108245" />
          <Text style={styles.photoText}>Foto não incluída nesta etapa do Firebase</Text>
          <Text style={styles.small}>O desafio avalia os dados e a localização do reporte.</Text>
        </View>

        <Text style={styles.section}>4. Localização</Text>
        <View style={styles.field}>
          <Ionicons name="location-outline" size={20} color="#8a93a1" />
          <Text style={styles.fieldText}>{endereco}</Text>
        </View>
        <Text style={styles.coords}>Latitude: {params.latitude ?? 'não informada'} • Longitude: {params.longitude ?? 'não informada'}</Text>

        <Text style={styles.section}>5. Severidade</Text>
        <View style={styles.row}>
          {SEVERIDADES.map((item) => (
            <TouchableOpacity key={item} onPress={() => setSeveridade(item)} style={[styles.pill, severidade === item && styles.pillActive]}>
              <Text style={[styles.pillText, severidade === item && styles.pillTextActive]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.section}>6. Descrição (opcional)</Text>
        <TextInput
          style={styles.textarea}
          multiline
          numberOfLines={4}
          value={descricao}
          onChangeText={setDescricao}
          placeholder="Conte mais detalhes sobre o problema..."
          textAlignVertical="top"
        />

        <TouchableOpacity style={[styles.button, (enviando || carregandoAuth) && styles.buttonDisabled]} onPress={enviar} disabled={enviando || carregandoAuth}>
          {enviando ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Enviar reporte</Text>}
        </TouchableOpacity>
      </ScrollView>
      <BottomNav active="Novo" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' },
  body: { padding: 16, gap: 10, paddingBottom: 24 },
  section: { fontSize: 11, textTransform: 'uppercase', fontWeight: '800', color: '#5b6472', marginTop: 4 },
  input: { minHeight: 48, backgroundColor: '#fff', borderWidth: 1, borderColor: '#d7dce2', borderRadius: 14, paddingHorizontal: 12, color: '#161a20' },
  photo: { minHeight: 94, borderRadius: 18, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#a9ddbc', backgroundColor: '#eef7f1', alignItems: 'center', justifyContent: 'center', padding: 12 },
  photoText: { color: '#108245', fontWeight: '800', marginTop: 7, fontSize: 12 },
  small: { color: '#8a93a1', fontSize: 10, marginTop: 3, textAlign: 'center' },
  field: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#d7dce2', borderRadius: 14, padding: 12 },
  fieldText: { color: '#161a20', flex: 1 },
  coords: { fontSize: 10, color: '#8a93a1' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  pill: { paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: '#d7dce2', backgroundColor: '#fff', borderRadius: 20, alignItems: 'center' },
  pillActive: { backgroundColor: '#e2f5ea', borderColor: '#108245' },
  pillText: { color: '#5b6472', fontWeight: '700', fontSize: 12 },
  pillTextActive: { color: '#108245' },
  textarea: { minHeight: 96, backgroundColor: '#fff', borderWidth: 1, borderColor: '#d7dce2', borderRadius: 14, padding: 12, color: '#161a20' },
  button: { backgroundColor: '#108245', borderRadius: 14, padding: 15, alignItems: 'center', marginTop: 6, minHeight: 50, justifyContent: 'center' },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontWeight: '800' },
});
