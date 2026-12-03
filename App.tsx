import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/hooks/useAuth';
import { TasksProvider } from './src/hooks/useTasks';
import { RootTabs } from './src/navigation/RootTabs';
import { AuthScreen } from './src/screens/AuthScreen';
import { colors } from './src/theme';

function Gate() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!session) return <AuthScreen />;

  // key = id do usuário: se trocar de conta, as tarefas são recarregadas.
  return (
    <TasksProvider key={session.user.id}>
      <RootTabs />
    </TasksProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
          <Gate />
          <StatusBar style="dark" />
        </SafeAreaView>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
