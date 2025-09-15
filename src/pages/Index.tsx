import React from 'react';
import WineCostCalculator from '@/components/WineCostCalculator';
import { AppProvider } from '@/contexts/AppContext';

interface IndexProps {
  user: any;
  onLogout: () => void;
}

const Index: React.FC<IndexProps> = ({ user, onLogout }) => {
  return (
    <AppProvider>
      <div className="min-h-screen bg-background">
        <WineCostCalculator user={user} onLogout={onLogout} />
      </div>
    </AppProvider>
  );
};

export default Index;