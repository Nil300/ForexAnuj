import React, { useEffect, useState } from 'react';
import { useSession } from '@/components/auth/SessionContextProvider';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2 } from 'lucide-react';
import OAuthButton from '@/components/auth/OAuthButton';
import SignInForm from '@/components/auth/SignInForm';
import SignUpForm from '@/components/auth/SignUpForm';

const AuthPage: React.FC = () => {
  const { session, isLoading } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Determine initial tab based on URL path (e.g., /login or /signup)
  const initialTab = location.pathname === '/signup' ? 'signup' : 'login';
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>(initialTab);

  // Redirect authenticated users to the home page
  useEffect(() => {
    if (!isLoading && session) {
      navigate('/');
    }
  }, [session, isLoading, navigate]);

  // Update URL path when tab changes (optional, but good for history/sharing)
  useEffect(() => {
    if (location.pathname.replace('/', '') !== activeTab) {
      navigate(`/${activeTab}`, { replace: true });
    }
  }, [activeTab, navigate, location.pathname]);

  if (isLoading || session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-lg text-primary ml-2">Loading authentication...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-primary">
            {activeTab === 'login' ? 'Forex Academy Login' : 'Create Account'}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {activeTab === 'login' ? 'Enter your credentials or use Google.' : 'Sign up to access all our premium courses.'}
          </p>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'login' | 'signup')} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>

            <div className="space-y-4 mt-6">
              <OAuthButton provider="google" />
              
              <div className="relative">
                <Separator />
                <span className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted-foreground">
                  OR
                </span>
              </div>
            </div>

            <TabsContent value="login" className="mt-4">
              <SignInForm onSwitchToSignup={() => setActiveTab('signup')} />
            </TabsContent>
            
            <TabsContent value="signup" className="mt-4">
              <SignUpForm onSwitchToLogin={() => setActiveTab('login')} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default AuthPage;