
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ActiveView } from '../types';
import { Sparkles, Loader2, LogIn as LogInIcon } from 'lucide-react';

interface LoginProps {
  setActiveView: (view: ActiveView) => void;
  setAppInfoMessage: (message: string | null) => void;
}

const Login: React.FC<LoginProps> = ({ setActiveView, setAppInfoMessage }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAppInfoMessage(null);
    setIsLoading(true);
    try {
      await login(email, password);
       setAppInfoMessage("Logged in successfully!");
    } catch (err: any) {
      setError(err.message || "Failed to log in.");
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md border border-purple-200">
        <div className="text-center mb-8">
          <Sparkles size={40} className="mx-auto text-purple-600 mb-2" />
          <h1 className="text-2xl font-bold text-purple-700">Welcome Back!</h1>
        </div>
        {error && <p className="mb-4 text-sm text-red-600 bg-red-100 p-3 rounded-md text-center">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email_login" className="form-label">Email</label>
            <input type="email" id="email_login" value={email} onChange={(e) => setEmail(e.target.value)} required className="form-input mt-1"/>
          </div>
          <div>
            <label htmlFor="password_login" className="form-label">Password</label>
            <input type="password" id="password_login" value={password} onChange={(e) => setPassword(e.target.value)} required className="form-input mt-1"/>
          </div>
          <button type="submit" disabled={isLoading} className="w-full btn-primary inline-flex items-center justify-center">
            {isLoading ? <Loader2 size={20} className="animate-spin" /> : <><LogInIcon size={18} className="mr-2"/>Log In</>}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-stone-600">
          Don't have an account?{' '}
          <button onClick={() => setActiveView('signup')} className="font-medium text-purple-600 hover:text-purple-500">
            Sign Up
          </button>
        </p>
      </div>
    </div>
  );
};
export default Login;
