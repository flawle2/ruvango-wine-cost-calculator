import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2, Edit2, Save, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';

interface GrapePurchaseEntry {
  id: number;
  year: number;
  varietal: string;
  appellation: string;
  seller: string;
  tons_purchased: number;
  cost_per_ton: number;
  cost_per_gallon: number;
  total_cost: number;
  created_at: string;
}

interface EditableGrapePurchaseHistoryProps {
  userRole?: string;
}

export const EditableGrapePurchaseHistory: React.FC<EditableGrapePurchaseHistoryProps> = ({ userRole }) => {
  const [entries, setEntries] = useState<GrapePurchaseEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editData, setEditData] = useState<Partial<GrapePurchaseEntry>>({});
  const { toast } = useToast();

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
      toast({ title: 'Entry deleted successfully' });
    } catch (error) {
      console.error('Error deleting entry:', error);
      toast({ title: 'Error deleting entry', variant: 'destructive' });
    }
  };

  const startEdit = (entry: GrapePurchaseEntry) => {
    setEditingId(entry.id);
    setEditData(entry);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  const saveEdit = async () => {
    if (!editingId || !editData) return;
    
    try {
      const { error } = await supabase
        .from('grape_purchase_entries')
        .update({
          year: editData.year,
          varietal: editData.varietal,
          appellation: editData.appellation,
          seller: editData.seller,
          tons_purchased: editData.tons_purchased,
          cost_per_ton: editData.cost_per_ton,
          cost_per_gallon: editData.cost_per_gallon,
          total_cost: editData.total_cost
        })
        .eq('id', editingId);
      
      if (error) throw error;
      
      setEntries(entries.map(entry => 
        entry.id === editingId ? { ...entry, ...editData } as GrapePurchaseEntry : entry
      ));
      setEditingId(null);
      setEditData({});
      toast({ title: 'Entry updated successfully' });
    } catch (error) {
      console.error('Error updating entry:', error);
      toast({ title: 'Error updating entry', variant: 'destructive' });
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
          Historical grape purchase records with cost analysis.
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
                  <TableHead>Appellation</TableHead>
                  <TableHead>Seller</TableHead>
                  <TableHead>Tons</TableHead>
                  <TableHead>$/Ton</TableHead>
                  <TableHead>$/Gallon</TableHead>
                  <TableHead>Total Cost</TableHead>
                  <TableHead>Date</TableHead>
                  {userRole === 'admin' && <TableHead>Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell>
                      {editingId === entry.id ? (
                        <Input
                          type="number"
                          value={editData.year || ''}
                          onChange={(e) => setEditData({...editData, year: parseInt(e.target.value)})}
                          className="w-20"
                        />
                      ) : (
                        <span className="font-medium">{entry.year || 'N/A'}</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {editingId === entry.id ? (
                        <Input
                          value={editData.varietal || ''}
                          onChange={(e) => setEditData({...editData, varietal: e.target.value})}
                          className="w-32"
                        />
                      ) : (
                        entry.varietal || 'N/A'
                      )}
                    </TableCell>
                    <TableCell>
                      {editingId === entry.id ? (
                        <Input
                          value={editData.appellation || ''}
                          onChange={(e) => setEditData({...editData, appellation: e.target.value})}
                          className="w-32"
                        />
                      ) : (
                        entry.appellation || 'N/A'
                      )}
                    </TableCell>
                    <TableCell>
                      {editingId === entry.id ? (
                        <Input
                          value={editData.seller || ''}
                          onChange={(e) => setEditData({...editData, seller: e.target.value})}
                          className="w-32"
                        />
                      ) : (
                        entry.seller || 'N/A'
                      )}
                    </TableCell>
                    <TableCell>
                      {editingId === entry.id ? (
                        <Input
                          type="number"
                          step="0.1"
                          value={editData.tons_purchased || ''}
                          onChange={(e) => setEditData({...editData, tons_purchased: parseFloat(e.target.value)})}
                          className="w-20"
                        />
                      ) : (
                        entry.tons_purchased || 0
                      )}
                    </TableCell>
                    <TableCell>
                      {editingId === entry.id ? (
                        <Input
                          type="number"
                          step="0.01"
                          value={editData.cost_per_ton || ''}
                          onChange={(e) => setEditData({...editData, cost_per_ton: parseFloat(e.target.value)})}
                          className="w-24"
                        />
                      ) : (
                        `$${(entry.cost_per_ton || 0).toFixed(2)}`
                      )}
                    </TableCell>
                    <TableCell className="font-bold text-green-600">
                      {editingId === entry.id ? (
                        <Input
                          type="number"
                          step="0.01"
                          value={editData.cost_per_gallon || ''}
                          onChange={(e) => setEditData({...editData, cost_per_gallon: parseFloat(e.target.value)})}
                          className="w-24"
                        />
                      ) : (
                        `$${(entry.cost_per_gallon || 0).toFixed(2)}`
                      )}
                    </TableCell>
                    <TableCell className="font-semibold">
                      {editingId === entry.id ? (
                        <Input
                          type="number"
                          step="0.01"
                          value={editData.total_cost || ''}
                          onChange={(e) => setEditData({...editData, total_cost: parseFloat(e.target.value)})}
                          className="w-28"
                        />
                      ) : (
                        `$${(entry.total_cost || 0).toFixed(2)}`
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {entry.created_at ? new Date(entry.created_at).toLocaleDateString() : 'N/A'}
                    </TableCell>
                    {userRole === 'admin' && (
                      <TableCell>
                        <div className="flex gap-1">
                          {editingId === entry.id ? (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={saveEdit}
                                className="text-green-600 hover:text-green-700"
                              >
                                <Save className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={cancelEdit}
                                className="text-gray-600 hover:text-gray-700"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => startEdit(entry)}
                                className="text-blue-600 hover:text-blue-700"
                              >
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => deleteEntry(entry.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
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

export default EditableGrapePurchaseHistory;