/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, memo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';

import { Button } from 'packages/studio/src/components/ui/Button';
import { Input } from 'packages/shared/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from 'packages/studio/src/components/ui/Card';
import { Sparkles, Mail, KeyRound, Chrome } from 'lucide-react';

const LoginViewComponent = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { login, signup, loginWithGoogle } = useAuth();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsSignUp(searchParams.get('mode') === 'signup');
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter both email and password.');
      return;
    }
    setIsLoading(true);
    const toastId = toast.loading(isSignUp ? 'Creating account...' : 'Logging in...');

    try {
      if (isSignUp) {
        await signup(email, password);
        toast.success('Account created successfully! Welcome!', { id: toastId });
      } else {
        await login(email, password);
        toast.success('Logged in successfully! Welcome back!', { id: toastId });
      }
      // The AuthProvider will handle redirecting on user state change.
    } catch (error: any) {
      console.error(error);
      const message = error.message || 'An unknown error occurred.';
      toast.error(message, { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    const toastId = toast.loading('Redirecting to Google...');
    try {
      await loginWithGoogle();
      // AuthProvider will handle redirect
      toast.success('Logged in with Google successfully!', { id: toastId });
    } catch (error: any) {
      console.error(error);
      const message = error.message || 'An unknown error occurred with Google Sign-In.';
      toast.error(message, { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    const newIsSignUp = !isSignUp;
    setIsSignUp(newIsSignUp);
    setSearchParams(newIsSignUp ? { mode: 'signup' } : {});
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-100 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <Sparkles className="mx-auto h-12 w-12 text-purple-500" />
          <CardTitle className="mt-4 text-2xl font-bold">
            {isSignUp ? 'Create Your Account' : 'Welcome Back to Sparky'}
          </CardTitle>
          <CardDescription>
            {isSignUp ? 'Join to start creating amazing products.' : 'Enter your credentials to continue.'}
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="relative flex items-center">
              <Mail className="absolute left-3 text-stone-400" size={20} />
              <Input id="email" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading} className="pl-10" required />
            </div>
            <div className="relative flex items-center">
              <KeyRound className="absolute left-3 text-stone-400" size={20} />
              <Input id="password" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoading} className="pl-10" required />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full" isLoading={isLoading} disabled={isLoading}>
              {isSignUp ? 'Sign Up' : 'Login'}
            </Button>
            <div className="relative w-full">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-stone-500 dark:bg-stone-900">Or continue with</span>
              </div>
            </div>
            <Button variant="outline" className="w-full" onClick={handleGoogleLogin} isLoading={isLoading} disabled={isLoading}>
              <Chrome className="mr-2 h-4 w-4" /> Login with Google
            </Button>
            <p className="mt-4 text-center text-sm text-stone-600">
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button type="button" onClick={toggleMode} className="font-semibold text-purple-600 hover:underline" disabled={isLoading}>
                {isSignUp ? 'Login' : 'Sign Up'}
              </button>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};

export default memo(LoginViewComponent);
