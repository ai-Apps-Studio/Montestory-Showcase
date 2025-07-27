/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, createContext, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { loadStripe } from '@stripe/stripe-js';
import toast from 'react-hot-toast';

import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { Crown, Sparkles, Loader2 } from 'lucide-react';
import { MAX_FREE_AI_GENERATIONS_PER_MONTH, MAX_FREE_PROJECTS, STRIPE_PUBLISHABLE_KEY, STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER } from '@/constants';

// Context to provide the reason for the upgrade prompt
export type UpgradeReason = 'ai_limit' | 'project_limit' | 'premium_module' | null;

// Initialize Stripe and Firebase Functions
const stripePromise = STRIPE_PUBLISHABLE_KEY ? loadStripe(STRIPE_PUBLISHABLE_KEY) : null;
const functions = getFunctions();
const createCheckoutSession = httpsCallable(functions, 'createCheckoutSession');

export const UpgradeToPremiumView: React.FC = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const reasonForUpgrade = location.state?.reason as UpgradeReason || null;
  const [isRedirecting, setIsRedirecting] = useState(false);

  let reasonMessage = "Unlock all features, unlimited projects, and priority AI generation with our Premium plan.";
  if (reasonForUpgrade === 'ai_limit') {
    reasonMessage = `You've reached your monthly AI generation limit for the Free plan (${MAX_FREE_AI_GENERATIONS_PER_MONTH} generations). Upgrade to Premium for unlimited AI power!`;
  } else if (reasonForUpgrade === 'project_limit') {
    reasonMessage = `You've reached the maximum number of projects (${MAX_FREE_PROJECTS}) for the Free plan. Upgrade to Premium to create unlimited projects!`;
  } else if (reasonForUpgrade === 'premium_module') {
    reasonMessage = `This feature or module is exclusive to Premium users. Upgrade to unlock this and many more advanced capabilities!`;
  }

  const handleUpgrade = async () => {
    if (!stripePromise || !currentUser) {
      toast.error("Stripe or user not initialized. Please try again.");
      return;
    }
    if (STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER === 'price_YOUR_STRIPE_PREMIUM_PRICE_ID_HERE') {
      toast.error("Stripe Price ID is not configured. Payment cannot proceed.");
      return;
    }

    setIsRedirecting(true);
    const toastId = toast.loading('Redirecting to checkout...');

    try {
      const result: any = await createCheckoutSession({ priceId: STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER });
      
      if (result.data.sessionId) {
        const stripe = await stripePromise;
        const { error } = await stripe!.redirectToCheckout({ sessionId: result.data.sessionId });
        if (error) {
          toast.error(error.message || "Failed to redirect to Stripe.", { id: toastId });
        }
      } else {
        throw new Error(result.data.error?.message || "Could not create Stripe checkout session.");
      }
    } catch (error: any) {
      console.error("Error calling createCheckoutSession function:", error);
      toast.error(error.message || `Error contacting backend for Stripe checkout.`, { id: toastId });
    } finally {
      setIsRedirecting(false);
    }
  };

  return (
    <div className="p-6 max-w-lg mx-auto text-center">
      <Crown size={64} className="mx-auto text-yellow-500 mb-4" />
      <PageHeader title="Upgrade to Premium!" description={reasonMessage} className="text-center" />
      <div className="bg-purple-50 p-4 rounded-md border border-purple-200 my-6">
        <ul className="list-disc list-inside text-left space-y-1 text-stone-700">
          <li>Unlimited Project Creation</li>
          <li>Access to all Premium Modules & Features</li>
          <li>Unlimited AI Generations</li>
          <li>Priority Support & Commercial License</li>
          <li>No Watermarks on Assets</li>
        </ul>
      </div>
      <Button onClick={handleUpgrade} isLoading={isRedirecting} disabled={isRedirecting || !stripePromise || STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER === 'price_YOUR_STRIPE_PREMIUM_PRICE_ID_HERE'} size="lg" className="w-full">
        <Sparkles size={20} className="mr-2"/>
        {STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER === 'price_YOUR_STRIPE_PREMIUM_PRICE_ID_HERE' ? 'Stripe Not Configured' : 'Upgrade Now'}
      </Button>
      {STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER === 'price_YOUR_STRIPE_PREMIUM_PRICE_ID_HERE' && <p className="text-xs text-red-500 mt-2">Note: Stripe Price ID is not configured. Payment will not work.</p>}
      <button onClick={() => navigate('/studio')} className="mt-4 text-sm text-purple-600 hover:underline">Maybe later</button>
    </div>
  );
};