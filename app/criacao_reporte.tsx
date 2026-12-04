import AppHeader from '@/components/AppHeader';
import BottomNav from '@/components/BottomNav';
import { useAuth } from '@/hooks/use-auth';
import { buscarEnderecoPorCoordenadas } from '@/services/geocoding';
import { consumirLocalSelecionado } from '@/services/local-selecionado';
import { criarReporte } from '@/services/reportes';
import type { SeveridadeReporte } from '@/types/ocorrencia';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const TAMANHOS: SeveridadeReporte[] = ['Pequeno', 'Médio', 'Grande'];

type FotoSelecionada = { uri: string; mimeType?: string | null; fileSize?: number };

export default function CriacaoReporte() {
  const params = useLocalSearchParams<{
    latitude?: string; longitude?: string; origem?: string; logado?: string; nome?: string; email?: string;
  }>();
  const { user, carregandoAuth } = useAuth();
  const [severidade, setSeveridade] = useState<SeveridadeReporte>('Médio');
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [endereco, setEndereco] = useState('');
  const [bairro, setBairro] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [localSelecionado, setLocalSelecionado] = useState(false);
  const [foto, setFoto] = useState<FotoSelecionada | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);

  // O mapa envia latitude/longitude; o geocodificador reverso transforma o ponto em endereço legível.
  useEffect(() => {
    async function converterCoordenadas() {
      const latitude = Number(params.latitude);
      const longitude = Number(params.longitude);
      if (!params.latitude || !params.longitude || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return;
      setLatitude(latitude);
      setLongitude(longitude);
      try {
        const local = await buscarEnderecoPorCoordenadas(latitude, longitude);
        if (local) {
          setEndereco(local.endereco);
          setBairro(local.bairro);
        }
      } catch (erro) {
        console.warn('Não foi possível converter as coordenadas em endereço:', erro);
      }
    }
    void converterCoordenadas();
  }, [params.latitude, params.longitude]);

  useFocusEffect(useCallback(() => {
    const local = consumirLocalSelecionado();
    if (!local) return;
    setLatitude(local.latitude);
    setLongitude(local.longitude);
    setEndereco(local.endereco);
    setBairro(local.bairro);
    setLocalSelecionado(true);
  }, []));

  function escolherLocalNoMapa() {
    router.push({
      pathname: '/mapa',
      params: {
        modoSelecao: 'true',
        focoLatitude: latitude === null ? '' : String(latitude),
        focoLongitude: longitude === null ? '' : String(longitude),
        logado: user ? 'true' : 'false',
        nome: user?.displayName ?? user?.email?.split('@')[0] ?? 'Visitante',
        email: user?.email ?? '',
      },
    });
  }

  async function selecionarFoto() {
    setErroEnvio(null);
    try {
      if (Platform.OS !== 'web') {
        const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permissao.granted) {
          setErroEnvio('Permita o acesso às fotos para anexar uma imagem ao reporte.');
          return;
        }
      }

      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      if (resultado.canceled) return;

      const imagemSelecionada = resultado.assets[0];
      if (imagemSelecionada.fileSize && imagemSelecionada.fileSize > 5 * 1024 * 1024) {
        setErroEnvio('A imagem deve ter no máximo 5 MB. Escolha outra foto.');
        return;
      }
      setFoto(imagemSelecionada);
    } catch (erro) {
      console.warn('Falha ao selecionar foto do reporte:', erro);
      setErroEnvio('Não foi possível abrir suas fotos. Tente novamente.');
    }
  }

  // Validamos os campos antes de gravar para não enviar reporte incompleto ou sem usuário autenticado.
  async function enviar() {
    setErroEnvio(null);
    if (!titulo.trim()) {
      const msg = 'Informe um título para o reporte.';
      setErroEnvio(msg);
      if (Platform.OS !== 'web') Alert.alert('Título obrigatório', msg);
      return;
    }
    if (carregandoAuth) return;
    if (!user) {
      setErroEnvio('Entre no aplicativo para enviar um reporte.');
      if (Platform.OS !== 'web') {
        Alert.alert('Login necessário', 'Entre no aplicativo para enviar um reporte.', [
          { text: 'Agora não', style: 'cancel' },
          { text: 'Entrar', onPress: () => router.push({ pathname: '/login', params: { origem: 'criacao_reporte' } }) },
        ]);
      } else {
        router.push({ pathname: '/login', params: { origem: 'criacao_reporte' } });
      }
      return;
    }

    if (!localSelecionado || latitude === null || longitude === null) {
      const msg = 'Escolha o local da ocorrência tocando no mapa.';
      setErroEnvio(msg);
      if (Platform.OS !== 'web') Alert.alert('Escolha o local', msg);
      return;
    }
    if (!endereco.trim()) {
      const msg = 'Informe o endereço da ocorrência.';
      setErroEnvio(msg);
      if (Platform.OS !== 'web') Alert.alert('Endereço necessário', msg);
      return;
    }

    setEnviando(true);
    try {
      await criarReporte({
        idNotificante: user.uid,
        titulo: titulo.trim(),
        descricao,
        tipo: 'Buraco',
        severidade,
        endereco,
        bairro,
        latitude,
        longitude,
        imagemUri: foto?.uri,
        imagemMimeType: foto?.mimeType,
      });

      const irParaMapa = () =>
        router.replace({
          pathname: '/mapa',
          params: {
            focoLatitude: String(latitude),
            focoLongitude: String(longitude),
            origem: 'criacao_reporte',
            logado: 'true',
            nome: user.displayName ?? user.email?.split('@')[0] ?? 'Usuário',
            email: user.email ?? '',
          },
        });

      if (Platform.OS === 'web') {
        irParaMapa();
      } else {
        Alert.alert('Reporte enviado', 'Obrigado por ajudar a cidade!', [{ text: 'OK', onPress: irParaMapa }]);
      }
    } catch (erro) {
      console.warn('Falha ao gravar reporte no Firebase:', erro);
      const mensagem = erro instanceof Error ? erro.message : 'Tente novamente em instantes.';
      const codigoErro = (erro as { code?: string })?.code ?? '';
      const erroDeImagem = mensagem.toLowerCase().includes('imagem') || mensagem.toLowerCase().includes('formato');
      const textoErro = erroDeImagem
        ? mensagem
        : codigoErro.startsWith('storage/')
          ? 'Não foi possível enviar a foto. Verifique sua conexão e tente novamente.'
          : 'Não foi possível enviar a ocorrência. Verifique sua conexão e tente novamente.';
      setErroEnvio(textoErro);
      if (Platform.OS !== 'web') Alert.alert('Não foi possível enviar', textoErro);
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

        <Text style={styles.section}>2. Foto do buraco (opcional)</Text>
        <TouchableOpacity style={styles.photoPicker} onPress={selecionarFoto} disabled={enviando} accessibilityRole="button">
          {foto ? (
            <Image source={{ uri: foto.uri }} style={styles.photoPreview} resizeMode="cover" />
          ) : (
            <View style={styles.photoEmpty}>
              <Ionicons name="camera-outline" size={30} color="#108245" />
              <Text style={styles.photoText}>Adicionar uma foto do buraco</Text>
            </View>
          )}
          {foto ? <View style={styles.photoOverlay}><Text style={styles.photoOverlayText}>Toque para trocar a foto</Text></View> : null}
        </TouchableOpacity>
        {foto ? (
          <TouchableOpacity style={styles.removePhoto} onPress={() => setFoto(null)} disabled={enviando}>
            <Text style={styles.removePhotoText}>Remover foto</Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.small}>JPG, PNG, WebP ou HEIC • até 5 MB</Text>
        )}

        <Text style={styles.section}>3. Localização</Text>
        <View style={styles.field}>
          <Ionicons name="location-outline" size={20} color="#8a93a1" />
          <TextInput
            style={styles.addressInput}
            value={endereco}
            onChangeText={(texto) => {
              setEndereco(texto);
              if (erroEnvio) setErroEnvio(null);
            }}
            placeholder="Endereço do local escolhido"
            autoCorrect={false}
          />
        </View>
        <TouchableOpacity style={styles.locateButton} onPress={escolherLocalNoMapa} disabled={enviando}>
          <Ionicons name="map-outline" size={18} color="#108245" />
          <Text style={styles.locateButtonText}>{localSelecionado ? 'Alterar local no mapa' : 'Escolher local no mapa'}</Text>
        </TouchableOpacity>

        <Text style={styles.section}>4. Tamanho do buraco</Text>
        <View style={styles.row}>
          {TAMANHOS.map((item) => (
            <TouchableOpacity key={item} onPress={() => setSeveridade(item)} style={[styles.pill, severidade === item && styles.pillActive]}>
              <Text style={[styles.pillText, severidade === item && styles.pillTextActive]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.section}>5. Descrição (opcional)</Text>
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
        {erroEnvio ? <Text style={styles.errorText}>{erroEnvio}</Text> : null}
      </ScrollView>
      <BottomNav active="Ocorrência" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' },
  body: { padding: 16, gap: 10, paddingBottom: 24 },
  section: { fontSize: 11, textTransform: 'uppercase', fontWeight: '800', color: '#5b6472', marginTop: 4 },
  input: { minHeight: 48, backgroundColor: '#fff', borderWidth: 1, borderColor: '#d7dce2', borderRadius: 14, paddingHorizontal: 12, color: '#161a20' },
  photoPicker: { height: 190, borderRadius: 18, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#a9ddbc', backgroundColor: '#eef7f1', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  photoEmpty: { alignItems: 'center', justifyContent: 'center', padding: 12 },
  photoPreview: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: '100%', height: '100%' },
  photoOverlay: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 10, backgroundColor: '#0009', alignItems: 'center' },
  photoOverlayText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  photoText: { color: '#108245', fontWeight: '800', marginTop: 7, fontSize: 12 },
  removePhoto: { alignSelf: 'flex-end', paddingVertical: 5, paddingHorizontal: 3 },
  removePhotoText: { color: '#b42318', fontSize: 12, fontWeight: '700' },
  small: { color: '#8a93a1', fontSize: 10, marginTop: 3, textAlign: 'center' },
  field: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#d7dce2', borderRadius: 14, padding: 12 },
  addressInput: { color: '#161a20', flex: 1, minHeight: 26 },
  locateButton: { minHeight: 44, borderWidth: 1, borderColor: '#a9ddbc', borderRadius: 12, backgroundColor: '#eef7f1', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  locateButtonText: { color: '#108245', fontWeight: '800', fontSize: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  pill: { paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: '#d7dce2', backgroundColor: '#fff', borderRadius: 20, alignItems: 'center' },
  pillActive: { backgroundColor: '#e2f5ea', borderColor: '#108245' },
  pillText: { color: '#5b6472', fontWeight: '700', fontSize: 12 },
  pillTextActive: { color: '#108245' },
  textarea: { minHeight: 96, backgroundColor: '#fff', borderWidth: 1, borderColor: '#d7dce2', borderRadius: 14, padding: 12, color: '#161a20' },
  button: { backgroundColor: '#108245', borderRadius: 14, padding: 15, alignItems: 'center', marginTop: 6, minHeight: 50, justifyContent: 'center' },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontWeight: '800' },
  errorText: { color: '#b42318', fontSize: 12, fontWeight: '600', textAlign: 'center', marginTop: 4 },
});
