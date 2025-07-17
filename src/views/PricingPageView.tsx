/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CheckCircle, XCircle, Sparkles } from 'lucide-react';
import { MAX_FREE_PROJECTS, MAX_FREE_AI_GENERATIONS_PER_MONTH } from '../constants';
import type { ActiveView } from '../types';

export const PricingPageView: React.FC<{
  setActiveView: (view: ActiveView) => void;
}> = ({ setActiveView }) => (
    <div className="p-6 max-w-4xl mx-auto text-center">
      <h2 className="text-4xl font-bold text-purple-700 mb-4">Choose Your Plan</h2>
      <p className="text-stone-600 mb-10 max-w-2xl mx-auto">Select the plan that best fits your creative needs. Unlock more features and power with Premium.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Free Plan */}
        <div className="border-2 border-stone-300 rounded-lg p-8">
          <h3 className="text-2xl font-bold text-stone-800">Free</h3>
          <p className="text-4xl font-extrabold my-4">$0 <span className="text-base font-normal text-stone-500">/ month</span></p>
          <ul className="text-left space-y-3 text-stone-600 mb-8">
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> {MAX_FREE_PROJECTS} Projects</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> {MAX_FREE_AI_GENERATIONS_PER_MONTH} AI Generations/month</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Access to Standard Modules</li>
            <li className="flex items-center gap-3"><XCircle className="text-red-400" size={20}/> Access to Premium Modules</li>
            <li className="flex items-center gap-3"><XCircle className="text-red-400" size={20}/> Priority Support</li>
          </ul>
          <button className="w-full btn-secondary-outline" disabled>Your Current Plan</button>
        </div>

        {/* Premium Plan */}
        <div className="border-2 border-purple-500 rounded-lg p-8 relative shadow-lg">
          <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2 bg-purple-500 text-white px-4 py-1 text-sm font-semibold rounded-full">
            MOST POPULAR
          </div>
          <h3 className="text-2xl font-bold text-purple-700">Premium</h3>
          <p className="text-4xl font-extrabold my-4">$15 <span className="text-base font-normal text-stone-500">/ month</span></p>
          <ul className="text-left space-y-3 text-stone-600 mb-8">
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Unlimited Projects</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Unlimited AI Generations</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Access to All Modules</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Commercial License</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Priority Support</li>
          </ul>
           <button 
                onClick={() => setActiveView('upgradeToPremium')}
                className="w-full btn-primary text-lg py-3 flex items-center justify-center gap-2"
            >
                <Sparkles size={20}/>
                Upgrade Now
            </button>
             <p className="text-xs text-stone-500 mt-2">You will be redirected to our secure payment provider.</p>
        </div>
      </div>
    </div>
);