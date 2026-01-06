import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save, Shield, Lock, Download, FileText, Target, AlertTriangle, GraduationCap, X } from 'lucide-react';
import { jsPDF } from 'jspdf';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { useDemo } from '@/context/DemoContext';

const SettingsPage = () => {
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

    // Password Change State
    const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
    const [passwordStep, setPasswordStep] = useState<'verify' | 'update'>('verify');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [passwordLoading, setPasswordLoading] = useState(false);

    const { isDemo, demoOnboarding, setDemoOnboarding, demoCourses } = useDemo();

    const loadProfile = useCallback(async () => {
        try {
            if (isDemo) {
                setUserId('demo-user');
                setEmail('guest@demo.com');
                setFullName('Guest User');

                if (demoOnboarding) {
                    setCommunityCollege(demoOnboarding.community_college || '');
                    setTargetUniversity(demoOnboarding.target_university || '');
                    setMajor(demoOnboarding.major || '');
                    setRequiredCredits(demoOnboarding.required_credits?.toString() || '60');
                    if (demoOnboarding.target_gpa) setTargetGpa(demoOnboarding.target_gpa.toString());
                }
                setLoading(false);
                return;
            }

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
            if (import.meta.env.DEV) console.error('Error loading profile:', error);
            toast({
                title: 'Error loading profile',
                description: error.message,
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    }, [isDemo, demoOnboarding, navigate, toast]);

    useEffect(() => {

        loadProfile();
    }, [loadProfile]);

    const handleInputChange = (setter: (value: string) => void, value: string) => {
        setter(value);
        setIsDirty(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userId) return;

        setSaving(true);
        try {
            if (isDemo) {
                setDemoOnboarding({
                    ...demoOnboarding,
                    community_college: communityCollege,
                    target_university: targetUniversity,
                    major: major,
                    required_credits: parseFloat(requiredCredits) || 60,
                    target_gpa: parseFloat(targetGpa) || 3.5,
                });
                toast({
                    title: 'Settings saved',
                    description: 'Your profile has been updated successfully (Demo).',
                });
                setIsDirty(false);
                setSaving(false);
                return;
            }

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

    const handleDeleteAccount = async () => {
        if (!userId) return;
        setLoading(true);
        try {
            if (isDemo) {
                // In demo mode, "deleting account" just resets the demo and goes to auth
                navigate('/auth');
                toast({
                    title: 'Demo Session Ended',
                    description: 'Your demo session has been cleared.',
                });
                return;
            }

            await supabase.from('tasks').delete().eq('user_id', userId);
            await supabase.from('user_courses').delete().eq('user_id', userId);
            await supabase.from('chat_sessions').delete().eq('user_id', userId);
            await supabase.from('onboarding_data').delete().eq('user_id', userId);
            await supabase.from('profiles').delete().eq('id', userId);
            await supabase.auth.signOut();

            toast({
                title: 'Account deleted',
                description: 'Your account data has been removed.',
            });
            navigate('/auth');
        } catch (error: any) {
            if (import.meta.env.DEV) console.error('Error deleting account:', error);
            toast({
                title: 'Error deleting account',
                description: 'Please contact support if this persists.',
                variant: 'destructive',
            });
            setLoading(false);
        }
    };

    const handleVerifyCurrentPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordLoading(true);
        try {
            const { error } = await supabase.auth.signInWithPassword({
                email: email,
                password: currentPassword,
            });

            if (error) throw error;

            setPasswordStep('update');
        } catch (error: any) {
            toast({
                title: 'Verification Failed',
                description: 'Incorrect password. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setPasswordLoading(false);
        }
    };

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordLoading(true);
        try {
            const { error } = await supabase.auth.updateUser({
                password: newPassword
            });

            if (error) throw error;

            toast({
                title: 'Success',
                description: 'Your password has been updated successfully.',
            });
            setIsPasswordDialogOpen(false);
            resetPasswordState();
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message,
                variant: 'destructive',
            });
        } finally {
            setPasswordLoading(false);
        }
    };

    const resetPasswordState = () => {
        setPasswordStep('verify');
        setCurrentPassword('');
        setNewPassword('');
    };

    const handleDownloadPDF = async () => {
        setSaving(true);
        try {
            if (!userId) return;

            let courses = [];
            if (isDemo) {
                // Use demoCourses from context, but we need to access it. 
                // Since we can't easily access demoCourses here without adding it to the hook destructuring,
                // let's assume we can get it from the context or pass it in.
                // Actually, we can just use the useDemo hook's demoCourses.
                // But wait, we destructured it at the top level.
                // Let's make sure we have access to it.
                // We need to update the destructuring at the top of the component first.
                // Ah, I already did that in a previous step.
                // So I can just use `demoCourses`.
                courses = demoCourses;
            } else {
                const { data } = await supabase
                    .from('user_courses')
                    .select('*')
                    .eq('user_id', userId)
                    .order('semester', { ascending: true });
                courses = data || [];
            }

            const doc = new jsPDF();
            let yPos = 20;

            doc.setFontSize(22);
            doc.setTextColor(30, 58, 138);
            doc.text('Transfer Tracker Plan', 20, yPos);
            yPos += 10;

            doc.setFontSize(12);
            doc.setTextColor(100, 100, 100);
            doc.text(`Generated for: ${fullName}`, 20, yPos);
            yPos += 6;
            doc.text(`Target: ${targetUniversity}`, 20, yPos);
            yPos += 6;
            doc.text(`Major: ${major}`, 20, yPos);
            yPos += 15;

            doc.setFontSize(16);
            doc.setTextColor(0, 0, 0);
            doc.text('Transfer Goals', 20, yPos);
            yPos += 8;

            doc.setFontSize(11);
            doc.setTextColor(60, 60, 60);
            doc.text(`Current College: ${communityCollege}`, 20, yPos);
            yPos += 6;
            doc.text(`Required Credits: ${requiredCredits}`, 20, yPos);
            yPos += 6;
            doc.text(`Target GPA: ${targetGpa}`, 20, yPos);
            yPos += 10;

            doc.setDrawColor(200, 200, 200);
            doc.line(20, yPos, 190, yPos);
            yPos += 15;

            doc.setFontSize(16);
            doc.setTextColor(0, 0, 0);
            doc.text('Your Course Plan', 20, yPos);
            yPos += 10;

            if (courses && courses.length > 0) {
                const semesters = ['First Semester', 'Second Semester', 'Third Semester', 'Fourth Semester'];
                const groupedCourses: Record<string, any[]> = {};

                courses.forEach(course => {
                    const sem = course.semester || 'Unscheduled';
                    if (!groupedCourses[sem]) groupedCourses[sem] = [];
                    groupedCourses[sem].push(course);
                });

                const sortedSemesters = Object.keys(groupedCourses).sort((a, b) => {
                    const aIndex = semesters.indexOf(a);
                    const bIndex = semesters.indexOf(b);
                    if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
                    if (aIndex !== -1) return -1;
                    if (bIndex !== -1) return 1;
                    return a.localeCompare(b);
                });

                sortedSemesters.forEach(semester => {
                    if (yPos > 250) {
                        doc.addPage();
                        yPos = 20;
                    }

                    doc.setFontSize(13);
                    doc.setTextColor(30, 58, 138);
                    doc.text(semester, 20, yPos);
                    yPos += 8;

                    doc.setFontSize(10);
                    doc.setTextColor(60, 60, 60);

                    groupedCourses[semester].forEach((course: any) => {
                        const statusSymbol = course.status === 'Completed' ? '[x]' : course.status === 'Enrolled' ? '[~]' : '[ ]';
                        const gradeText = course.grade ? ` - Grade: ${course.grade}` : '';
                        const creditsText = course.credits ? `(${course.credits} cr)` : '';

                        doc.text(`${statusSymbol} ${course.course_code}: ${course.course_name} ${creditsText}${gradeText}`, 25, yPos);
                        yPos += 6;
                    });
                    yPos += 6;
                });
            } else {
                doc.setFontSize(11);
                doc.setTextColor(100, 100, 100);
                doc.text('No courses added yet. Go to the Courses page to build your plan.', 20, yPos);
                yPos += 10;
            }

            yPos += 10;
            doc.setDrawColor(200, 200, 200);
            doc.line(20, yPos, 190, yPos);
            yPos += 15;

            if (yPos > 240) {
                doc.addPage();
                yPos = 20;
            }

            doc.setFontSize(16);
            doc.setTextColor(0, 0, 0);
            doc.text('Suggestions & Next Steps', 20, yPos);
            yPos += 10;

            doc.setFontSize(11);
            doc.setTextColor(60, 60, 60);
            const suggestions = [
                '• Regularly check with your advisor to ensure these courses transfer.',
                '• Aim to maintain a GPA above your target to increase admission chances.',
                '• Complete your English and Math requirements early.',
                '• Save syllabi for all completed courses in case they are needed for review.',
                '• Apply to your target university at least 6 months before the deadline.'
            ];

            suggestions.forEach(suggestion => {
                doc.text(suggestion, 20, yPos);
                yPos += 7;
            });

            const pageCount = (doc as any).internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(8);
                doc.setTextColor(150, 150, 150);
                doc.text(`Page ${i} of ${pageCount} - Generated by Transfer Tracker`, 105, 290, { align: 'center' });
            }

            doc.save('transfer-plan.pdf');
            toast({
                title: 'Download Complete',
                description: 'Your transfer plan has been downloaded.',
            });
        } catch (error: any) {
            if (import.meta.env.DEV) console.error('Error generating PDF:', error);
            toast({
                title: 'Error',
                description: 'Failed to generate PDF. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50/50">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-6">
            <div className="mb-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
                    <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
                    {targetUniversity && (
                        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/40 backdrop-blur-md border border-white/50 shadow-sm text-slate-800 text-sm font-medium hover:bg-white/60 transition-all cursor-default w-fit">
                            <GraduationCap className="w-4 h-4 text-blue-600" />
                            <span>Target: <span className="font-bold text-blue-700">{targetUniversity}</span></span>
                        </div>
                    )}
                </div>
                <p className="text-slate-500 mt-1">Manage your profile and transfer goals.</p>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
                {/* Personal Info Card */}
                <Card className="liquid-glass border-none bg-transparent">
                    <CardHeader>
                        <CardTitle className="text-slate-900">Personal Information</CardTitle>
                        <CardDescription className="text-slate-500">Update your personal details</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-slate-700">Email</Label>
                            <Input id="email" value={email} disabled className="bg-slate-50/50 border-slate-300 text-slate-500" />
                            <p className="text-xs text-slate-400">Email cannot be changed.</p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="fullName" className="text-slate-700">Full Name</Label>
                            <Input
                                id="fullName"
                                value={fullName}
                                onChange={(e) => handleInputChange(setFullName, e.target.value)}
                                placeholder="Your Name"
                                className="bg-white/80 border-slate-300 text-slate-900 focus:border-blue-500 focus:ring-blue-500"
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Transfer Goals Card */}
                <Card className="liquid-glass border-none bg-transparent">
                    <CardHeader>
                        <CardTitle className="text-slate-900">Transfer Goals</CardTitle>
                        <CardDescription className="text-slate-500">Update your academic targets</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="college" className="text-slate-700">Current College</Label>
                                <Input
                                    id="college"
                                    value={communityCollege}
                                    onChange={(e) => handleInputChange(setCommunityCollege, e.target.value)}
                                    placeholder="e.g. Montgomery College"
                                    className="bg-white/80 border-slate-300 text-slate-900 focus:border-blue-500 focus:ring-blue-500"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="university" className="text-slate-700">Target University</Label>
                                <Input
                                    id="university"
                                    value={targetUniversity}
                                    onChange={(e) => handleInputChange(setTargetUniversity, e.target.value)}
                                    placeholder="e.g. UMD"
                                    className="bg-white/80 border-slate-300 text-slate-900 focus:border-blue-500 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="major" className="text-slate-700">Major</Label>
                            <Input
                                id="major"
                                value={major}
                                onChange={(e) => handleInputChange(setMajor, e.target.value)}
                                placeholder="e.g. Computer Science"
                                className="bg-white/80 border-slate-300 text-slate-900 focus:border-blue-500 focus:ring-blue-500"
                            />
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="credits" className="text-slate-700">Total Credits Required</Label>
                                <div className="relative">
                                    <GraduationCap className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                    <Input
                                        id="credits"
                                        type="number"
                                        value={requiredCredits}
                                        onChange={(e) => handleInputChange(setRequiredCredits, e.target.value)}
                                        className="pl-9 bg-white/80 border-slate-300 text-slate-900 focus:border-blue-500 focus:ring-blue-500"
                                        placeholder="60"
                                    />
                                </div>
                                <p className="text-xs text-slate-400">Usually 60 credits for an Associate's degree.</p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="gpa" className="text-slate-700">Target GPA</Label>
                                <div className="relative">
                                    <Target className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                    <Input
                                        id="gpa"
                                        type="number"
                                        step="0.1"
                                        value={targetGpa}
                                        onChange={(e) => handleInputChange(setTargetGpa, e.target.value)}
                                        className="pl-9 bg-white/80 border-slate-300 text-slate-900 focus:border-blue-500 focus:ring-blue-500"
                                        placeholder="3.5"
                                    />
                                </div>
                                <p className="text-xs text-slate-400">Your goal for transfer admission.</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Security Settings */}
                <Card className="liquid-glass border-none bg-transparent">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-slate-900">
                            <Shield className="w-5 h-5 text-blue-600" />
                            Security
                        </CardTitle>
                        <CardDescription className="text-slate-500">Manage your account security</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between p-4 rounded-lg border border-slate-200 bg-white/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-full bg-blue-100 text-blue-600">
                                    <Lock className="w-4 h-4" />
                                </div>
                                <div>
                                    <p className="font-medium text-slate-900">Password</p>
                                    <p className="text-sm text-slate-500">Last changed 3 months ago</p>
                                </div>
                            </div>
                            <Dialog open={isPasswordDialogOpen} onOpenChange={(open) => {
                                setIsPasswordDialogOpen(open);
                                if (!open) resetPasswordState();
                            }}>
                                <DialogTrigger asChild>
                                    <Button type="button" variant="outline" size="sm" className="bg-white border-slate-200 text-blue-600 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200">
                                        Change
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-md bg-white border-none shadow-2xl">
                                    <DialogHeader className="space-y-4 text-center">
                                        <div className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                                            <X className="h-4 w-4 cursor-pointer" onClick={() => setIsPasswordDialogOpen(false)} />
                                            <span className="sr-only">Close</span>
                                        </div>
                                        <div className="mx-auto w-20 h-20 flex items-center justify-center mb-2">
                                            <img src="/logo.png" alt="Transfer Tracker Logo" className="w-full h-full object-contain invert" />
                                        </div>
                                        <DialogTitle className="text-2xl font-bold text-slate-900">
                                            {passwordStep === 'verify' ? 'Verify Identity' : 'Set New Password'}
                                        </DialogTitle>
                                        <DialogDescription className="text-slate-600">
                                            {passwordStep === 'verify'
                                                ? 'Please enter your current password to continue.'
                                                : 'Enter your new password below.'}
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-4 py-4">
                                        {passwordStep === 'verify' ? (
                                            <form onSubmit={handleVerifyCurrentPassword} className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="currentPassword" className="text-slate-700">Current Password</Label>
                                                    <Input
                                                        id="currentPassword"
                                                        type="password"
                                                        placeholder="••••••••"
                                                        value={currentPassword}
                                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                                        required
                                                        className="bg-white border-slate-200 focus:border-blue-500 focus:ring-blue-500 text-slate-900"
                                                    />
                                                </div>
                                                <Button
                                                    type="submit"
                                                    className="w-full bg-blue-600 text-white hover:bg-blue-700 font-bold h-11 shadow-md hover:shadow-lg transition-all"
                                                    disabled={passwordLoading}
                                                >
                                                    {passwordLoading ? (
                                                        <>
                                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                            Verifying...
                                                        </>
                                                    ) : (
                                                        'Verify Password'
                                                    )}
                                                </Button>
                                            </form>
                                        ) : (
                                            <form onSubmit={handleUpdatePassword} className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="newPassword" className="text-slate-700">New Password</Label>
                                                    <Input
                                                        id="newPassword"
                                                        type="password"
                                                        placeholder="••••••••"
                                                        value={newPassword}
                                                        onChange={(e) => setNewPassword(e.target.value)}
                                                        required
                                                        minLength={6}
                                                        className="bg-white border-slate-200 focus:border-blue-500 focus:ring-blue-500 text-slate-900"
                                                    />
                                                </div>
                                                <Button
                                                    type="submit"
                                                    className="w-full bg-blue-600 text-white hover:bg-blue-700 font-bold h-11 shadow-md hover:shadow-lg transition-all"
                                                    disabled={passwordLoading}
                                                >
                                                    {passwordLoading ? (
                                                        <>
                                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                            Updating...
                                                        </>
                                                    ) : (
                                                        'Update Password'
                                                    )}
                                                </Button>
                                            </form>
                                        )}
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </CardContent>
                </Card>

                {/* Export Data */}
                <Card className="liquid-glass border-none bg-transparent">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-slate-900">
                            <Download className="w-5 h-5 text-blue-600" />
                            Export Data
                        </CardTitle>
                        <CardDescription className="text-slate-500">Download your transfer plan</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full h-auto py-4 justify-start gap-4 bg-white/50 hover:bg-blue-50/50 border-slate-200 hover:border-blue-200 transition-all group"
                            onClick={handleDownloadPDF}
                        >
                            <div className="p-2 rounded-full bg-blue-100 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                <FileText className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                                <p className="font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">Download Transfer Plan (PDF)</p>
                                <p className="text-xs text-slate-500 group-hover:text-blue-600/80 transition-colors">Includes your course list, GPA, and timeline.</p>
                            </div>
                        </Button>
                    </CardContent>
                </Card>

                {/* Account Management */}
                <Card className="liquid-glass border-none bg-transparent">
                    <CardHeader>
                        <CardTitle className="text-slate-900 flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-slate-900" />
                            Account Management
                        </CardTitle>
                        <CardDescription className="text-slate-500">Manage account deletion</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between p-4 rounded-lg border border-red-100 bg-red-50">
                            <div>
                                <p className="font-medium text-red-700">Delete Account</p>
                                <p className="text-sm text-red-600/80">Permanently delete your account and all data.</p>
                            </div>
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button type="button" variant="destructive" size="sm" className="bg-red-600 hover:bg-red-700">
                                        Delete Account
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="bg-white">
                                    <AlertDialogHeader>
                                        <AlertDialogTitle className="text-red-600">Are you absolutely sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action cannot be undone. This will permanently delete your account and remove your data from our servers.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={handleDeleteAccount} className="bg-red-600 hover:bg-red-700 text-white">
                                            Yes, delete my account
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    </CardContent>
                </Card>

                {/* Sticky Save Bar - Simplified */}
                {isDirty && (
                    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-md px-4 z-50">
                        <div className="bg-slate-900 text-white p-4 rounded-2xl flex items-center justify-between shadow-2xl border border-slate-800">
                            <p className="text-sm font-medium pl-2">Unsaved changes</p>
                            <div className="flex gap-2">
                                <Button type="button" variant="ghost" size="sm" onClick={() => window.location.reload()} className="text-slate-300 hover:text-white hover:bg-slate-800">
                                    Reset
                                </Button>
                                <Button type="submit" disabled={saving} className="bg-blue-600 text-white hover:bg-blue-700 shadow-lg">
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
                    </div>
                )}
            </form>
        </div>
    );
};

export default SettingsPage;
