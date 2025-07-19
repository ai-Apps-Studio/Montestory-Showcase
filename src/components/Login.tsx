/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, memo } from 'react';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase';
import { ActiveView } from '../types';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Card } from './ui/Card';

interface LoginProps {
  setActiveView: (view: ActiveView) => void;
}

const LoginComponent = ({ setActiveView }: LoginProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'login' | 'forgotPassword'>('login');
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setResetMessage(null);
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Componenta părinte App va gestiona redirectarea către dashboard
    } catch (err: any) {
      console.error('Login error:', err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('Invalid email or password. Please try again.');
      } else {
        setError('Failed to log in. Please try again later.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setResetMessage(null);

    if (!email) {
      setError('Please enter your email address.');
      return;
    }

    setIsLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setResetMessage('Password reset email sent! Please check your inbox.');
    } catch (err: any) {
      console.error('Password reset error:', err);
      if (err.code === 'auth/user-not-found') {
        setError('No account found with this email address.');
      } else {
        setError('Failed to send password reset email. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-100">
      <Card className="w-full max-w-md p-8 space-y-6">
        {viewMode === 'login' ? (
          <>
            <div className="text-center">
              <h1 className="text-3xl font-bold text-stone-800">Welcome Back</h1>
              <p className="text-stone-500 mt-2">Log in to continue to Sparky Studio</p>
            </div>
            <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
              <Input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading} required />
              <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoading} required />
              <div className="text-right">
                <button type="button" onClick={() => setViewMode('forgotPassword')} className="text-sm font-medium text-purple-600 hover:text-purple-500">
                  Forgot password?
                </button>
              </div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <Button type="submit" isLoading={isLoading} className="w-full">
                {isLoading ? 'Logging In...' : 'Log In'}
              </Button>
            </form>
            <p className="mt-6 text-center text-sm text-stone-600">
              Don't have an account?{' '}
              <button onClick={() => setActiveView('signup')} className="font-medium text-purple-600 hover:text-purple-500">
                Sign Up
              </button>
            </p>
          </>
        ) : (
          <>
            <div className="text-center">
              <h1 className="text-3xl font-bold text-stone-800">Reset Password</h1>
              <p className="text-stone-500 mt-2">Enter your email to receive a reset link.</p>
            </div>
            <form onSubmit={handleResetSubmit} noValidate className="space-y-4">
              <Input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading} required />
              {error && <p className="text-red-500 text-sm">{error}</p>}
              {resetMessage && <p className="text-green-600 text-sm">{resetMessage}</p>}
              <Button type="submit" isLoading={isLoading} className="w-full">
                {isLoading ? 'Sending...' : 'Send Reset Link'}
              </Button>
            </form>
            <p className="mt-6 text-center text-sm text-stone-600">
              <button onClick={() => setViewMode('login')} className="font-medium text-purple-600 hover:text-purple-500">
                Back to Login
              </button>
            </p>
          </>
        )}
      </Card>
    </div>
  );
};

export const Login = memo(LoginComponent);
