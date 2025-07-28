/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Loader2, UserPlus, Database, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const functions = getFunctions();
const grantAdminRoleCallable = httpsCallable(functions, 'grantAdminRole');
const seedGoldenExamplesCallable = httpsCallable(functions, 'seedGoldenExamples');

export function TunerAdminView() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [uidToMakeAdmin, setUidToMakeAdmin] = useState('');

    const handleGrantAdminRole = async () => {
        if (!uidToMakeAdmin.trim()) {
            toast.error('Please enter a User UID.');
            return;
        }
        setIsSubmitting(true);
        try {
            const result = await grantAdminRoleCallable({ uid: uidToMakeAdmin });
            toast.success((result.data as { message: string }).message);
            setUidToMakeAdmin('');
        } catch (error: any) {
            console.error('Error granting admin role:', error);
            toast.error(`Error: ${error.message}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSeedExamples = async () => {
        if (!window.confirm("Are you sure you want to seed the database with golden examples? This can create duplicate entries if run multiple times.")) {
            return;
        }
        setIsSubmitting(true);
        try {
            const result = await seedGoldenExamplesCallable({ filePath: 'training_data.jsonl' });
            toast.success((result.data as { message: string }).message);
        } catch (error: any) {
            console.error('Error seeding database:', error);
            toast.error(`Error: ${error.message}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><UserPlus /> Grant Admin Role</CardTitle>
                    <CardDescription>Enter a User UID to grant them administrator privileges.</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center gap-2">
                    <Input
                        placeholder="User UID"
                        value={uidToMakeAdmin}
                        onChange={(e) => setUidToMakeAdmin(e.target.value)}
                        disabled={isSubmitting}
                    />
                    <Button onClick={handleGrantAdminRole} disabled={isSubmitting || !uidToMakeAdmin}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Grant Admin
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Database /> Database Seeding</CardTitle>
                    <CardDescription>Populate the database with initial templates from the `training_data.jsonl` file.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button variant="destructive" onClick={handleSeedExamples} disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        <AlertCircle className="mr-2 h-4 w-4" /> Seed Golden Examples
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}