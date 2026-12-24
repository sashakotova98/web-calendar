import { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { Button } from 'ui-kit';
import googleIcon from '@/assets/home/Google.svg';
import { auth, googleProvider } from '@/shared/config/firebase';

export function GoogleLoginButton() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setIsLoading(true);
    setError(null);

    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Google sign-in failed:', err);
      setError('Failed to sign in with Google. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <Button
        variant="secondary"
        onClick={handleLogin}
        disabled={isLoading}
        style={{ minWidth: 220, justifyContent: 'center', gap: 10 }}
      >
        <img src={googleIcon} alt="" width={18} height={18} aria-hidden="true" />
        {isLoading ? 'Signing in...' : 'Continue with Google'}
      </Button>
      {error && <span style={{ color: '#d93025', fontSize: 13 }}>{error}</span>}
    </div>
  );
}