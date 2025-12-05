import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { CollegeCombobox } from '@/components/CollegeCombobox';
import { MajorCombobox } from '@/components/MajorCombobox';
import { ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { useDemo } from '@/context/DemoContext';

const US_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut',
  'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa',
  'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan',
  'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire',
  'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio',
  'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
  'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia',
  'Wisconsin', 'Wyoming'
];

const Onboarding = () => {
  const [step, setStep] = useState(1);
  const [state, setState] = useState('');
  const [communityCollege, setCommunityCollege] = useState('');
  const [targetUniversity, setTargetUniversity] = useState('');
  const [major, setMajor] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isDemo, demoOnboarding, setDemoOnboarding } = useDemo();

  const progress = (step / 4) * 100;

  useEffect(() => {
    const checkOnboarding = async () => {
      if (isDemo) {
        if (demoOnboarding?.completed) {
          navigate('/dashboard');
        }
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate('/auth');
        return;
      }

      const { data } = await supabase
        .from('onboarding_data')
        .select('completed')
        .eq('user_id', session.user.id)
        .single();

      if (data?.completed) {
        navigate('/dashboard');
      }
    };
    checkOnboarding();
  }, [navigate, isDemo, demoOnboarding]);

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      if (isDemo) {
        setDemoOnboarding({
          state,
          community_college: communityCollege,
          target_university: targetUniversity,
          major,
          completed: true,
          required_credits: 60, // Default for demo
          program_requirements: { gen_ed: 30, major: 25, elective: 5 } // Default for demo
        });

        toast({
          title: 'Setup Complete!',
          description: 'Demo mode configured.',
        });
        navigate('/dashboard');
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('No session');

      // Save onboarding data
      await supabase.from('onboarding_data').upsert({
        user_id: session.user.id,
        state,
        community_college: communityCollege,
        target_university: targetUniversity,
        major,
        completed: true,
      });

      toast({
        title: 'Setup Complete!',
        description: 'Your transfer tracker is ready.',
      });

      navigate('/dashboard');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return state !== '';
      case 2:
        return communityCollege !== '';
      case 3:
        return targetUniversity !== '';
      case 4:
        return major !== '';
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-50 p-4">
      <Card className="w-full max-w-2xl liquid-glass border-none bg-transparent shadow-2xl">
        <CardHeader className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden">
                <img src="/logo.png" alt="Transfer Tracker Logo" className="w-full h-full object-contain invert" />
              </div>
              <div>
                <CardTitle className="text-2xl text-slate-900">Smart Setup</CardTitle>
                <CardDescription className="text-slate-500">Step {step} of 4</CardDescription>
              </div>
            </div>
          </div>
          <Progress value={progress} className="h-2" />
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="space-y-2">
                <Label htmlFor="state" className="text-lg font-semibold text-slate-900">
                  Select Your State
                </Label>
                <Select value={state} onValueChange={setState}>
                  <SelectTrigger className="border-2 h-12 bg-white text-slate-900">
                    <SelectValue placeholder="Choose a state" />
                  </SelectTrigger>
                  <SelectContent className="max-h-64">
                    {US_STATES.map(s => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="space-y-2">
                <Label htmlFor="college" className="text-lg font-semibold text-slate-900">
                  Current Community College
                </Label>
                <CollegeCombobox
                  value={communityCollege}
                  onChange={setCommunityCollege}
                  placeholder="Search for your community college..."
                  label="Community College"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="space-y-2">
                <Label htmlFor="university" className="text-lg font-semibold text-slate-900">
                  Target University
                </Label>
                <CollegeCombobox
                  value={targetUniversity}
                  onChange={setTargetUniversity}
                  placeholder="Search for your target university..."
                  label="Target University"
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="space-y-2">
                <Label htmlFor="major" className="text-lg font-semibold text-slate-900">
                  Intended Major
                </Label>
                <MajorCombobox value={major} onChange={setMajor} />
                {major && (
                  <p className="text-sm text-muted-foreground mt-2">
                    You can upload your transfer guide in the next step.
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            {step > 1 && (
              <Button
                variant="outline"
                onClick={handleBack}
                className="border-2 bg-white text-slate-900 hover:bg-slate-50"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Back
              </Button>
            )}
            <Button
              onClick={step === 4 ? handleComplete : handleNext}
              disabled={!canProceed() || loading}
              className="ml-auto bg-gradient-to-r from-primary to-accent hover:opacity-90"
            >
              {step === 4 ? (
                loading ? (
                  'Setting up...'
                ) : (
                  <>
                    <Check className="w-4 h-4 mr-1" />
                    Complete Setup
                  </>
                )
              ) : (
                <>
                  Next
                  <ChevronRight className="w-4 h-4 ml-1" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div >
  );
};

export default Onboarding;
