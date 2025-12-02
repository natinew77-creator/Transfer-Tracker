import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Bell, X } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';

interface Task {
    id: string;
    title: string;
    reminder_date?: string | null;
}

export const GlobalReminder = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [activeReminder, setActiveReminder] = useState<Task | null>(null);
    const navigate = useNavigate();

    // Fetch tasks on mount and periodically
    useEffect(() => {
        const fetchTasks = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            const { data } = await supabase
                .from('tasks')
                .select('id, title, reminder_date')
                .eq('user_id', session.user.id)
                .not('reminder_date', 'is', null);

            if (data) setTasks(data);
        };

        fetchTasks();
        const interval = setInterval(fetchTasks, 60000); // Refresh task list every minute
        return () => clearInterval(interval);
    }, []);

    // Poll for due reminders
    useEffect(() => {
        const checkReminders = () => {
            const now = new Date();
            tasks.forEach(task => {
                if (task.reminder_date) {
                    const reminderTime = new Date(task.reminder_date);
                    const timeDiff = now.getTime() - reminderTime.getTime();

                    // Check if reminder is due (within the last 30 seconds to avoid double firing)
                    // We use a shorter window here to be precise
                    if (timeDiff >= 0 && timeDiff < 30000) {
                        // Show reminder
                        setActiveReminder(task);

                        // Play sound (optional, but good for "allover" feel)
                        // const audio = new Audio('/notification.mp3');
                        // audio.play().catch(e => console.log('Audio play failed', e));

                        // Auto-dismiss after 30 seconds
                        setTimeout(() => {
                            setActiveReminder(null);
                        }, 30000);
                    }
                }
            });
        };

        const interval = setInterval(checkReminders, 10000); // Check every 10 seconds
        return () => clearInterval(interval);
    }, [tasks]);

    if (!activeReminder) return null;

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/20 backdrop-blur-sm animate-in fade-in duration-300">
            <div
                className="liquid-glass p-8 max-w-md w-full mx-4 relative cursor-pointer hover:scale-105 transition-transform duration-300"
                onClick={() => {
                    setActiveReminder(null);
                    navigate('/tasks');
                }}
            >
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        setActiveReminder(null);
                    }}
                    className="absolute top-4 right-4 text-slate-500 hover:text-slate-900 transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>

                <div className="flex flex-col items-center text-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shadow-[0_0_20px_rgba(37,99,235,0.3)]">
                        <Bell className="w-8 h-8 animate-bounce" />
                    </div>

                    <div className="space-y-2">
                        <h3 className="text-2xl font-bold text-slate-900">Reminder Due!</h3>
                        <p className="text-lg text-slate-700 font-medium">{activeReminder.title}</p>
                        <p className="text-sm text-slate-500">
                            {activeReminder.reminder_date && format(new Date(activeReminder.reminder_date), 'h:mm a')}
                        </p>
                    </div>

                    <div className="pt-2 flex flex-col items-center gap-2">
                        <Button
                            className="liquid-button px-8"
                            onClick={(e) => {
                                e.stopPropagation();
                                setActiveReminder(null);
                                navigate('/tasks');
                            }}
                        >
                            View Task
                        </Button>
                        <span className="text-xs text-slate-500 animate-pulse">
                            Click anywhere to view
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};
