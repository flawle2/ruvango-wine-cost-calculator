import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, Edit } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { supabase } from '@/lib/supabase';

interface GrapeEntry {
  id: string;
  year: number;
  varietal: string;
  appellation: string;
  seller: string;
  tonsPurchased: number;
  gallonsPerTon: number;
  costPerTon: number;
  totalGallons: number;
  costPerGallon: number;
  totalCost: number;
}

const GrapeCalculator: React.FC = () => {
  const { grapes, setGrapes } = useAppContext();
  const [newEntry, setNewEntry] = useState<Partial<GrapeEntry>>({
    year: new Date().getFullYear(),
    varietal: '',
    appellation: '',
    seller: '',
    tonsPurchased: 0,
    gallonsPerTon: 150,
    costPerTon: 0
  });

  const varietals = ['Chardonnay', 'Rose', 'Cabernet Sauvignon', 'Pinot Noir', 'Cabernet Franc', 'Syrah', 'Merlot', 'Zinfandel', 'Sauvignon Blanc'];
  const appellations = ['Atlas Peak', 'Spring Mountain', 'Howell Mountain', 'Mount Veeder', 'Diamond Mountain', 'Pritchard Hill', 'Stags Leap District', 'Oakville', 'Rutherford', 'St. Helena', 'Calistoga', 'Yountville', 'Carneros', 'Coombsville', 'Oak Knoll District', 'Chiles Valley', 'Wild Horse Valley', 'Sonoma County', 'Russian River Valley', 'Alexander Valley', 'Dry Creek Valley', 'Knights Valley', 'Bennett Valley', 'Chalk Hill', 'Green Valley', 'Rockpile', 'Moon Mountain District', 'Fort Ross-Seaview', 'Sonoma Coast', 'Sonoma Mountain', 'Los Carneros', 'Petaluma Gap', 'West Sonoma Coast', 'Pine Mountain-Cloverdale Peak', 'Fountaingrove District', 'Central Coast', 'Paso Robles', 'Santa Barbara County', 'Santa Ynez Valley', 'Sta. Rita Hills', 'Ballard Canyon', 'Happy Canyon', 'Los Olivos District', 'Santa Maria Valley', 'Arroyo Grande Valley', 'Edna Valley', 'York Mountain', 'San Luis Obispo', 'Other'];

  const saveToDatabase = async (entry: GrapeEntry) => {
    try {
      const { error } = await supabase.from('grape_purchase_entries').insert({
        year: entry.year,
        varietal: entry.varietal,
        appellation: entry.appellation,
        tons_purchased: entry.tonsPurchased,
        gallons_per_ton: entry.gallonsPerTon,
        cost_per_ton: entry.costPerTon,
        total_gallons: entry.totalGallons,
        cost_per_gallon: entry.costPerGallon,
        total_cost: entry.totalCost,
        seller: entry.seller,
        price_per_ton: entry.costPerTon
      });
      
      if (error) {
        console.error('Error saving to database:', error);
        throw error;
      }
    } catch (error) {
      console.error('Error saving grape purchase:', error);
      throw error;
    }
  };

  const addGrapeEntry = async () => {
    if (newEntry.varietal && newEntry.appellation && newEntry.seller && newEntry.tonsPurchased && newEntry.costPerTon) {
      const totalGallons = newEntry.tonsPurchased * (newEntry.gallonsPerTon || 150);
      const costPerGallon = newEntry.costPerTon / (newEntry.gallonsPerTon || 150);
      const totalCost = newEntry.tonsPurchased * newEntry.costPerTon;
      
      const entry: GrapeEntry = {
        ...newEntry as GrapeEntry,
        id: Date.now().toString(),
        totalGallons,
        costPerGallon,
        totalCost
      };
      
      try {
        await saveToDatabase(entry);
        
        const grapeForContext = {
          id: entry.id,
          year: entry.year,
          varietal: entry.varietal,
          appellation: entry.appellation,
          seller: entry.seller,
          source: 'purchased' as const,
          tons: entry.tonsPurchased,
          gallons: entry.totalGallons,
          cost: entry.totalCost,
          costPerGallon: entry.costPerGallon
        };
        
        setGrapes([...(grapes || []), grapeForContext]);
        
        setNewEntry({
          year: new Date().getFullYear(),
          varietal: '',
          appellation: '',
          seller: '',
          tonsPurchased: 0,
          gallonsPerTon: 150,
          costPerTon: 0
        });
      } catch (error) {
        console.error('Error adding grape entry:', error);
      }
    }
  };

  const deleteGrapeEntry = (id: string) => {
    const updatedGrapes = (grapes || []).filter(grape => grape.id !== id);
    setGrapes(updatedGrapes);
  };

  const purchasedGrapes = (grapes || []).filter(g => g.source === 'purchased');

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add Grape Purchase Entry</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Year</Label>
              <Input
                type="number"
                value={newEntry.year || ''}
                onChange={(e) => setNewEntry({...newEntry, year: parseInt(e.target.value)})}
              />
            </div>
            <div>
              <Label>Varietal</Label>
              <Select value={newEntry.varietal} onValueChange={(value) => setNewEntry({...newEntry, varietal: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select varietal" />
                </SelectTrigger>
                <SelectContent>
                  {varietals.map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Appellation</Label>
              <Select value={newEntry.appellation} onValueChange={(value) => setNewEntry({...newEntry, appellation: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select appellation" />
                </SelectTrigger>
                <SelectContent>
                  {appellations.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Seller</Label>
              <Input
                type="text"
                placeholder="Enter seller name"
                value={newEntry.seller || ''}
                onChange={(e) => setNewEntry({...newEntry, seller: e.target.value})}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Tons Purchased</Label>
              <Input
                type="number"
                step="0.1"
                value={newEntry.tonsPurchased || ''}
                onChange={(e) => setNewEntry({...newEntry, tonsPurchased: parseFloat(e.target.value)})}
              />
            </div>
            <div>
              <Label>Gallons per Ton</Label>
              <Input
                type="number"
                value={newEntry.gallonsPerTon || ''}
                onChange={(e) => setNewEntry({...newEntry, gallonsPerTon: parseInt(e.target.value)})}
              />
            </div>
            <div>
              <Label>Purchase Cost per Ton ($)</Label>
              <Input
                type="number"
                step="0.01"
                value={newEntry.costPerTon || ''}
                onChange={(e) => setNewEntry({...newEntry, costPerTon: parseFloat(e.target.value)})}
              />
            </div>
          </div>
          
          {newEntry.tonsPurchased && newEntry.gallonsPerTon && newEntry.costPerTon && (
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="text-sm font-medium text-blue-800">
                Total Gallons: {(newEntry.tonsPurchased * newEntry.gallonsPerTon).toFixed(0)}
              </div>
              <div className="text-sm text-blue-600">
                Cost per Gallon: ${(newEntry.costPerTon / newEntry.gallonsPerTon).toFixed(2)}
              </div>
              <div className="text-sm text-blue-600">
                Total Cost: ${(newEntry.tonsPurchased * newEntry.costPerTon).toFixed(2)}
              </div>
            </div>
          )}
          
          <Button onClick={addGrapeEntry} disabled={!newEntry.varietal || !newEntry.appellation || !newEntry.seller || !newEntry.tonsPurchased || !newEntry.costPerTon}>
            Add Grape Purchase Entry
          </Button>
        </CardContent>
      </Card>

      {purchasedGrapes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Grape Purchase History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {purchasedGrapes.map(entry => (
                <div key={entry.id} className="border p-4 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="font-bold text-lg">{entry.year} {entry.varietal}</span>
                      <div className="text-sm text-gray-600">{entry.appellation}</div>
                      <div className="text-sm text-blue-600 font-medium">Seller: {entry.seller || 'N/A'}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <div className="font-bold text-green-600 text-lg">${(entry.costPerGallon || 0).toFixed(2)}/gallon</div>
                        <div className="text-sm text-gray-600">Total: ${(entry.cost || 0).toFixed(2)}</div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-blue-600 hover:text-blue-700"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteGrapeEntry(entry.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600">
                    {(entry.tons || 0)} tons • {(entry.gallons || 0)} gallons
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default GrapeCalculator;