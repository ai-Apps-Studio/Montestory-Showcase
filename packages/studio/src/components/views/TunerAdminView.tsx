/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { Button } from 'packages/studio/src/components/ui/Button';
import { Input } from 'packages/shared/components/ui/Input';
import { Label } from 'packages/studio/src/components/ui/Label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from 'packages/studio/src/components/ui/Card';
import { Loader2, UserPlus, UserMinus, DatabaseZap, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from 'packages/shared/components/ui/PageHeader';
import { ConfirmDialog } from 'packages/studio/src/components/ui/ConfirmDialog';

const functions = getFunctions();
// Correctly reference the functions with their codebase prefix
const grantAdminRoleCallable = httpsCallable(functions, 'sparky-tuner-grantAdminRole');
const revokeAdminRoleCallable = httpsCallable(functions, 'sparky-tuner-revokeAdminRole');
const seedGoldenExamplesCallable = httpsCallable(functions, 'sparky-tuner-seedGoldenExamples');

export function TunerAdminView() {
    const [isGranting, setIsGranting] = useState(false);
    const [isSeeding, setIsSeeding] = useState(false);
    const [isRevoking, setIsRevoking] = useState(false);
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

    const handleRevokeAdminRole = useCallback(async () => {
        if (!uidToMakeAdmin.trim()) {
            toast.error('Please enter a User UID to revoke admin rights.');
            return;
        }
        setIsRevoking(true);
        try {
            const result = await revokeAdminRoleCallable({ uid: uidToMakeAdmin });
            toast.success((result.data as { message: string }).message);
            setUidToMakeAdmin('');
        } catch (error: any) {
            console.error('Error revoking admin role:', error);
            toast.error(`Error: ${error.message}`);
        } finally {
            setIsRevoking(false);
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
                        <CardDescription>Grant or revoke administrator privileges for a user by their UID.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label htmlFor="user-uid">User UID</Label>
                            <div className="flex items-center gap-2 mt-1">
                                <Input
                                    id="user-uid"
                                    placeholder="Enter User UID"
                                    value={uidToMakeAdmin}
                                    onChange={(e) => setUidToMakeAdmin(e.target.value)}
                                    disabled={isGranting || isSeeding || isRevoking}
                                />
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="flex justify-end gap-2">
                        <ConfirmDialog
                            trigger={
                                <Button variant="destructive" disabled={isGranting || isSeeding || isRevoking || !uidToMakeAdmin}>
                                    {isRevoking ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserMinus className="mr-2 h-4 w-4" />}
                                    Revoke
                                </Button>
                            }
                            title="Are you sure you want to revoke admin privileges?"
                            description={`This will remove all administrator rights from the user with UID: ${uidToMakeAdmin}. This action cannot be undone easily.`}
                            onConfirm={handleRevokeAdminRole}
                            confirmText="Yes, Revoke"
                            confirmVariant="destructive"
                        />
                        <Button onClick={handleGrantAdminRole} disabled={isGranting || isSeeding || isRevoking || !uidToMakeAdmin}>
                            {isGranting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                            Grant
                        </Button>
                    </CardFooter>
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
                                <Button variant="secondary" disabled={isGranting || isSeeding || isRevoking}>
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