import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2 } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { supabase } from '@/lib/supabase';

interface BottlingEntry {
  id: string;
  year: number;
  varietal: string;
  wineSource: string;
  bottleCount: number;
  bottleCost: number;
  labelCost: number;
  corkCost: number;
  capsuleCost: number;
  bottlingServiceCost: number;
  productionLaborCost: number;
  juiceWineCostPerBottle: number;
  totalCostPerBottle: number;
}

const BottlingCalculator: React.FC = () => {
  const { getAvailableWineOptions } = useAppContext();
  const [bottlings, setBottlings] = useState<BottlingEntry[]>([]);
  const [newBottling, setNewBottling] = useState<Partial<BottlingEntry>>({
    year: new Date().getFullYear(),
    varietal: '',
    wineSource: '',
    bottleCount: 0,
    bottleCost: 0,
    labelCost: 0,
    corkCost: 0,
    capsuleCost: 0,
    bottlingServiceCost: 0,
    productionLaborCost: 0,
    juiceWineCostPerBottle: 0
  });

  const wineOptions = getAvailableWineOptions() || [];
  const bottlesPerGallon = 5.047;

  const saveToDatabase = async (bottling: BottlingEntry) => {
    try {
      await supabase.from('bottle_pricing_entries').insert({
        year: bottling.year,
        varietal: bottling.varietal,
        wine_source: bottling.wineSource,
        bottle_count: bottling.bottleCount,
        bottle_cost: bottling.bottleCost,
        label_cost: bottling.labelCost,
        cork_cost: bottling.corkCost,
        capsule_cost: bottling.capsuleCost,
        bottling_service_cost: bottling.bottlingServiceCost,
        production_labor_cost: bottling.productionLaborCost,
        juice_wine_cost_per_bottle: bottling.juiceWineCostPerBottle,
        total_cost_per_bottle: bottling.totalCostPerBottle,
        total_cost: bottling.totalCostPerBottle * bottling.bottleCount
      });
    } catch (error) {
      console.error('Error saving to database:', error);
    }
  };

  const handleWineSourceChange = (wineSourceId: string) => {
    const selectedWine = wineOptions.find(w => w.id === wineSourceId);
    if (selectedWine) {
      const juiceWineCostPerBottle = selectedWine.costPerGallon / bottlesPerGallon;
      setNewBottling({
        ...newBottling,
        wineSource: wineSourceId,
        varietal: selectedWine.varietal,
        year: selectedWine.year,
        juiceWineCostPerBottle
      });
    }
  };

  const addBottling = async () => {
    if (newBottling.wineSource && newBottling.bottleCount && newBottling.bottleCount > 0) {
      const totalCostPerBottle = (
        (newBottling.bottleCost || 0) +
        (newBottling.labelCost || 0) +
        (newBottling.corkCost || 0) +
        (newBottling.capsuleCost || 0) +
        (newBottling.bottlingServiceCost || 0) +
        (newBottling.productionLaborCost || 0) +
        (newBottling.juiceWineCostPerBottle || 0)
      );

      const bottling = {
        ...newBottling as BottlingEntry,
        id: Date.now().toString(),
        totalCostPerBottle
      };

      setBottlings([...(bottlings || []), bottling]);
      await saveToDatabase(bottling);
      
      setNewBottling({
        year: new Date().getFullYear(),
        varietal: '',
        wineSource: '',
        bottleCount: 0,
        bottleCost: 0,
        labelCost: 0,
        corkCost: 0,
        capsuleCost: 0,
        bottlingServiceCost: 0,
        productionLaborCost: 0,
        juiceWineCostPerBottle: 0
      });
    }
  };

  const deleteBottling = (id: string) => {
    setBottlings(bottlings.filter(b => b.id !== id));
  };

  const calculateTotalCost = (bottling: BottlingEntry) => {
    return bottling.totalCostPerBottle * bottling.bottleCount;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add Bottle Pricing Entry</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="wineSource">Wine Source</Label>
            <Select value={newBottling.wineSource} onValueChange={handleWineSourceChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select wine source" />
              </SelectTrigger>
              <SelectContent>
                {wineOptions.map(option => (
                  <SelectItem key={option.id} value={option.id}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {newBottling.wineSource && (
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="text-sm font-medium text-blue-800">
                Selected: {newBottling.year} {newBottling.varietal}
              </div>
              <div className="text-sm text-blue-600">
                Juice/Wine Cost: ${newBottling.juiceWineCostPerBottle?.toFixed(3)}/bottle
              </div>
            </div>
          )}

          <div>
            <Label htmlFor="bottleCount">Number of Bottles</Label>
            <Input
              id="bottleCount"
              type="number"
              value={newBottling.bottleCount || ''}
              onChange={(e) => setNewBottling({...newBottling, bottleCount: parseInt(e.target.value)})}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="bottleCost">Bottle Cost ($)</Label>
              <Input
                id="bottleCost"
                type="number"
                step="0.01"
                value={newBottling.bottleCost || ''}
                onChange={(e) => setNewBottling({...newBottling, bottleCost: parseFloat(e.target.value)})}
              />
            </div>
            <div>
              <Label htmlFor="labelCost">Label Cost ($)</Label>
              <Input
                id="labelCost"
                type="number"
                step="0.01"
                value={newBottling.labelCost || ''}
                onChange={(e) => setNewBottling({...newBottling, labelCost: parseFloat(e.target.value)})}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="corkCost">Cork Cost ($)</Label>
              <Input
                id="corkCost"
                type="number"
                step="0.01"
                value={newBottling.corkCost || ''}
                onChange={(e) => setNewBottling({...newBottling, corkCost: parseFloat(e.target.value)})}
              />
            </div>
            <div>
              <Label htmlFor="capsuleCost">Capsule Cost ($)</Label>
              <Input
                id="capsuleCost"
                type="number"
                step="0.01"
                value={newBottling.capsuleCost || ''}
                onChange={(e) => setNewBottling({...newBottling, capsuleCost: parseFloat(e.target.value)})}
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="bottlingServiceCost">Bottling Service Cost ($)</Label>
            <Input
              id="bottlingServiceCost"
              type="number"
              step="0.01"
              value={newBottling.bottlingServiceCost || ''}
              onChange={(e) => setNewBottling({...newBottling, bottlingServiceCost: parseFloat(e.target.value)})}
            />
          </div>
          
          <div>
            <Label htmlFor="productionLaborCost">Production Labor Cost per Bottle ($)</Label>
            <Input
              id="productionLaborCost"
              type="number"
              step="0.01"
              value={newBottling.productionLaborCost || ''}
              onChange={(e) => setNewBottling({...newBottling, productionLaborCost: parseFloat(e.target.value)})}
              placeholder="Enter labor cost per bottle"
            />
          </div>
          
          <Button onClick={addBottling} disabled={!newBottling.wineSource || !newBottling.bottleCount}>Add Bottle Pricing Entry</Button>
        </CardContent>
      </Card>

      {bottlings && bottlings.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Bottle Pricing Costs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {bottlings.map(bottling => (
                <div key={bottling.id} className="border p-4 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="font-bold text-lg">{bottling.year} {bottling.varietal}</span>
                      <div className="text-sm text-gray-600">{bottling.bottleCount} bottles</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <div className="font-bold text-green-600 text-lg">${bottling.totalCostPerBottle.toFixed(2)}/bottle</div>
                        <div className="text-sm text-gray-600">Total: ${calculateTotalCost(bottling).toFixed(2)}</div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteBottling(bottling.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 grid grid-cols-2 gap-2">
                    <div>Juice/Wine: ${bottling.juiceWineCostPerBottle.toFixed(3)}</div>
                    <div>Bottle: ${bottling.bottleCost.toFixed(2)}</div>
                    <div>Label: ${bottling.labelCost.toFixed(2)}</div>
                    <div>Cork: ${bottling.corkCost.toFixed(2)}</div>
                    <div>Capsule: ${bottling.capsuleCost.toFixed(2)}</div>
                    <div>Service: ${bottling.bottlingServiceCost.toFixed(2)}</div>
                    <div>Labor: ${(bottling.productionLaborCost || 0).toFixed(2)}</div>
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

export default BottlingCalculator;