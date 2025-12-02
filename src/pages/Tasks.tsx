import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { CheckCircle2, Circle, Plus, Sparkles, Loader2, Calendar as CalendarIcon, MoreHorizontal, Pencil, Trash2, Check, MoreVertical, Edit2, Flag, BookOpen } from 'lucide-react';
import { parseTaskFromText } from '@/lib/gemini';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface Task {
    id: string;
    title: string;
    category: string;

    due_date?: string | null;
    status: string;
    course_id?: string | null;
}


const PREDEFINED_CATEGORIES = [
    'All',
    'General',
    'Application',
    'Exam',
    'Financial Aid',
    'Documentation',
    'Academic',
    'Personal'
];

const Tasks = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAiDialogOpen, setIsAiDialogOpen] = useState(false);
    const [aiInput, setAiInput] = useState('');
    const [isAiProcessing, setIsAiProcessing] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isOpen, setIsOpen] = useState(false); // New state for Create Task Dialog
    const [newTask, setNewTask] = useState<Omit<Task, 'id' | 'status'>>({
        title: '',
        due_date: '',
        category: '',
    });
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [aiTaskData, setAiTaskData] = useState<any>(null);
    const [profile, setProfile] = useState<any>(null);
    const [clarifyingQuestion, setClarifyingQuestion] = useState<string | null>(null);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const navigate = useNavigate();
    const { toast } = useToast();

    useEffect(() => {
        checkAuth();
        loadTasks();
        loadProfile();
    }, []);

    const checkAuth = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) navigate('/auth');
    };

    const loadTasks = async () => {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            const { data, error } = await supabase
                .from('tasks')
                .select('*')
                .eq('user_id', session.user.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setTasks(data || []);
        } catch (error: any) {
            // Silent error if table doesn't exist yet
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const loadProfile = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        const { data } = await supabase
            .from('onboarding_data')
            .select('*')
            .eq('user_id', session.user.id)
            .single();

        if (data) setProfile(data);
    };

    const handleAiParse = async () => {
        if (!aiInput.trim()) return;

        setIsAiProcessing(true);
        try {
            const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
            if (!apiKey) throw new Error('API Key missing');

            const taskData = await parseTaskFromText(aiInput, apiKey, profile);

            if (taskData.question) {
                setClarifyingQuestion(taskData.question);
                setAiInput(''); // Clear input for user to answer
                toast({
                    title: "Clarification Needed",
                    description: taskData.question,
                });
            } else {
                setAiTaskData(taskData);
                setShowConfirmation(true);
                setClarifyingQuestion(null);
            }
        } catch (error: any) {
            toast({
                title: "Error",
                description: error.message,
                variant: "destructive"
            });
        } finally {
            setIsAiProcessing(false);
        }
    };

    const handleConfirmTask = async () => {
        if (!aiTaskData) return;

        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            const { data, error } = await supabase
                .from('tasks')
                .insert({
                    user_id: session.user.id,
                    title: aiTaskData.title,
                    category: aiTaskData.category,
                    due_date: aiTaskData.due_date || null,
                    status: 'Not Started',

                })
                .select()
                .single();

            if (error) throw error;

            setTasks([data, ...tasks]);
            setAiInput('');
            setAiTaskData(null);
            setShowConfirmation(false);
            setIsAiDialogOpen(false);
            toast({
                title: "Task Created",
                description: "AI successfully created your task.",
            });
        } catch (error: any) {
            console.error('Error creating task:', error);
            toast({
                title: "Error",
                description: "Failed to create task. Check console for details.",
                variant: "destructive"
            });
        }
    };

    const handleEditDetails = () => {
        if (!aiTaskData) return;
        setNewTask({
            title: aiTaskData.title || '',
            due_date: aiTaskData.due_date || '',
            category: aiTaskData.category || '',
        });
        setAiInput('');
        setAiTaskData(null);
        setShowConfirmation(false);
        setIsAiDialogOpen(false);
        setIsOpen(true);
    };

    const handleToggleStatus = async (taskId: string, currentStatus: string) => {
        const newStatus = currentStatus === 'Completed' ? 'Not Started' : 'Completed';

        try {
            const { error } = await supabase
                .from('tasks')
                .update({ status: newStatus })
                .eq('id', taskId);

            if (error) throw error;

            setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
        } catch (error: any) {
            toast({
                title: "Error",
                description: "Failed to update task status.",
                variant: "destructive"
            });
        }
    };

    const handleDeleteTask = async (taskId: string) => {
        try {
            const { error } = await supabase
                .from('tasks')
                .delete()
                .eq('id', taskId);

            if (error) throw error;

            setTasks(tasks.filter(t => t.id !== taskId));
            toast({
                title: "Deleted",
                description: "Task removed successfully.",
            });
        } catch (error: any) {
            toast({
                title: "Error",
                description: "Failed to delete task.",
                variant: "destructive"
            });
        }
    };

    const handleUpdateTask = async () => {
        if (!editingTask) return;

        try {
            const { error } = await supabase
                .from('tasks')
                .update({
                    title: editingTask.title,
                    category: editingTask.category, // Keep category for now
                    due_date: editingTask.due_date,

                })
                .eq('id', editingTask.id);

            if (error) throw error;

            setTasks(tasks.map(t => t.id === editingTask.id ? editingTask : t));
            setIsEditOpen(false);
            toast({
                title: "Updated",
                description: "Task updated successfully.",
            });
        } catch (error: any) {
            toast({
                title: "Error",
                description: "Failed to update task.",
                variant: "destructive"
            });
        }
    };

    const handleCreateTask = async () => {
        if (!newTask.title.trim()) {
            toast({
                title: "Error",
                description: "Task title cannot be empty.",
                variant: "destructive"
            });
            return;
        }

        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            const { data, error } = await supabase
                .from('tasks')
                .insert({
                    user_id: session.user.id,
                    title: newTask.title,
                    category: newTask.category, // Keep category for now
                    due_date: newTask.due_date || null,
                    status: 'Not Started',
                })
                .select()
                .single();

            if (error) throw error;

            setTasks([data, ...tasks]);
            setNewTask({ title: '', due_date: '', category: '' });
            setIsOpen(false);
            toast({
                title: "Task Created",
                description: "Task created successfully.",
            });
        } catch (error: any) {
            toast({
                title: "Error",
                description: "Failed to create task.",
                variant: "destructive"
            });
        }
    };

    const getPriorityColor = (priority: 'low' | 'medium' | 'high') => {
        switch (priority) {
            case 'low':
                return 'bg-blue-100 text-blue-700';
            case 'medium':
                return 'bg-yellow-100 text-yellow-700';
            case 'high':
                return 'bg-red-100 text-red-700';
            default:
                return 'bg-slate-100 text-slate-700';
        }
    };

    // Filter tasks based on selected category
    const filteredTasks = selectedCategory === 'All'
        ? tasks
        : tasks.filter(task => task.category === selectedCategory);

    return (
        <div className="flex min-h-screen bg-transparent">

            <main className="flex-1 p-8">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-slate-900">My Tasks</h1>
                    <div className="flex gap-2 mr-16">
                        <Dialog open={isAiDialogOpen} onOpenChange={setIsAiDialogOpen}>
                            <DialogTrigger asChild>
                                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                                    <Plus className="w-4 h-4 mr-2" />
                                    New Task
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[425px] bg-white">
                                <DialogHeader>
                                    <DialogTitle className="flex items-center gap-2 text-xl text-slate-900">
                                        <Sparkles className="w-5 h-5 text-blue-600" />
                                        Create Task using AI Chat
                                    </DialogTitle>
                                    <DialogDescription className="text-slate-500">
                                        {showConfirmation
                                            ? "Got it! I've extracted the task details below. Please confirm:"
                                            : clarifyingQuestion
                                                ? <span className="font-semibold text-blue-600">{clarifyingQuestion}</span>
                                                : "Describe your task, deadline, and priority. AI will format it for you."
                                        }
                                    </DialogDescription>
                                </DialogHeader>
                                {showConfirmation && aiTaskData ? (
                                    <div className="space-y-6 py-4">
                                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                                            <div className="flex items-start gap-3">
                                                <div className="w-5 h-5 rounded-full border border-slate-300 mt-0.5" />
                                                <div className="flex-1">
                                                    <h3 className="font-medium text-slate-900">{aiTaskData.title}</h3>
                                                    <div className="flex items-center gap-4 mt-2">
                                                        {aiTaskData.due_date && (
                                                            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                                                <CalendarIcon className="w-3.5 h-3.5" />
                                                                {format(new Date(aiTaskData.due_date), 'MMM d, yyyy')}
                                                            </div>
                                                        )}
                                                        <div className={`flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full font-medium bg-slate-100 text-slate-700`}>
                                                            <Flag className="w-3 h-3" />
                                                            {aiTaskData.category || 'General'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            <h4 className="text-sm font-medium text-slate-900">Extracted Details</h4>
                                            <div className="grid grid-cols-2 gap-4 text-sm">
                                                <div>
                                                    <span className="text-slate-500 block">Title</span>
                                                    <span className="text-slate-900">{aiTaskData.title}</span>
                                                </div>
                                                <div>
                                                    <span className="text-slate-500 block">Due Date</span>
                                                    <span className="text-slate-900">{aiTaskData.due_date ? format(new Date(aiTaskData.due_date), 'MMM d, yyyy') : 'None'}</span>
                                                </div>

                                                <div>
                                                    <span className="text-slate-500 block">Category</span>
                                                    <span className="text-slate-900">{aiTaskData.category || 'General'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-4 py-4">
                                        <div className="space-y-2">
                                            <Label className="text-slate-700">Task Description</Label>
                                            <Textarea
                                                placeholder="e.g. Submit Calculus assignment by Friday at 5pm, high priority"
                                                value={aiInput}
                                                onChange={(e) => setAiInput(e.target.value)}
                                                className="h-32 bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-blue-500"
                                            />
                                        </div>
                                    </div>
                                )}
                                <DialogFooter>
                                    {showConfirmation ? (
                                        <div className="flex gap-2 w-full">
                                            <Button variant="outline" onClick={handleEditDetails} className="flex-1 bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900">
                                                <Edit2 className="w-4 h-4 mr-2" />
                                                Edit Details
                                            </Button>
                                            <Button onClick={handleConfirmTask} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
                                                <Check className="w-4 h-4 mr-2" />
                                                Confirm & Add Task
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="flex gap-2 w-full">
                                            <Button variant="outline" onClick={() => { setIsAiDialogOpen(false); setIsOpen(true); }} className="flex-1 bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900">
                                                <Edit2 className="w-4 h-4 mr-2" />
                                                Manual Entry
                                            </Button>
                                            <Button onClick={handleAiParse} disabled={isAiProcessing || !aiInput.trim()} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
                                                {isAiProcessing ? (
                                                    <>
                                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                        Processing...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Sparkles className="w-4 h-4 mr-2" />
                                                        Generate Task
                                                    </>
                                                )}
                                            </Button>
                                        </div>
                                    )}
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                    </div>
                </div>

                {/* Category Filters */}
                <div className="mb-6 overflow-x-auto">
                    <div className="flex gap-2 pb-2">
                        {PREDEFINED_CATEGORIES.map((category) => {
                            const isActive = selectedCategory === category;
                            const categoryTasks = category === 'All'
                                ? tasks
                                : tasks.filter(t => t.category === category);
                            const count = categoryTasks.length;

                            return (
                                <button
                                    key={category}
                                    onClick={() => setSelectedCategory(category)}
                                    className={cn(
                                        "px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap flex items-center gap-2",
                                        isActive
                                            ? "bg-blue-600 text-white shadow-md"
                                            : "bg-transparent text-slate-900 font-medium hover:bg-white/50"
                                    )}
                                >
                                    {category}
                                    <span className={cn(
                                        "px-2 py-0.5 rounded-full text-xs",
                                        isActive
                                            ? "bg-blue-500 text-white"
                                            : "bg-slate-100 text-slate-600"
                                    )}>
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="grid gap-4">
                    {loading ? (
                        <div className="text-center py-12 text-slate-500">Loading tasks...</div>
                    ) : filteredTasks.length === 0 ? (
                        <div className="text-center py-12 liquid-glass">
                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CheckCircle2 className="w-8 h-8 text-slate-300" />
                            </div>
                            <h3 className="text-lg font-medium text-slate-900">
                                {selectedCategory === 'All' ? 'No tasks yet' : `No ${selectedCategory} tasks`}
                            </h3>
                            <p className="text-slate-500 mt-1">
                                {selectedCategory === 'All'
                                    ? 'Create your first task to get started.'
                                    : `No tasks in the ${selectedCategory} category.`}
                            </p>
                        </div>
                    ) : (
                        filteredTasks.map((task) => (
                            <div
                                key={task.id}
                                className={`group liquid-glass p-4 transition-all duration-200 ${task.status === 'Completed' ? 'opacity-75' : ''
                                    }`}
                            >
                                <div className="flex items-start gap-4">
                                    <button
                                        onClick={() => handleToggleStatus(task.id, task.status)}
                                        className={`mt-1 w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${task.status === 'Completed'
                                            ? 'bg-blue-500 border-blue-500 text-white'
                                            : 'border-slate-300 hover:border-blue-500'
                                            }`}
                                    >
                                        {task.status === 'Completed' && <Check className="w-3.5 h-3.5" />}
                                    </button>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <h3 className={`font-medium text-slate-900 ${task.status === 'Completed' ? 'line-through text-slate-500' : ''}`}>
                                                    {task.title}
                                                </h3>
                                            </div>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-blue-600 hover:bg-blue-50">
                                                        <MoreVertical className="w-4 h-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="bg-white">
                                                    <DropdownMenuItem onClick={() => {
                                                        setEditingTask(task);
                                                        setIsEditOpen(true);
                                                    }} className="cursor-pointer hover:bg-blue-50 hover:text-blue-700 text-slate-700 focus:bg-blue-50 focus:text-blue-700">
                                                        <Edit2 className="w-4 h-4 mr-2" />
                                                        Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleDeleteTask(task.id)} className="text-red-600 cursor-pointer hover:bg-red-50 hover:text-red-700 focus:bg-red-50 focus:text-red-700">
                                                        <Trash2 className="w-4 h-4 mr-2" />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                        <div className="flex items-center gap-4 mt-3">
                                            {task.due_date && !isNaN(new Date(task.due_date).getTime()) && (
                                                <div className={`flex items-center gap-1.5 text-xs ${new Date(task.due_date) < new Date() && task.status !== 'Completed'
                                                    ? 'text-red-600 font-medium'
                                                    : 'text-slate-500'
                                                    }`}>
                                                    <CalendarIcon className="w-3.5 h-3.5" />
                                                    {format(new Date(task.due_date), 'MMM d, yyyy')}
                                                </div>
                                            )}
                                            <div className={`flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full font-medium bg-slate-100 text-slate-700`}>
                                                <Flag className="w-3 h-3" />
                                                {task.category || 'General'}
                                            </div>
                                            {task.course_id && (
                                                <div className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                                                    <BookOpen className="w-3 h-3" />
                                                    Course Task
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Edit Task Dialog */}
                <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                    <DialogContent className="sm:max-w-[500px] bg-white">
                        <DialogHeader>
                            <DialogTitle>Edit Task</DialogTitle>
                        </DialogHeader>
                        {editingTask && (
                            <div className="space-y-4 py-4">
                                <div className="space-y-2">
                                    <Label>Title</Label>
                                    <Input
                                        value={editingTask.title}
                                        onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Due Date</Label>
                                        <Input
                                            type="date"
                                            value={editingTask.due_date ? new Date(editingTask.due_date).toISOString().split('T')[0] : ''}
                                            onChange={(e) => setEditingTask({ ...editingTask, due_date: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Category</Label>
                                        <Select
                                            value={editingTask.category}
                                            onValueChange={(value) => setEditingTask({ ...editingTask, category: value })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select category" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {PREDEFINED_CATEGORIES.filter(c => c !== 'All').map((category) => (
                                                    <SelectItem key={category} value={category}>
                                                        {category}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                        )}
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
                            <Button onClick={handleUpdateTask} className="bg-blue-600 hover:bg-blue-700 text-white">Save Changes</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Create Task Dialog */}
                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                    <DialogContent className="sm:max-w-[500px] bg-white">
                        <DialogHeader>
                            <DialogTitle className="text-slate-900">Create New Task</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label className="text-slate-700">Title</Label>
                                <Input
                                    placeholder="Task title"
                                    value={newTask.title}
                                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                                    className="bg-white text-slate-900 border-slate-200 placeholder:text-slate-400"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-slate-700">Due Date</Label>
                                    <Input
                                        type="date"
                                        value={newTask.due_date}
                                        onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                                        className="bg-white text-slate-900 border-slate-200"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-slate-700">Category</Label>
                                    <Select
                                        value={newTask.category}
                                        onValueChange={(value) => setNewTask({ ...newTask, category: value })}
                                    >
                                        <SelectTrigger className="bg-white text-slate-900 border-slate-200">
                                            <SelectValue placeholder="Select category" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {PREDEFINED_CATEGORIES.filter(c => c !== 'All').map((category) => (
                                                <SelectItem key={category} value={category}>
                                                    {category}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsOpen(false)} className="bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900">Cancel</Button>
                            <Button onClick={handleCreateTask} className="bg-blue-600 hover:bg-blue-700 text-white">Create Task</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </main>
        </div>
    );
};

export default Tasks;
