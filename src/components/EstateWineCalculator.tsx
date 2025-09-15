import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppContext } from '@/contexts/AppContext';
import { supabase } from '@/lib/supabase';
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

const EstateWineCalculator: React.FC = () => {
  const { estateWines, setEstateWines } = useAppContext();
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [varietals, setVarietals] = useState<VarietalEntry[]>([
    { id: '1', varietal: 'Chardonnay', acres: 0, yieldPerAcre: 3, gallonsPerTon: 150 }
  ]);
  const [vineyardMaintenanceCost, setVineyardMaintenanceCost] = useState(0);
  const [harvestCost, setHarvestCost] = useState(0);
  const [processingCost, setProcessingCost] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableVarietals = [
    'Chardonnay', 'Rose', 'Cabernet Sauvignon', 'Pinot Noir',
    'Cabernet Franc', 'Syrah', 'Merlot', 'Zinfandel', 'Sauvignon Blanc'
  ];

  const addVarietal = () => {
    const newVarietal: VarietalEntry = {
      id: Date.now().toString(),
      varietal: 'Chardonnay',
      acres: 0,
      yieldPerAcre: 3,
      gallonsPerTon: 150
    };
    setVarietals([...varietals, newVarietal]);
  };

  const updateVarietal = (id: string, field: keyof VarietalEntry, value: any) => {
    setVarietals(varietals.map(v => v.id === id ? { ...v, [field]: value } : v));
  };

  const removeVarietal = (id: string) => {
    if (varietals.length > 1) {
      setVarietals(varietals.filter(v => v.id !== id));
    }
  };

  const calculateTotals = () => {
    const totalGallons = varietals.reduce((sum, v) => {
      const tons = v.acres * v.yieldPerAcre;
      return sum + (tons * v.gallonsPerTon);
    }, 0);
    
    const totalCost = vineyardMaintenanceCost + harvestCost + processingCost;
    const costPerGallon = totalGallons > 0 ? totalCost / totalGallons : 0;
    
    return { totalGallons, totalCost, costPerGallon };
  };

  const saveToDatabase = async (wine: EstateWineEntry) => {
    try {
      const insertPromises = wine.varietals.map(async (varietal) => {
        const gallonsProduced = varietal.acres * varietal.yieldPerAcre * varietal.gallonsPerTon;
        const totalYield = varietal.acres * varietal.yieldPerAcre;
        
        const { error } = await supabase.from('estate_wine_entries').insert({
          year: wine.year,
          varietal: varietal.varietal,
          appellation: 'Estate', // Provide default value
          acres: varietal.acres,
          tons_per_acre: varietal.yieldPerAcre, // Map to correct column
          gallons_per_ton: varietal.gallonsPerTon,
          vineyard_cost: wine.vineyardMaintenanceCost,
          harvest_cost: wine.harvestCost,
          processing_cost: wine.processingCost,
          total_gallons: gallonsProduced, // Map to correct column
          cost_per_gallon: wine.costPerGallon, // Map to correct column
          gallons_produced: gallonsProduced,
          yield_tons_per_acre: varietal.yieldPerAcre,
          total_yield: totalYield,
          estate_wine_cost: wine.costPerGallon,
          total_cost: wine.totalCost
        });
        
        if (error) throw error;
      });
      
      await Promise.all(insertPromises);
      return true;
    } catch (error) {
      console.error('Error saving to database:', error);
      throw error;
    }
  };

  const addEstateWine = async () => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    
    try {
      const { totalGallons, totalCost, costPerGallon } = calculateTotals();
      
      if (totalGallons === 0) {
        toast({
          title: "Error",
          description: "Please enter valid acres and yield data.",
          variant: "destructive"
        });
        return;
      }
      
      const wine: EstateWineEntry = {
        id: Date.now().toString(),
        year: currentYear,
        varietals: [...varietals],
        vineyardMaintenanceCost,
        harvestCost,
        processingCost,
        totalCost,
        totalGallons,
        costPerGallon
      };
      
      await saveToDatabase(wine);
      
      const updatedWines = [...(estateWines || []), wine];
      setEstateWines(updatedWines);
      
      setVarietals([{ id: Date.now().toString(), varietal: 'Chardonnay', acres: 0, yieldPerAcre: 3, gallonsPerTon: 150 }]);
      setVineyardMaintenanceCost(0);
      setHarvestCost(0);
      setProcessingCost(0);
      
      toast({
        title: "Success",
        description: "Estate wine entry saved successfully!"
      });
      
    } catch (error) {
      console.error('Error adding estate wine:', error);
      toast({
        title: "Error",
        description: "Failed to save estate wine entry. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const { totalGallons, totalCost, costPerGallon } = calculateTotals();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Estate Wine Cost Calculator</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Year</Label>
            <Input
              type="number"
              value={currentYear}
              onChange={(e) => setCurrentYear(parseInt(e.target.value))}
              className="w-32"
            />
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label className="text-lg font-semibold">Varietals</Label>
              <Button onClick={addVarietal} size="sm">Add Varietal</Button>
            </div>
            
            {varietals && varietals.map((varietal, index) => (
              <div key={varietal.id} className="border p-4 rounded-lg space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Varietal {index + 1}</span>
                  {varietals.length > 1 && (
                    <Button onClick={() => removeVarietal(varietal.id)} size="sm" variant="destructive">Remove</Button>
                  )}
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <Label>Type</Label>
                    <Select value={varietal.varietal} onValueChange={(value) => updateVarietal(varietal.id, 'varietal', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {availableVarietals.map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Acres</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={varietal.acres}
                      onChange={(e) => updateVarietal(varietal.id, 'acres', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <Label>Yield (Tons/Acre)</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={varietal.yieldPerAcre}
                      onChange={(e) => updateVarietal(varietal.id, 'yieldPerAcre', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <Label>Gallons/Ton</Label>
                    <Input
                      type="number"
                      value={varietal.gallonsPerTon}
                      onChange={(e) => updateVarietal(varietal.id, 'gallonsPerTon', parseInt(e.target.value) || 0)}
                    />
                  </div>
                </div>
                
                <div className="text-sm text-gray-600">
                  <div className="font-semibold text-blue-600">Total Yield: {(varietal.acres * varietal.yieldPerAcre).toFixed(1)} tons</div>
                  <div>Total Gallons: {(varietal.acres * varietal.yieldPerAcre * varietal.gallonsPerTon).toFixed(0)}</div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Vineyard Maintenance ($)</Label>
              <Input
                type="number"
                step="0.01"
                value={vineyardMaintenanceCost}
                onChange={(e) => setVineyardMaintenanceCost(parseFloat(e.target.value) || 0)}
              />
            </div>
            <div>
              <Label>Harvest Cost ($)</Label>
              <Input
                type="number"
                step="0.01"
                value={harvestCost}
                onChange={(e) => setHarvestCost(parseFloat(e.target.value) || 0)}
              />
            </div>
            <div>
              <Label>Processing Cost ($)</Label>
              <Input
                type="number"
                step="0.01"
                value={processingCost}
                onChange={(e) => setProcessingCost(parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded">
            <div>
              <Label className="text-sm font-medium">Total Gallons</Label>
              <div className="text-lg font-bold">{totalGallons.toFixed(0)}</div>
            </div>
            <div>
              <Label className="text-sm font-medium">Total Cost</Label>
              <div className="text-lg font-bold">${totalCost.toFixed(2)}</div>
            </div>
            <div>
              <Label className="text-sm font-medium">Estate Wine Cost/Gallon</Label>
              <div className="text-lg font-bold text-green-600">${costPerGallon.toFixed(2)}</div>
            </div>
          </div>
          
          <Button 
            onClick={addEstateWine} 
            className="w-full" 
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : 'Add Estate Wine Entry'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default EstateWineCalculator;