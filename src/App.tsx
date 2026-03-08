import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { MainContent } from './components/MainContent';
import { Footer } from './components/Footer';
import { NotificationSettings } from './components/NotificationSettings';
import { registerServiceWorker } from './services/notificationService';

function App() {
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    registerServiceWorker();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header onOpenSettings={() => setSettingsOpen(true)} />
      <MainContent />
      <Footer />
      <NotificationSettings
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}

export default App;
