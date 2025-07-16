

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc, query, orderBy, Timestamp } from 'firebase/firestore';
import { db } from './src/firebase';
import type { UserProfile } from './src/types';
import { Loader2, Users, AlertCircle, Info as InfoIcon, XCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from './AuthContext';

const AdminPanel: React.FC = () => {
  const { currentUser } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingChanges, setPendingChanges] = useState<Record<string, 'free' | 'premium' | 'creator'>>({});
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const usersQuery = query(collection(db, "users"), orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(usersQuery);
        const fetchedUsers = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as UserProfile));
        setUsers(fetchedUsers);
      } catch (err: any) {
        setError(err.message || "Failed to fetch users.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const handlePlanChange = (userId: string, newPlan: 'free' | 'premium' | 'creator') => {
    if (!userId) return;
    setPendingChanges(prev => ({
      ...prev,
      [userId]: newPlan
    }));
  };

  const handleAcceptChanges = async () => {
    if (Object.keys(pendingChanges).length === 0) return;
    
    setIsLoading(true);
    setError(null);
    setInfo("Applying changes...");

    try {
      const promises = Object.entries(pendingChanges).map(([userId, newPlan]) => {
        const userDocRef = doc(db, "users", userId);
        return updateDoc(userDocRef, { plan: newPlan });
      });
      await Promise.all(promises);
      
      setUsers(prevUsers => prevUsers.map(u => pendingChanges[u.id] ? { ...u, plan: pendingChanges[u.id] } : u));
      setPendingChanges({});
      setInfo("All pending changes have been applied successfully.");
    } catch (err: any) {
      setError(`Failed to apply changes: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };
  
  const formatDate = (timestamp: Timestamp | undefined) => {
    if (!timestamp) return 'N/A';
    return timestamp.toDate().toLocaleDateString();
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-slate-100 min-h-screen">
      <header className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-purple-700">Admin Panel - Users</h1>
        <p className="text-slate-600 mt-1">Manage users and their roles/plans.</p>
      </header>

      {Object.keys(pendingChanges).length > 0 && (
        <div className="mb-4 p-4 bg-yellow-100 border border-yellow-400 rounded-md flex justify-between items-center shadow">
          <p className="text-yellow-800 font-semibold">You have {Object.keys(pendingChanges).length} pending change(s).</p>
          <button onClick={handleAcceptChanges} className="btn-success-outline flex items-center gap-2" disabled={isLoading}>
            {isLoading ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18}/>} Accept Changes
          </button>
        </div>
      )}
      {isLoading && <div className="flex justify-center my-6"><Loader2 size={32} className="animate-spin text-purple-600"/></div>}
      {error && <div role="alert" className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md flex items-center gap-2"><AlertCircle size={20}/>{error} <button onClick={()=>setError(null)} className="ml-auto"><XCircle size={18}/></button></div>}
      {info && <div role="status" className="mb-4 p-3 bg-sky-100 border border-sky-400 text-sky-700 rounded-md flex items-center gap-2"><InfoIcon size={20}/>{info}  <button onClick={()=>setInfo(null)} className="ml-auto"><XCircle size={18}/></button></div>}

      <div className="bg-white shadow-xl rounded-lg border border-purple-200 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-purple-200">
                <thead className="bg-purple-50">
                <tr>
                    {['User', 'Plan', 'Admin Status', 'Created At', 'Actions'].map(header => (
                        <th key={header} scope="col" className="px-6 py-3 text-left text-xs font-semibold text-purple-600 uppercase tracking-wider">{header}</th>
                    ))}
                </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                {!isLoading && users.map(user => (
                    <tr key={user.id} className="hover:bg-purple-50/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-purple-800">{user.displayName}</div>
                        <div className="text-xs text-slate-500">{user.email}</div>
                        <div className="text-xs text-slate-400">{user.id}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            user.plan === 'premium' ? 'bg-green-100 text-green-800' :
                            (pendingChanges[user.id] || user.plan) === 'creator' ? 'bg-indigo-100 text-indigo-800' :
                            'bg-slate-100 text-slate-800'
                        }`}>
                            {user.plan}
                        </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {user.isAdmin && <ShieldCheck size={20} className="text-yellow-500" />}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {formatDate(user.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <select 
                            value={pendingChanges[user.id] || user.plan}
                            onChange={(e) => handlePlanChange(user.id, e.target.value as 'free' | 'premium' | 'creator')}
                            disabled={user.id === currentUser?.uid}
                            className="form-select bg-white text-xs py-1 px-2 w-auto disabled:bg-slate-200 disabled:cursor-not-allowed"
                            title={user.id === currentUser?.uid ? "Cannot change your own plan" : "Change user plan"}
                        >
                            <option value="free">Free</option>
                            <option value="premium">Premium</option>
                            <option value="creator">Creator</option>
                        </select>
                    </td>
                    </tr>
                ))}
                </tbody>
            </table>
            {!isLoading && users.length === 0 && (
                <div className="text-center py-8 text-slate-500">No users found.</div>
            )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;