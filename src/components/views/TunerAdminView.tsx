/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/Card';
import { Loader2, UserPlus, DatabaseZap, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '@/components/ui/PageHeader';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

const functions = getFunctions();
const grantAdminRoleCallable = httpsCallable(functions, 'grantAdminRole');
const seedGoldenExamplesCallable = httpsCallable(functions, 'seedGoldenExamples');

export function TunerAdminView() {
    const [isGranting, setIsGranting] = useState(false);
    const [isSeeding, setIsSeeding] = useState(false);
    const [uidToMakeAdmin, setUidToMakeAdmin] = useState('');

    const handleGrantAdminRole = useCallback(async () => {
        if (!uidToMakeAdmin.trim()) {
            toast.error('Please enter a User UID.');
            return;
        }
        setIsGranting(true);
        try {
            const result = await grantAdminRoleCallable({ uid: uidToMakeAdmin });
            toast.success((result.data as { message: string }).message);
            setUidToMakeAdmin('');
        } catch (error: any) {
            console.error('Error granting admin role:', error);
            toast.error(`Error: ${error.message}`);
        } finally {
            setIsGranting(false);
        }
    }, [uidToMakeAdmin]);

    const handleSeedExamples = useCallback(async () => {
        setIsSeeding(true);
        try {
            // The backend function reads the file path internally, no need to pass arguments.
            const result = await seedGoldenExamplesCallable();
            toast.success((result.data as { message: string }).message);
        } catch (error: any) {
            console.error('Error seeding database:', error);
            toast.error(`Error: ${error.message}`);
        } finally {
            setIsSeeding(false);
        }
    }, []);

    return (
        <main className="container mx-auto p-4 sm:p-6">
            <PageHeader title="Admin Panel" description="Manage users and application data." />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 animate-in fade-in-50">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><ShieldCheck /> User Management</CardTitle>
                        <CardDescription>Grant administrator privileges to a user by their UID.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-2">
                            <Input
                                placeholder="Enter User UID"
                                value={uidToMakeAdmin}
                                onChange={(e) => setUidToMakeAdmin(e.target.value)}
                                disabled={isGranting || isSeeding}
                            />
                            <Button onClick={handleGrantAdminRole} disabled={isGranting || isSeeding || !uidToMakeAdmin}>
                                {isGranting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                                Grant Admin
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><DatabaseZap /> Database Management</CardTitle>
                        <CardDescription>Populate the database with initial templates from the project's data file.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 p-3 rounded-md">
                            <strong>Warning:</strong> This action should only be run once on a new project. Running it again may create duplicate entries.
                        </p>
                    </CardContent>
                    <CardFooter>
                        <ConfirmDialog
                            trigger={
                                <Button variant="destructive" disabled={isGranting || isSeeding}>
                                    {isSeeding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <DatabaseZap className="mr-2 h-4 w-4" />}
                                    Seed Golden Examples
                                </Button>
                            }
                            title="Are you absolutely sure?"
                            description="This action will populate the database with the golden examples. It is not recommended to run this on a database that has already been seeded."
                            onConfirm={handleSeedExamples}
                        />
                    </CardFooter>
                </Card>
            </div>
        </main>
    );
}