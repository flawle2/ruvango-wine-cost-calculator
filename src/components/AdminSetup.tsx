import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';

export const AdminSetup: React.FC = () => {
  const [status, setStatus] = useState('');

  const createAdminUser = async () => {
    try {
      // Create admin user in Supabase Auth
      const { data, error } = await supabase.auth.admin.createUser({
        email: 'nasaraboubakare@ego1winery.com',
        password: 'Nabcisa!2',
        email_confirm: true
      });

      if (error) {
        // Try to sign up normally if admin API not available
        const { error: signUpError } = await supabase.auth.signUp({
          email: 'nasaraboubakare@ego1winery.com',
          password: 'Nabcisa!2'
        });
        
        if (signUpError) throw signUpError;
      }

      // Update user record to admin
      await supabase.from('users').upsert({
        email: 'nasaraboubakare@ego1winery.com',
        password_hash: 'supabase_auth_managed',
        role: 'admin',
        approved: true
      });

      setStatus('Admin user created successfully');
    } catch (error: any) {
      setStatus(`Error: ${error.message}`);
    }
  };

  useEffect(() => {
    createAdminUser();
  }, []);

  return (
    <div className="p-4">
      <Alert>
        <AlertDescription>{status || 'Setting up admin user...'}</AlertDescription>
      </Alert>
    </div>
  );
};