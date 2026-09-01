import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import UserStatus from './UserStatus';

export default function AppHeader({ title, back = false }: { title: string; back?: boolean }) {
  return (
    <>
      <View style={styles.header}>
        {back ? (
          <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
            <Ionicons name="chevron-back" size={24} color="#161a20" />
          </TouchableOpacity>
        ) : <View style={styles.spacer} />}
        <Text style={styles.title}>{title}</Text>
        <View style={styles.spacer} />
      </View>
      <UserStatus />
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 54,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#d7dce2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  title: { fontSize: 16, fontWeight: '800', color: '#161a20' },
  iconButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  spacer: { width: 40 },
});
