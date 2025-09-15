import React, { createContext, useContext, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { toast } from '@/components/ui/use-toast';

interface VarietalEntry {
  id: string;
  varietal: string;
  acres: number;
  yieldPerAcre: number;
  gallonsPerTon: number;
}

interface EstateWineEntry {
  id: string;
  year: number;
  varietals: VarietalEntry[];
  vineyardMaintenanceCost: number;
  harvestCost: number;
  processingCost: number;
  totalCost: number;
  totalGallons: number;
  costPerGallon: number;
}

interface GrapeEntry {
  id: string;
  year: number;
  varietal: string;
  appellation?: string;
  seller?: string;
  source: 'estate' | 'purchased';
  tons?: number;
  gallons?: number;
  cost: number;
  costPerGallon: number;
}

interface AppContextType {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  estateWines: EstateWineEntry[];
  grapes: GrapeEntry[];
  setEstateWines: (wines: EstateWineEntry[]) => void;
  setGrapes: (grapes: GrapeEntry[]) => void;
  getAvailableWineOptions: () => Array<{
    id: string;
    label: string;
    year: number;
    varietal: string;
    costPerGallon: number;
    source: 'estate' | 'purchased';
    appellation?: string;
    seller?: string;
  }>;
}

const defaultAppContext: AppContextType = {
  sidebarOpen: false,
  toggleSidebar: () => {},
  estateWines: [],
  grapes: [],
  setEstateWines: () => {},
  setGrapes: () => {},
  getAvailableWineOptions: () => [],
};

const AppContext = createContext<AppContextType>(defaultAppContext);

export const useAppContext = () => useContext(AppContext);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [estateWines, setEstateWines] = useState<EstateWineEntry[]>([]);
  const [grapes, setGrapes] = useState<GrapeEntry[]>([]);

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  const getAvailableWineOptions = () => {
    const options: Array<{
      id: string;
      label: string;
      year: number;
      varietal: string;
      costPerGallon: number;
      source: 'estate' | 'purchased';
      appellation?: string;
      seller?: string;
    }> = [];

    // Add estate wine options (flatten varietals)
    estateWines.forEach(wine => {
      wine.varietals.forEach(varietal => {
        options.push({
          id: `estate-${wine.id}-${varietal.id}`,
          label: `${wine.year} ${varietal.varietal} (Estate) - $${wine.costPerGallon.toFixed(2)}/gal`,
          year: wine.year,
          varietal: varietal.varietal,
          costPerGallon: wine.costPerGallon,
          source: 'estate'
        });
      });
    });

    // Add purchased grape options
    grapes.filter(grape => grape.source === 'purchased').forEach(grape => {
      const sellerInfo = grape.seller ? ` (${grape.seller})` : '';
      options.push({
        id: grape.id,
        label: `${grape.year} ${grape.varietal} (${grape.appellation || 'Purchased'})${sellerInfo} - $${grape.costPerGallon.toFixed(2)}/gal`,
        year: grape.year,
        varietal: grape.varietal,
        costPerGallon: grape.costPerGallon,
        source: 'purchased',
        appellation: grape.appellation,
        seller: grape.seller
      });
    });

    return options.sort((a, b) => b.year - a.year || a.varietal.localeCompare(b.varietal));
  };

  return (
    <AppContext.Provider
      value={{
        sidebarOpen,
        toggleSidebar,
        estateWines,
        grapes,
        setEstateWines,
        setGrapes,
        getAvailableWineOptions,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};