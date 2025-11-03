import React from 'react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/supabase';
import { showError } from '@/utils/toast';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';

interface OAuthButtonProps {
  provider: 'google';
}

// Custom Google Icon SVG
const GoogleIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Red part */}
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.75 17.7 9.5 24 9.5z"/>
    {/* Blue part */}
    <path fill="#4285F4" d="M46.98 24.5c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.27 5.48-4.83 7.21l7.98 6.19C43.5 39.58 46.98 32.98 46.98 24.5z"/>
    {/* Yellow part */}
    <path fill="#FBBC05" d="M9.5 28.5c-.83-2.57-.83-5.29 0-7.86L1.52 14.49C.56 17.65 0 20.98 0 24.5s.56 6.85 1.52 10.01l7.98-6.19z"/>
    {/* Green part */}
    <path fill="#34A853" d="M24 48c6.47 0 12.03-2.42 16.4-6.51l-7.98-6.19c-2.56 1.73-5.29 2.75-8.42 2.75-5.8 0-10.71-3.92-12.43-9.14l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    <path fill="none" d="M0 0h48v48H0z"/>
  </svg>
);

const OAuthButton: React.FC<OAuthButtonProps> = ({ provider }) => {
  const [isPending, setIsPending] = useState(false);

  const handleSignIn = async () => {
    setIsPending(true);
    
    const { error } = await supabase.auth.signInWithOAuth({
      provider: provider,
      options: {
        redirectTo: window.location.origin, // Redirects back to the app root after successful sign-in
      },
    });

    if (error) {
      showError(`Google sign-in failed: ${error.message}`);
      setIsPending(false);
    }
    // If successful, Supabase redirects the user, so no need to set isPending(false) on success.
  };

  const label = `Continue with Google`;

  return (
    <Button 
      variant="outline" 
      onClick={handleSignIn} 
      disabled={isPending}
      className="w-full"
    >
      {isPending ? (
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
      ) : (
        <GoogleIcon className="mr-2 h-5 w-5" />
      )}
      {label}
    </Button>
  );
};

export default OAuthButton;