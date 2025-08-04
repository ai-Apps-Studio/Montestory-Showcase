
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { ReactNode, useContext, FC } from 'react';
import { X, Crown, Sparkles, Loader2, XCircle } from 'lucide-react';
import { UpgradeReason } from './types';
import { STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER } from './config/constants';
import { httpsCallable } from 'firebase/functions';
import { Stripe } from '@stripe/stripe-js';

// --- Modal Component ---
interface ModalProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}
export const Modal: FC<ModalProps> = ({ title, children, onClose, size = 'md' }) => {
  const sizeClasses = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-xl' };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm p-4" aria-modal="true" role="dialog">
      <div className={`bg-white rounded-xl shadow-2xl w-full ${sizeClasses[size]} border border-purple-300`}>
        <div className="flex justify-between items-center p-4 border-b border-purple-200">
          <h3 className="text-xl font-semibold text-purple-700">{title}</h3>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-600 transition-colors"><X size={24}/></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};

// --- Upgrade to Premium View ---
export const UpgradeReasonContext = React.createContext<UpgradeReason>(null);

interface UpgradeToPremiumViewProps {
  setIsLoading: (loading: boolean) => void;
  setErrorMessage: (message: string | null) => void;
  stripePromise: React.RefObject<Promise<Stripe | null> | null>;
  functionsInstance: React.RefObject<any>;
}

export const UpgradeToPremiumView: FC<UpgradeToPremiumViewProps> = ({ setIsLoading, setErrorMessage, stripePromise, functionsInstance }) => {
    const reasonForUpgrade = useContext(UpgradeReasonContext);
    let reasonMessage = "Unlock all features and unlimited creation with Premium.";
    // Customize message based on reason...

    const handleUpgrade = async () => {
        if (!stripePromise.current || !functionsInstance.current) {
            setErrorMessage("Stripe or Firebase Functions not initialized.");
            return;
        }
        if (STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER === 'price_YOUR_STRIPE_PREMIUM_PRICE_ID_HERE') {
            setErrorMessage("Stripe Price ID is not configured by the developer.");
            return;
        }
        setIsLoading(true);
        try {
            const createCheckoutSession = httpsCallable(functionsInstance.current, 'createCheckoutSession');
            const result: any = await createCheckoutSession({ priceId: STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER });
            if (result.data.sessionId) {
                const stripe = await stripePromise.current;
                stripe?.redirectToCheckout({ sessionId: result.data.sessionId });
            } else {
                 setErrorMessage(result.data.error?.message || "Could not create checkout session.");
            }
        } catch (error: any) {
            setErrorMessage(error.message || `Error contacting backend for checkout.`);
        }
        setIsLoading(false);
    };

    return (
        <div className="p-6 max-w-lg mx-auto text-center">
            <Crown size={64} className="mx-auto text-yellow-500 mb-4" />
            <h2 className="text-3xl font-bold text-purple-700 mb-4">Upgrade to Premium!</h2>
            <button onClick={handleUpgrade} className="btn-primary w-full text-lg py-3"><Sparkles/> Upgrade Now</button>
        </div>
    );
};
