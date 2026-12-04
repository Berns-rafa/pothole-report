import AppHeader from '@/components/AppHeader';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Prefeitura() {
  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <AppHeader title="Sou da prefeitura" back />
      <View style={styles.content}>
        <TouchableOpacity
          style={styles.disabledButton}
          disabled
          accessibilityRole="button"
          accessibilityState={{ disabled: true }}
        >
          <Text style={styles.buttonText}>Atualizações em breve</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f8fa' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  disabledButton: { minHeight: 50, width: '100%', maxWidth: 360, borderRadius: 14, backgroundColor: '#e2e8e4', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  buttonText: { color: '#68736c', fontSize: 14, fontWeight: '800' },
});
