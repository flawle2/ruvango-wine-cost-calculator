import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface GrapePurchaseEntry {
  id: number;
  year: number;
  varietal: string;
  seller: string;
  tons_purchased: number;
  price_per_ton: number;
  total_cost: number;
  created_at: string;
}

interface GrapePurchaseHistoryProps {
  userRole?: string;
}

export const GrapePurchaseHistory: React.FC<GrapePurchaseHistoryProps> = ({ userRole }) => {
  const [entries, setEntries] = useState<GrapePurchaseEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEntries = async () => {
    try {
      const { data, error } = await supabase
        .from('grape_purchase_entries')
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
        .from('grape_purchase_entries')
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
        <CardTitle>Grape Purchase History</CardTitle>
        <p className="text-muted-foreground">
          Historical grape purchase costs and pricing for reference.
        </p>
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            No grape purchase entries found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Year</TableHead>
                  <TableHead>Varietal</TableHead>
                  <TableHead>Seller</TableHead>
                  <TableHead>Tons</TableHead>
                  <TableHead>Price/Ton</TableHead>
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
                    <TableCell className="text-blue-600 font-medium">{entry.seller || 'N/A'}</TableCell>
                    <TableCell>{entry.tons_purchased || 0}</TableCell>
                    <TableCell>${(entry.price_per_ton || 0).toFixed(2)}</TableCell>
                    <TableCell className="font-bold text-green-600">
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