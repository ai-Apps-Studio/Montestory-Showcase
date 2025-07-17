/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useContext } from 'react';
import { Crown, Sparkles, Loader2 } from 'lucide-react';
import * as apiService from '../../apiService';
import { useAuth } from '../../AuthContext';
import { useAppContext } from '../contexts/AppContext';
import { MAX_FREE_PROJECTS, MAX_FREE_AI_GENERATIONS_PER_MONTH, STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER } from '../constants';
import { UpgradeReasonContext } from '../contexts/UpgradeContext';

export const RenderUpgradeToPremiumView: React.FC<{
    stripePromise: React.MutableRefObject<Promise<any | null> | null>;
}> = ({ stripePromise }) => {
    const { currentUser } = useAuth();
    const { isLoading, setIsLoading, setErrorMessage, setActiveView } = useAppContext();
    const reasonForUpgrade = useContext(UpgradeReasonContext);

    let reasonMessage = "Unlock all features, unlimited projects, and priority AI generation with our Premium plan.";
    if (reasonForUpgrade === 'ai_limit') {
        reasonMessage = `You've reached your monthly AI generation limit for the Free plan (${MAX_FREE_AI_GENERATIONS_PER_MONTH} generations). Upgrade to Premium for unlimited AI power!`;
    } else if (reasonForUpgrade === 'project_limit') {
        reasonMessage = `You've reached the maximum number of projects (${MAX_FREE_PROJECTS}) for the Free plan. Upgrade to Premium to create unlimited projects!`;
    } else if (reasonForUpgrade === 'premium_module') {
        reasonMessage = `This feature or module is exclusive to Premium users. Upgrade to unlock this and many more advanced capabilities!`;
    }

    const handleUpgrade = async () => {
        if (!stripePromise.current || !currentUser) {
            setErrorMessage("Stripe, user, or Firebase Functions not initialized. Please try again.");
            return;
        }
        if (STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER === 'price_YOUR_STRIPE_PREMIUM_PRICE_ID_HERE') {
            setErrorMessage("Stripe Price ID is not configured by the developer. Payment cannot proceed.");
            return;
        }
        setIsLoading(true);
        setErrorMessage(null);
        try {
            const result: any = await apiService.createCheckoutSession({ priceId: STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER });
            
            if (result.data.sessionId) {
                const stripe = await stripePromise.current;
                const { error } = await stripe?.redirectToCheckout({ sessionId: result.data.sessionId });
                if (error) {
                    setErrorMessage(error.message || "Failed to redirect to Stripe.");
                }
            } else {
                setErrorMessage(result.data.error?.message || "Could not create Stripe checkout session.");
            }
        } catch (error: any) {
            console.error("Error calling createCheckoutSession function:", error);
            setErrorMessage(error.message || `Error contacting backend for Stripe checkout.`);
        }
        setIsLoading(false);
    };

    return (
    <div className="p-6 max-w-lg mx-auto text-center">
      <Crown size={64} className="mx-auto text-yellow-500 mb-4" />
      <h2 className="text-3xl font-bold text-purple-700 mb-4">Upgrade to Premium!</h2>
      <p className="text-stone-700 mb-6 bg-purple-50 p-4 rounded-md border border-purple-200">{reasonMessage}</p>
      <ul className="list-disc list-inside text-left mb-8 space-y-1 text-stone-700">
        <li>Unlimited Project Creation</li>
        <li>Access to all Premium Modules & Features</li>
        <li>Significantly Higher AI Generation Quotas</li>
        <li>Priority Support</li>
        <li>No Watermarks on Assets</li>
      </ul>
        <button 
            onClick={handleUpgrade} 
            disabled={isLoading || !stripePromise.current || STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER === 'price_YOUR_STRIPE_PREMIUM_PRICE_ID_HERE'}
            className="btn-primary w-full text-lg py-3 flex items-center justify-center gap-2"
        >
            {isLoading ? <Loader2 className="animate-spin"/> : <Sparkles size={20}/>}
            {STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER === 'price_YOUR_STRIPE_PREMIUM_PRICE_ID_HERE' ? 'Stripe Not Configured' : 'Upgrade Now'}
        </button>
      {STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER === 'price_YOUR_STRIPE_PREMIUM_PRICE_ID_HERE' && 
        <p className="text-xs text-red-500 mt-2">Note: Stripe Price ID is not configured. Payment will not work.</p>}
       <button onClick={() => setActiveView('dashboard')} className="mt-4 text-sm text-purple-600 hover:underline">Maybe later</button>
    </div>
    );
};