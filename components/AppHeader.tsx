import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import UserStatus from './UserStatus';

export default function AppHeader({
  title,
  back = false,
  showGuestStatus = false,
}: {
  title: string;
  back?: boolean;
  showGuestStatus?: boolean;
}) {
  return (
    <>
      <View style={styles.header}>
        <View style={styles.sideSlot}>
          {back ? (
            <TouchableOpacity onPress={() => router.back()} style={styles.iconButton} accessibilityLabel="Voltar">
              <Ionicons name="chevron-back" size={24} color="#161a20" />
            </TouchableOpacity>
          ) : null}
        </View>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <View style={styles.sideSlot} />
      </View>
      {showGuestStatus ? <UserStatus /> : null}
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 56,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#d7dce2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    gap: 8,
  },
  sideSlot: { width: 72, justifyContent: 'center', alignItems: 'flex-start' },
  title: { flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '800', color: '#161a20' },
  iconButton: { width: 40, height: 40, alignItems: 'flex-start', justifyContent: 'center' },
});
