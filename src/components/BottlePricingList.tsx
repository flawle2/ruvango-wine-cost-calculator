import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface BottlePricingEntry {
  id: number;
  year: number;
  varietal: string;
  wine_source: string;
  bottle_count: number;
  bottle_cost: number;
  label_cost: number;
  cork_cost: number;
  capsule_cost: number;
  bottling_service_cost: number;
  production_labor_cost: number;
  juice_wine_cost_per_bottle: number;
  total_cost_per_bottle: number;
  total_cost: number;
  created_at: string;
}

interface BottlePricingListProps {
  userRole?: string;
}

export const BottlePricingList: React.FC<BottlePricingListProps> = ({ userRole }) => {
  const [entries, setEntries] = useState<BottlePricingEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEntries = async () => {
    try {
      const { data, error } = await supabase
        .from('bottle_pricing_entries')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setEntries(data || []);
    } catch (error) {
      console.error('Error fetching entries:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteEntry = async (id: number) => {
    if (userRole !== 'admin') return;
    
    try {
      const { error } = await supabase
        .from('bottle_pricing_entries')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      setEntries(entries.filter(entry => entry.id !== id));
    } catch (error) {
      console.error('Error deleting entry:', error);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">Loading...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Bottle Pricing History</CardTitle>
        <p className="text-muted-foreground">
          Complete pricing history with all variables for year-over-year comparison.
        </p>
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            No bottle pricing entries found. Add some calculations in the Bottle Pricing tab.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Year</TableHead>
                  <TableHead>Varietal</TableHead>
                  <TableHead>Bottles</TableHead>
                  <TableHead>Juice/Wine</TableHead>
                  <TableHead>Bottle</TableHead>
                  <TableHead>Label</TableHead>
                  <TableHead>Cork</TableHead>
                  <TableHead>Capsule</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Labor</TableHead>
                  <TableHead>Total/Bottle</TableHead>
                  <TableHead>Total Cost</TableHead>
                  <TableHead>Date</TableHead>
                  {userRole === 'admin' && <TableHead>Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium">{entry.year || 'N/A'}</TableCell>
                    <TableCell>{entry.varietal || 'N/A'}</TableCell>
                    <TableCell>{entry.bottle_count || 0}</TableCell>
                    <TableCell>${(entry.juice_wine_cost_per_bottle || 0).toFixed(3)}</TableCell>
                    <TableCell>${(entry.bottle_cost || 0).toFixed(2)}</TableCell>
                    <TableCell>${(entry.label_cost || 0).toFixed(2)}</TableCell>
                    <TableCell>${(entry.cork_cost || 0).toFixed(2)}</TableCell>
                    <TableCell>${(entry.capsule_cost || 0).toFixed(2)}</TableCell>
                    <TableCell>${(entry.bottling_service_cost || 0).toFixed(2)}</TableCell>
                    <TableCell className="text-blue-600">
                      ${(entry.production_labor_cost || 0).toFixed(2)}
                    </TableCell>
                    <TableCell className="font-bold text-green-600">
                      ${(entry.total_cost_per_bottle || 0).toFixed(2)}
                    </TableCell>
                    <TableCell className="font-semibold">
                      ${(entry.total_cost || 0).toFixed(2)}
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {entry.created_at ? new Date(entry.created_at).toLocaleDateString() : 'N/A'}
                    </TableCell>
                    {userRole === 'admin' && (
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => deleteEntry(entry.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BottlePricingList;