import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { ShadowingView } from './components/ShadowingView';
import { VocabularyView } from './components/VocabularyView';
import { StoriesView } from './components/StoriesView';
import { AdminConsoleView } from './components/AdminConsoleView';

function ActiveScreen() {
  const { route } = useApp();

  switch (route) {
    case 'shadowing':
      return <ShadowingView />;
    case 'vocabulary':
      return <VocabularyView />;
    case 'stories':
      return <StoriesView />;
    case 'admin':
      return <AdminConsoleView />;
    case 'dashboard':
    default:
      return <DashboardView />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <AppShell>
        <ActiveScreen />
      </AppShell>
    </AppProvider>
  );
}
