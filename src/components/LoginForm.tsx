import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/lib/supabase';

interface LoginFormProps {
  onLogin: (user: any) => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [success, setSuccess] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Check user role from custom users table
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('role, approved')
        .eq('email', email)
        .single();

      if (userError || !userData?.approved) {
        await supabase.auth.signOut();
        throw new Error('Access not approved. Contact admin at nasaraboubakare@ego1winery.com');
      }

      onLogin({ ...data.user, role: userData.role });
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) throw error;

      // Insert user record for approval
      const { error: insertError } = await supabase.from('users').insert({
        email,
        role: 'user',
        approved: false,
        created_at: new Date().toISOString()
      });

      if (insertError) {
        console.error('Error inserting user:', insertError);
      }

      // Send notification to admin
      try {
        await fetch(
          'https://qexmaojqkvmytwhunxvs.supabase.co/functions/v1/9ab344c5-e8e9-42db-8062-0c1938afb86a',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
              email, 
              type: 'registration',
              adminEmail: 'nasaraboubakare@ego1winery.com'
            })
          }
        );
      } catch (notificationError) {
        console.error('Notification error:', notificationError);
      }

      setSuccess('Registration submitted! Admin approval required. You will be contacted at nasaraboubakare@ego1winery.com once approved.');
      setIsRegistering(false);
      setEmail('');
      setPassword('');
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center">
            {isRegistering ? 'Register for Wine Cost Calculator' : 'Sign In'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && (
              <Alert>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {success && (
              <Alert className="border-green-200 bg-green-50">
                <AlertDescription className="text-green-800">{success}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Loading...' : (isRegistering ? 'Submit Registration' : 'Sign In')}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => {
                setIsRegistering(!isRegistering);
                setError('');
                setSuccess('');
              }}
            >
              {isRegistering ? 'Back to Sign In' : 'Register New Account'}
            </Button>
            {isRegistering && (
              <div className="text-sm text-gray-600 text-center">
                Registration requires admin approval. You will be notified at nasaraboubakare@ego1winery.com
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
};