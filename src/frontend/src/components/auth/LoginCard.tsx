import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import PinstaLogo from '../brand/PinstaLogo';

export default function LoginCard() {
  const { login, loginStatus } = useInternetIdentity();
  const queryClient = useQueryClient();

  const isLoggingIn = loginStatus === 'logging-in';

  const handleLogin = async () => {
    try {
      await login();
    } catch (error: any) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-accent/5 p-4">
      <div className="w-full max-w-md space-y-8 text-center">
        <div className="space-y-4">
          <PinstaLogo className="mx-auto h-12" />
          <h1 className="text-4xl font-bold tracking-tight">Welcome to Pinsta</h1>
          <p className="text-lg text-muted-foreground">
            Share moments, connect with creators, and discover trending content
          </p>
        </div>

        <div className="space-y-4 pt-8">
          <Button
            onClick={handleLogin}
            disabled={isLoggingIn}
            size="lg"
            className="w-full text-base font-semibold"
          >
            {isLoggingIn ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                Signing in...
              </>
            ) : (
              'Sign in with Internet Identity'
            )}
          </Button>

          <p className="text-xs text-muted-foreground">
            By signing in, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}
