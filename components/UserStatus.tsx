import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

/**
 * O status do usuário vem dos parâmetros da URL.
 * Ex.: /mapa?logado=true&nome=Rafael
 * Isso deixa visível, em todas as telas, o conceito pedido na atividade.
 */
export default function UserStatus() {
  const { logado, nome } = useLocalSearchParams<{ logado?: string; nome?: string }>();
  const estaLogado = logado === 'true';
  const nomeUsuario = nome || 'Usuário';

  return (
    <View style={[styles.container, estaLogado ? styles.online : styles.offline]}>
      <View style={[styles.dot, { backgroundColor: estaLogado ? '#108245' : '#d03b3b' }]} />
      <Text
        style={[styles.text, { color: estaLogado ? '#0c6b38' : '#a62929' }]}
        numberOfLines={1}
      >
        {estaLogado ? `Usuário logado: ${nomeUsuario}` : 'Usuário não logado'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginHorizontal: 16,
    marginTop: 8,
    borderWidth: 1,
  },
  online: { backgroundColor: '#e2f5ea', borderColor: '#a9ddbc' },
  offline: { backgroundColor: '#fbe8e8', borderColor: '#efb8b8' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  text: { fontSize: 12, fontWeight: '700', flexShrink: 1 },
});
