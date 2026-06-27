import React, { useEffect } from 'react';
import { AppRouter } from './router';
import { useAuth } from './hooks/useAuth';

export const App: React.FC = () => {
  const { refreshMe } = useAuth();

  useEffect(() => {
    // Check if the user is already authenticated on boot
    refreshMe();
  }, []);

  return <AppRouter />;
};

export default App;
