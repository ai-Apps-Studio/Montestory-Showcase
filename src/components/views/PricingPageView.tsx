/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Sparkles, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';

// These constants can be moved to a central config file later
const MAX_FREE_PROJECTS = 3;
const MAX_FREE_AI_GENERATIONS_PER_MONTH = 10;

export function PricingPageView() {
  const navigate = useNavigate();

  const handleUpgradeClick = () => {
    // In a real app, this would navigate to a Stripe checkout page.
    // For now, we can navigate to a placeholder or settings.
    alert("Redirecting to checkout... (Not yet implemented)");
    // navigate('/checkout'); 
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <PageHeader
        title="Choose Your Plan"
        description="Select the plan that best fits your creative needs. Unlock more features and power with Premium."
        className="text-center"
      />
      
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Free Plan */}
        <div className="border-2 border-stone-300 rounded-lg p-8 flex flex-col">
          <h3 className="text-2xl font-bold text-stone-800 dark:text-stone-200">Free</h3>
          <p className="text-4xl font-extrabold my-4 dark:text-white">$0 <span className="text-base font-normal text-stone-500">/ month</span></p>
          <ul className="text-left space-y-3 text-stone-600 dark:text-stone-300 mb-8 flex-grow">
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> {MAX_FREE_PROJECTS} Projects</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> {MAX_FREE_AI_GENERATIONS_PER_MONTH} AI Generations/month</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Access to Standard Modules</li>
            <li className="flex items-center gap-3"><XCircle className="text-red-400" size={20}/> Access to Premium Modules</li>
            <li className="flex items-center gap-3"><XCircle className="text-red-400" size={20}/> Priority Support</li>
          </ul>
          <Button variant="outline" disabled>Your Current Plan</Button>
        </div>

        {/* Premium Plan */}
        <div className="border-2 border-purple-500 rounded-lg p-8 relative shadow-lg flex flex-col">
          <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2 bg-purple-500 text-white px-4 py-1 text-sm font-semibold rounded-full">
            MOST POPULAR
          </div>
          <h3 className="text-2xl font-bold text-purple-700 dark:text-purple-400">Premium</h3>
          <p className="text-4xl font-extrabold my-4 dark:text-white">$15 <span className="text-base font-normal text-stone-500">/ month</span></p>
          <ul className="text-left space-y-3 text-stone-600 dark:text-stone-300 mb-8 flex-grow">
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Unlimited Projects</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Unlimited AI Generations</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Access to All Modules</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Commercial License</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Priority Support</li>
          </ul>
           <Button 
                onClick={handleUpgradeClick}
                className="w-full text-lg py-3"
            >
                <Sparkles size={20} className="mr-2"/>
                Upgrade Now
            </Button>
             <p className="text-xs text-stone-500 mt-2 text-center">You will be redirected to our secure payment provider.</p>
        </div>
      </div>
    </div>
  );
}