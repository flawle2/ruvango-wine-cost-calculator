import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface EstateWineEntry {
  id: number;
  year: number;
  varietal: string;
  gallons_produced: number;
  total_cost: number;
  cost_per_gallon: number;
  acres?: number;
  yield_tons_per_acre?: number;
  total_yield?: number;
  estate_wine_cost?: number;
  created_at: string;
}

interface EstateWineHistoryProps {
  userRole?: string;
}

export const EstateWineHistory: React.FC<EstateWineHistoryProps> = ({ userRole }) => {
  const [entries, setEntries] = useState<EstateWineEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEntries = async () => {
    try {
      const { data, error } = await supabase
        .from('estate_wine_entries')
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
        .from('estate_wine_entries')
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
        <CardTitle>Estate Wine Cost History</CardTitle>
        <p className="text-muted-foreground">
          Historical estate wine production costs for reference.
        </p>
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            No estate wine entries found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Year</TableHead>
                  <TableHead>Varietal</TableHead>
                  <TableHead>Gallons</TableHead>
                  <TableHead>Acres</TableHead>
                  <TableHead>Yield (Tons/Acre)</TableHead>
                  <TableHead className="bg-blue-50 font-bold text-blue-700">Total Yield (Tons)</TableHead>
                  <TableHead className="bg-green-50 font-bold text-green-700">Estate Wine Cost</TableHead>
                  <TableHead>Total Cost</TableHead>
                  <TableHead>Cost/Gallon</TableHead>
                  <TableHead>Date</TableHead>
                  {userRole === 'admin' && <TableHead>Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium">{entry.year || 'N/A'}</TableCell>
                    <TableCell>{entry.varietal || 'N/A'}</TableCell>
                    <TableCell>{entry.gallons_produced || 0}</TableCell>
                    <TableCell>{entry.acres ? entry.acres.toFixed(1) : 'N/A'}</TableCell>
                    <TableCell className="font-medium text-blue-600">
                      {entry.yield_tons_per_acre ? entry.yield_tons_per_acre.toFixed(2) : 'N/A'}
                    </TableCell>
                    <TableCell className="bg-blue-50 font-bold text-blue-700">
                      {entry.total_yield ? entry.total_yield.toFixed(2) : 'N/A'}
                    </TableCell>
                    <TableCell className="bg-green-50 font-bold text-green-700">
                      ${(entry.estate_wine_cost || entry.cost_per_gallon || 0).toFixed(2)}
                    </TableCell>
                    <TableCell>${(entry.total_cost || 0).toFixed(2)}</TableCell>
                    <TableCell className="font-bold text-green-600">
                      ${(entry.cost_per_gallon || 0).toFixed(2)}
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