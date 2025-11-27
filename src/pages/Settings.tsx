import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save, User, ArrowLeft, GraduationCap, Shield, Lock, Smartphone, Download, FileText, Target, AlertTriangle } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { AnimatePresence, motion } from 'framer-motion';

const Settings = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);

    // Form State
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [communityCollege, setCommunityCollege] = useState('');
    const [targetUniversity, setTargetUniversity] = useState('');
    const [major, setMajor] = useState('');
    const [requiredCredits, setRequiredCredits] = useState('60');
    const [targetGpa, setTargetGpa] = useState('3.5');
    const [isDirty, setIsDirty] = useState(false);

    useEffect(() => {
        loadProfile();
    }, []);

    const handleInputChange = (setter: (value: string) => void, value: string) => {
        setter(value);
        setIsDirty(true);
    };

    const loadProfile = async () => {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                navigate('/auth');
                return;
            }

            setUserId(session.user.id);
            setEmail(session.user.email || '');

            // Fetch Profile
            const { data: profile } = await supabase
                .from('profiles')
                .select('full_name')
                .eq('id', session.user.id)
                .single();

            if (profile) {
                setFullName(profile.full_name || '');
            }

            // Fetch Onboarding Data
            const { data: onboarding } = await supabase
                .from('onboarding_data')
                .select('*')
                .eq('user_id', session.user.id)
                .single();

            if (onboarding) {
                setCommunityCollege(onboarding.community_college || '');
                setTargetUniversity(onboarding.target_university || '');
                setMajor(onboarding.major || '');
                setRequiredCredits(onboarding.required_credits?.toString() || '60');
                if (onboarding.target_gpa) setTargetGpa(onboarding.target_gpa.toString());
            }
        } catch (error: any) {
            toast({
                title: 'Error loading profile',
                description: error.message,
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userId) return;

        setSaving(true);
        try {
            // Update Profile
            const { error: profileError } = await supabase
                .from('profiles')
                .update({ full_name: fullName })
                .eq('id', userId);

            if (profileError) throw profileError;

            // Update Onboarding Data
            const { error: onboardingError } = await supabase
                .from('onboarding_data')
                .update({
                    community_college: communityCollege,
                    target_university: targetUniversity,
                    major: major,
                    required_credits: parseFloat(requiredCredits) || 60,
                    target_gpa: parseFloat(targetGpa) || 3.5,
                })
                .eq('user_id', userId);

            if (onboardingError) throw onboardingError;

            toast({
                title: 'Settings saved',
                description: 'Your profile has been updated successfully.',
            });
            setIsDirty(false);
        } catch (error: any) {
            toast({
                title: 'Error saving settings',
                description: error.message,
                variant: 'destructive',
            });
        } finally {
            setSaving(false);
        }
    };

    const handleDownloadPDF = () => {
        const doc = new jsPDF();

        // Header
        doc.setFontSize(20);
        doc.setTextColor(40, 40, 40);
        doc.text('Transfer Tracker Plan', 20, 20);

        doc.setFontSize(12);
        doc.setTextColor(100, 100, 100);
        doc.text(`Generated for: ${fullName}`, 20, 30);
        doc.text(`Target: ${targetUniversity}`, 20, 36);
        doc.text(`Major: ${major}`, 20, 42);

        // Content
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        doc.text('Transfer Goals', 20, 55);

        doc.setFontSize(10);
        doc.text(`Community College: ${communityCollege}`, 20, 65);
        doc.text(`Required Credits: ${requiredCredits}`, 20, 70);

        doc.setDrawColor(200, 200, 200);
        doc.line(20, 75, 190, 75);

        doc.setFontSize(10);
        doc.setTextColor(150, 150, 150);
        doc.text('This document is a summary of your current transfer plan.', 20, 85);
        doc.text('Visit transfer-tracker.com for real-time updates.', 20, 90);

        doc.save('transfer-plan.pdf');

        toast({
            title: 'Download Started',
            description: 'Your transfer plan PDF is being generated.',
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4 md:p-8">
            <div className="max-w-2xl mx-auto space-y-6">
                <Button variant="ghost" onClick={() => navigate('/dashboard')} className="gap-2 pl-0 hover:bg-transparent hover:text-primary">
                    <ArrowLeft className="w-4 h-4" /> Back to Dashboard
                </Button>

                <div className="flex items-center gap-3 mb-8">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
                        <User className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold">Settings</h1>
                        <p className="text-muted-foreground">Manage your profile and transfer goals</p>
                    </div>
                </div>

                <form onSubmit={handleSave} className="space-y-6">
                    {/* Personal Info Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Personal Information</CardTitle>
                            <CardDescription>Update your personal details</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input id="email" value={email} disabled className="bg-muted" />
                                <p className="text-xs text-muted-foreground">Email cannot be changed.</p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="fullName">Full Name</Label>
                                <Input
                                    id="fullName"
                                    value={fullName}
                                    onChange={(e) => handleInputChange(setFullName, e.target.value)}
                                    placeholder="Your Name"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Transfer Goals Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Transfer Goals</CardTitle>
                            <CardDescription>Update your academic targets</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="college">Current College</Label>
                                    <Input
                                        id="college"
                                        value={communityCollege}
                                        onChange={(e) => handleInputChange(setCommunityCollege, e.target.value)}
                                        placeholder="e.g. Montgomery College"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="university">Target University</Label>
                                    <Input
                                        id="university"
                                        value={targetUniversity}
                                        onChange={(e) => handleInputChange(setTargetUniversity, e.target.value)}
                                        placeholder="e.g. UMD"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="major">Major</Label>
                                <Input
                                    id="major"
                                    value={major}
                                    onChange={(e) => handleInputChange(setMajor, e.target.value)}
                                    placeholder="e.g. Computer Science"
                                />
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="credits">Total Credits Required</Label>
                                    <div className="relative">
                                        <GraduationCap className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="credits"
                                            type="number"
                                            value={requiredCredits}
                                            onChange={(e) => handleInputChange(setRequiredCredits, e.target.value)}
                                            className="pl-9"
                                            placeholder="60"
                                        />
                                    </div>
                                    <p className="text-xs text-muted-foreground">Usually 60 credits for an Associate's degree.</p>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="gpa">Target GPA</Label>
                                    <div className="relative">
                                        <Target className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="gpa"
                                            type="number"
                                            step="0.1"
                                            value={targetGpa}
                                            onChange={(e) => handleInputChange(setTargetGpa, e.target.value)}
                                            className="pl-9"
                                            placeholder="3.5"
                                        />
                                    </div>
                                    <p className="text-xs text-muted-foreground">Your goal for transfer admission.</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Security Settings */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Shield className="w-5 h-5 text-primary" />
                                Security
                            </CardTitle>
                            <CardDescription>Manage your account security</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between p-4 rounded-lg border bg-card/50">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-full bg-primary/10 text-primary">
                                        <Lock className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="font-medium">Password</p>
                                        <p className="text-sm text-muted-foreground">Last changed 3 months ago</p>
                                    </div>
                                </div>
                                <Button variant="outline" size="sm" onClick={() => navigate('/reset-password')}>
                                    Change
                                </Button>
                            </div>
                            <div className="flex items-center justify-between p-4 rounded-lg border bg-card/50">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-full bg-primary/10 text-primary">
                                        <Smartphone className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="font-medium">Two-Factor Authentication</p>
                                        <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-muted-foreground">Coming Soon</span>
                                    <Button variant="outline" size="sm" disabled>
                                        Enable
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Export Data */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Download className="w-5 h-5 text-primary" />
                                Export Data
                            </CardTitle>
                            <CardDescription>Download your transfer plan</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button
                                type="button"
                                variant="outline"
                                className="w-full h-auto py-4 justify-start gap-4 hover:bg-primary/5 border-primary/20"
                                onClick={handleDownloadPDF}
                            >
                                <div className="p-2 rounded-full bg-primary/10 text-primary">
                                    <FileText className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                    <p className="font-semibold">Download Transfer Plan (PDF)</p>
                                    <p className="text-xs text-muted-foreground">Includes your course list, GPA, and timeline.</p>
                                </div>
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Danger Zone */}
                    <Card className="border-destructive/20">
                        <CardHeader>
                            <CardTitle className="text-destructive flex items-center gap-2">
                                <AlertTriangle className="w-5 h-5" />
                                Danger Zone
                            </CardTitle>
                            <CardDescription>Irreversible account actions</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between p-4 rounded-lg border border-destructive/20 bg-destructive/5">
                                <div>
                                    <p className="font-medium text-destructive">Delete Account</p>
                                    <p className="text-sm text-muted-foreground">Permanently delete your account and all data.</p>
                                </div>
                                <Button variant="destructive" size="sm">
                                    Delete Account
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Sticky Save Bar */}
                    <AnimatePresence>
                        {isDirty && (
                            <motion.div
                                initial={{ y: 100, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: 100, opacity: 0 }}
                                className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-md px-4 z-50"
                            >
                                <div className="glass-panel p-4 rounded-2xl flex items-center justify-between shadow-2xl border-primary/20">
                                    <p className="text-sm font-medium pl-2">Unsaved changes</p>
                                    <div className="flex gap-2">
                                        <Button type="button" variant="ghost" size="sm" onClick={() => window.location.reload()}>
                                            Reset
                                        </Button>
                                        <Button type="submit" disabled={saving} className="bg-primary text-primary-foreground shadow-lg hover:shadow-primary/25">
                                            {saving ? (
                                                <>
                                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                    Saving...
                                                </>
                                            ) : (
                                                <>
                                                    <Save className="mr-2 h-4 w-4" />
                                                    Save Changes
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </form>
            </div>
        </div>
    );
};

export default Settings;
