import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import EstateWineCalculator from './EstateWineCalculator';
import GrapeCalculator from './GrapeCalculator';
import BottlingCalculator from './BottlingCalculator';
import { HistoryTabs } from './HistoryTabs';
import { AdminProfile } from './AdminProfile';

interface WineCostCalculatorProps {
  user: any;
  onLogout: () => void;
}

const WineCostCalculator: React.FC<WineCostCalculatorProps> = ({ user, onLogout }) => {
  return (
    <div className="container mx-auto p-6">
      <Card className="mb-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-3xl font-bold">
            RuVango Winery - Wine Cost Calculator
          </CardTitle>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {user.email} ({user.role})
            </span>
            <Button variant="outline" onClick={onLogout}>
              Logout
            </Button>
          </div>
        </CardHeader>
      </Card>
      
      <Tabs defaultValue="estate" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="estate">Estate Wine Cost</TabsTrigger>
          <TabsTrigger value="grapes">Grape Purchase</TabsTrigger>
          <TabsTrigger value="bottling">Bottle Pricing</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="admin">Admin</TabsTrigger>
        </TabsList>
        
        <TabsContent value="estate" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Estate Wine Cost Estimation</CardTitle>
              <p className="text-muted-foreground">
                Calculate the estimated cost for estate wine production including vineyard maintenance, harvest, and processing costs.
              </p>
            </CardHeader>
            <CardContent>
              <EstateWineCalculator />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="grapes" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Grape Purchase & Costs</CardTitle>
              <p className="text-muted-foreground">
                Track estate grapes and purchased grapes with their associated costs. Purchase price is per ton and calculations are done accordingly. Estate wine costs from the previous tab are automatically included.
              </p>
            </CardHeader>
            <CardContent>
              <GrapeCalculator />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="bottling" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Bottle Pricing & Costs</CardTitle>
              <p className="text-muted-foreground">
                Calculate the cost per bottle including all bottling expenses. Select from estate wines and purchased grapes with automatic juice/wine cost calculation.
              </p>
            </CardHeader>
            <CardContent>
              <BottlingCalculator />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="history" className="mt-6">
          <HistoryTabs userRole={user.role} />
        </TabsContent>
        
        <TabsContent value="admin" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Admin Profile</CardTitle>
              <p className="text-muted-foreground">
                Manage your account settings including email and password.
              </p>
            </CardHeader>
            <CardContent>
              <AdminProfile user={user} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default WineCostCalculator;