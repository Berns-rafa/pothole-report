import { StyleSheet, Text, View } from 'react-native';

/** Indica explicitamente que o mapa está sendo usado como visitante. */
export default function UserStatus() {
  return (
    <View style={[styles.container, styles.offline]}>
      <View style={styles.dot} />
      <Text style={styles.text} numberOfLines={1}>Usuário não logado • acesso como visitante</Text>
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
  offline: { backgroundColor: '#fbe8e8', borderColor: '#efb8b8' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#d03b3b' },
  text: { fontSize: 12, fontWeight: '700', flexShrink: 1 },
});
