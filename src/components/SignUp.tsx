/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, memo } from 'react';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { ActiveView } from '../types';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Card } from './ui/Card';

interface SignUpProps {
  setActiveView: (view: ActiveView) => void;
  setAppInfoMessage: (message: string | null) => void;
}

const SignUpComponent = ({ setActiveView, setAppInfoMessage }: SignUpProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!displayName.trim() || !email.trim() || !password) {
      setError('All fields are required.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // 1. Create the user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Update the user's profile in Firebase Auth (e.g., add display name)
      await updateProfile(user, { displayName: displayName.trim() });

      // 3. Create a user profile document in Firestore, using the UID as the document ID
      const userProfile = {
        uid: user.uid,
        displayName: displayName.trim(),
        email: user.email,
        createdAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'users', user.uid), userProfile);

      // 4. On success, show a message and switch to the login view
      setAppInfoMessage('Account created successfully! Please log in.');
      setActiveView('login');

    } catch (err: any) {
      console.error('Error signing up:', err);
      if (err.code === 'auth/email-already-in-use') {
        setError('This email address is already in use.');
      } else if (err.code === 'auth/weak-password') {
        setError('The password must be at least 6 characters long.');
      } else {
        setError('Failed to create an account. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-100">
      <Card className="w-full max-w-md p-8 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-stone-800">Create an Account</h1>
          <p className="text-stone-500 mt-2">
            Already have an account?{' '}
            <button onClick={() => setActiveView('login')} className="font-medium text-purple-600 hover:text-purple-500">
              Log in
            </button>
          </p>
        </div>
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input type="text" placeholder="Display Name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} disabled={isSubmitting} required />
          <Input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isSubmitting} required />
          <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={isSubmitting} required />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <Button type="submit" isLoading={isSubmitting} className="w-full">
            {isSubmitting ? 'Creating Account...' : 'Sign Up'}
          </Button>
        </form>
      </Card>
    </div>
  );
};

export const SignUp = memo(SignUpComponent);