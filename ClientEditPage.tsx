/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useEffect } from 'react';
import { UserCreationWithTemplate } from './DbModels'; // Corrected import
import * as apiService from './apiService';
import { Loader2, AlertTriangle, Save, Gift as GiftIcon, Send, CalendarDays, X } from 'lucide-react';

// Placeholder for ClientGiftingForm (Modulul 6)
interface ClientGiftingFormProps {
  creationId: string;
  currentPersonalizedData: Record<string, any>;
  onGiftSent: () => void;
  onCancel: () => void;
}
const ClientGiftingForm: React.FC<ClientGiftingFormProps> = ({ creationId, onGiftSent, onCancel }) => {
  const [recipientEmail, setRecipientEmail] = useState('');
  const [senderMessage, setSenderMessage] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmitGift = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!recipientEmail || !deliveryDate) {
      setError("Recipient email and delivery date are required.");
      return;
    }
    setIsSending(true);
    try {
      await apiService.createGiftEntry(creationId, { recipientEmail, senderMessage, deliveryDate: new Date(deliveryDate) });
      onGiftSent();
    } catch (err: any) {
      setError(err.message || "Failed to schedule gift.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-800 bg-opacity-75 flex items-center justify-center z-50 p-4">
        <form onSubmit={handleSubmitGift} className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold text-purple-700">Send as a Gift</h3>
                <button type="button" onClick={onCancel} className="text-slate-500 hover:text-slate-700"><X size={20}/></button>
            </div>
            {error && <p className="text-sm text-red-600 bg-red-100 p-2 rounded">{error}</p>}
            <div>
                <label htmlFor="recipientEmail" className="block text-sm font-medium text-stone-700">Recipient's Email *</label>
                <input type="email" id="recipientEmail" value={recipientEmail} onChange={e => setRecipientEmail(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white border border-stone-300 rounded-md text-sm shadow-sm placeholder-stone-400 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"/>
            </div>
            <div>
                <label htmlFor="senderMessage" className="block text-sm font-medium text-stone-700">Message (Optional)</label>
                <textarea id="senderMessage" value={senderMessage} onChange={e => setSenderMessage(e.target.value)} rows={3} className="mt-1 block w-full px-3 py-2 bg-white border border-stone-300 rounded-md text-sm shadow-sm placeholder-stone-400 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500" />
            </div>
            <div>
                <label htmlFor="deliveryDate" className="block text-sm font-medium text-stone-700">Delivery Date *</label>
                <input type="date" id="deliveryDate" value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white border border-stone-300 rounded-md text-sm shadow-sm placeholder-stone-400 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"/>
            </div>
            <div className="flex justify-end space-x-3">
                <button type="button" onClick={onCancel} disabled={isSending} className="px-4 py-2 text-sm font-medium text-stone-700 border border-stone-300 rounded-md hover:bg-stone-100">Cancel</button>
                <button type="submit" disabled={isSending} className="px-4 py-2 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-md shadow-sm inline-flex items-center gap-2">
                    {isSending ? <Loader2 size={16} className="animate-spin"/> : <Send size={16}/>}
                    Schedule Gift
                </button>
            </div>
        </form>
    </div>
  );
};


// Modulul 5: EXPERIENȚA CLIENTULUI ÎN "STUDIO ETSY"
// Prompt 5.1: Crearea Paginii de Editare Personalizată
interface ClientEditPageProps {
  accessKey: string;
}

export const ClientEditPage: React.FC<ClientEditPageProps> = ({ accessKey }) => {
  const [creationData, setCreationData] = useState<UserCreationWithTemplate | null>(null);
  const [personalizedData, setPersonalizedData] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const [showGiftingForm, setShowGiftingForm] = useState(false);

  useEffect(() => {
    const fetchCreation = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await apiService.getCreationByAccessKey(accessKey);
        if (data) {
          setCreationData(data);
          setPersonalizedData(data.personalizedData || data.template.templateData || {});
        } else {
          setError("Invalid access key or creation not found.");
        }
      } catch (err: any) {
        setError(err.message || "Failed to fetch creation data.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchCreation();
  }, [accessKey]);

  const handlePersonalizationChange = (field: string, value: any) => {
    setPersonalizedData(prev => ({ ...prev, [field]: value }));
    setSaveStatus('idle');
  };

  const handleSaveProgress = async () => {
    if (!creationData) return;
    setSaveStatus('saving');
    try {
      await apiService.saveUserCreation(accessKey, personalizedData);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (err: any) {
      setError(err.message || "Failed to save progress.");
      setSaveStatus('error');
    }
  };

  const handleGiftSent = () => {
    setShowGiftingForm(false);
    // Potentially show a success message for gift scheduling
    alert("Gift scheduled successfully!");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-100 p-4">
        <Loader2 size={48} className="animate-spin text-purple-600" />
        <p className="mt-4 text-purple-700">Loading your creation...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-red-50 p-4">
        <AlertTriangle size={48} className="text-red-500" />
        <p className="mt-4 text-red-700 text-center">{error}</p>
        <p className="mt-2 text-sm text-stone-600">Please check the link or contact support if the issue persists.</p>
      </div>
    );
  }

  if (!creationData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-100 p-4">
        <p className="text-stone-700">No creation data found.</p>
      </div>
    );
  }

  // Basic editor example - replace with actual editor UI based on templateData
  const renderEditor = () => {
    if (!creationData.template.templateData || Object.keys(creationData.template.templateData).length === 0) {
        return <p className="text-stone-500">This template has no defined editable fields.</p>;
    }
    return (
      <div className="space-y-3">
        {Object.entries(creationData.template.templateData).map(([key, defaultValue]) => {
          if (typeof defaultValue === 'string' || typeof defaultValue === 'number') {
            return (
              <div key={key}>
                <label htmlFor={`field-${key}`} className="block text-sm font-medium text-stone-700 capitalize">{key.replace(/_/g, ' ')}:</label>
                <input
                  type={typeof defaultValue === 'number' ? 'number' : 'text'}
                  id={`field-${key}`}
                  value={personalizedData[key] || ''}
                  onChange={(e) => handlePersonalizationChange(key, e.target.value)}
                  className="mt-1 block w-full px-3 py-2 bg-white border border-stone-300 rounded-md text-sm shadow-sm placeholder-stone-400 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                />
              </div>
            );
          }
          // Add more complex field types as needed
          return null;
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <header className="text-center mb-8">
        <h1 className="text-3xl font-bold text-purple-700">Edit Your Creation: {creationData.template.name}</h1>
        <p className="text-sm text-stone-500">Order ID: {creationData.etsyOrderId}</p>
      </header>

      <main className="max-w-2xl mx-auto bg-white p-6 rounded-xl shadow-lg border border-purple-200">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-purple-600 mb-3">Personalize Your Item</h2>
          {renderEditor()}
        </div>

        <div className="mt-6 pt-4 border-t border-purple-200 flex flex-col sm:flex-row justify-between items-center gap-3">
          <button 
            onClick={handleSaveProgress} 
            disabled={saveStatus === 'saving'}
            className="w-full sm:w-auto px-6 py-2.5 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-md shadow-sm inline-flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:bg-purple-300"
          >
            {saveStatus === 'saving' ? <Loader2 size={18} className="animate-spin"/> : <Save size={18}/>}
            {saveStatus === 'saved' ? 'Saved!' : saveStatus === 'error' ? 'Save Failed' : 'Save Progress'}
          </button>
          
          <button 
            onClick={() => setShowGiftingForm(true)}
            className="w-full sm:w-auto px-6 py-2.5 text-sm font-medium text-purple-700 bg-purple-100 hover:bg-purple-200 rounded-md shadow-sm inline-flex items-center justify-center gap-2 border border-purple-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
          >
            <GiftIcon size={18}/> Send as a Gift
          </button>
        </div>
         <p className="text-xs text-stone-500 mt-4 text-center">
            Access Key: {accessKey} (Keep this private)
        </p>
      </main>
      
      {showGiftingForm && creationData && (
        <ClientGiftingForm 
          creationId={creationData.creationId}
          currentPersonalizedData={personalizedData}
          onGiftSent={handleGiftSent}
          onCancel={() => setShowGiftingForm(false)}
        />
      )}
      
      <footer className="text-center mt-12 py-6 border-t border-slate-200">
        <p className="text-sm text-stone-500">&copy; {new Date().getFullYear()} Studio Etsy. Powered by AI Play Studio.</p>
      </footer>
    </div>
  );
};
