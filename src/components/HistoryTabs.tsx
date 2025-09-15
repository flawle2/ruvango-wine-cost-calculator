import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BottlePricingList } from './BottlePricingList';
import { EstateWineHistory } from './EstateWineHistory';
import { GrapePurchaseHistory } from './GrapePurchaseHistory';

interface HistoryTabsProps {
  userRole?: string;
}

export const HistoryTabs: React.FC<HistoryTabsProps> = ({ userRole }) => {
  return (
    <Tabs defaultValue="bottle-pricing" className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="bottle-pricing">Bottle Pricing</TabsTrigger>
        <TabsTrigger value="estate-wine">Estate Wine</TabsTrigger>
        <TabsTrigger value="grape-purchase">Grape Purchase</TabsTrigger>
      </TabsList>
      <TabsContent value="bottle-pricing" className="space-y-4">
        <BottlePricingList userRole={userRole} />
      </TabsContent>
      <TabsContent value="estate-wine" className="space-y-4">
        <EstateWineHistory userRole={userRole} />
      </TabsContent>
      <TabsContent value="grape-purchase" className="space-y-4">
        <GrapePurchaseHistory userRole={userRole} />
      </TabsContent>
    </Tabs>
  );
};