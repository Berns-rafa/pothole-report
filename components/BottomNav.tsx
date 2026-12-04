import { useAuth } from '@/hooks/use-auth';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const items = [
  { label: 'Mapa', icon: 'map-outline' as const, path: '/mapa' as const },
  { label: 'Ocorrência', icon: 'add-circle-outline' as const, path: '/criacao_reporte' as const },
  { label: 'Histórico', icon: 'time-outline' as const, path: '/historico' as const },
  { label: 'Perfil', icon: 'person-outline' as const, path: '/perfil' as const },
];

export default function BottomNav({ active }: { active: 'Mapa' | 'Ocorrência' | 'Histórico' | 'Perfil' }) {
  const { user } = useAuth();

  function navegar(path: '/mapa' | '/criacao_reporte' | '/historico' | '/perfil') {
    router.push({
      pathname: path,
      params: {
        logado: user ? 'true' : 'false',
        nome: user?.displayName ?? 'Visitante',
        email: user?.email ?? '',
        uid: user?.uid ?? '',
        origem: 'menu-inferior',
      },
    });
  }

  return (
    <View style={styles.bar}>
      {items.map((item) => (
        <TouchableOpacity key={item.label} style={styles.item} onPress={() => navegar(item.path)}>
          <Ionicons name={item.icon} size={22} color={active === item.label ? '#108245' : '#8a93a1'} />
          <Text style={[styles.label, active === item.label && styles.active]}>{item.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 68, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#d7dce2', flexDirection: 'row' },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  label: { fontSize: 10, fontWeight: '600', color: '#8a93a1' },
  active: { color: '#108245' },
});
