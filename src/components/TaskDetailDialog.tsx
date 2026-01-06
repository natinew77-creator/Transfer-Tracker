import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar as CalendarIcon, Clock, Bell, Trash2, Save } from "lucide-react";
import { format, subHours, subDays } from "date-fns";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";

interface Task {
    id: string;
    title: string;
    description?: string;
    category: string;
    due_date?: string | null;
    status: string;
    reminder_date?: string | null;
}

interface TaskDetailDialogProps {
    task: Task | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onUpdate: (taskId: string, updates: Partial<Task>) => Promise<void>;
    onDelete: (taskId: string) => Promise<void>;
}

export function TaskDetailDialog({ task, open, onOpenChange, onUpdate, onDelete }: TaskDetailDialogProps) {
    const [editedTask, setEditedTask] = useState<Task | null>(null);
    const [reminderType, setReminderType] = useState<string>('none');
    const [customReminderDate, setCustomReminderDate] = useState<Date | undefined>(undefined);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (task) {
            setEditedTask({ ...task });
            if (task.reminder_date) {
                setReminderType('custom');
                setCustomReminderDate(new Date(task.reminder_date));
            } else {
                setReminderType('none');
                setCustomReminderDate(undefined);
            }
        }
    }, [task]);

    const handleSave = async () => {
        if (!editedTask || !task) return;
        setIsSaving(true);

        try {
            let reminderDate = null;
            if (reminderType === 'custom' && customReminderDate) {
                reminderDate = customReminderDate.toISOString();
            } else if (reminderType !== 'none' && editedTask.due_date) {
                const dueDate = new Date(editedTask.due_date);
                // Set due date to end of day if it's just a date string
                if (editedTask.due_date.length === 10) {
                    dueDate.setHours(23, 59, 59);
                }

                if (reminderType === '1_hour_before') {
                    reminderDate = subHours(dueDate, 1).toISOString();
                } else if (reminderType === '1_day_before') {
                    reminderDate = subDays(dueDate, 1).toISOString();
                } else if (reminderType === '3_days_before') {
                    reminderDate = subDays(dueDate, 3).toISOString();
                }
            }

            await onUpdate(task.id, {
                title: editedTask.title,
                description: editedTask.description,
                category: editedTask.category,
                due_date: editedTask.due_date,
                reminder_date: reminderDate
            });
            onOpenChange(false);
        } catch (error) {
            if (import.meta.env.DEV) console.error("Failed to update task", error);
        } finally {
            setIsSaving(false);
        }
    };

    const requestNotificationPermission = async () => {
        if (!("Notification" in window)) {
            alert("This browser does not support desktop notification");
        } else if (Notification.permission === "granted") {
            // Already granted
        } else if (Notification.permission !== "denied") {
            await Notification.requestPermission();
        }
    };

    if (!editedTask) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] bg-white">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold text-slate-900 flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${editedTask.status === 'Completed' ? 'bg-green-500' : 'bg-blue-500'}`} />
                        Task Details
                    </DialogTitle>
                    <DialogDescription>
                        View and edit task information
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-6 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="title" className="text-slate-700 font-medium">Title</Label>
                        <Input
                            id="title"
                            value={editedTask.title}
                            onChange={(e) => setEditedTask({ ...editedTask, title: e.target.value })}
                            className="text-lg font-medium bg-slate-50 border-slate-200 text-slate-900 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description" className="text-slate-700 font-medium">Description</Label>
                        <Textarea
                            id="description"
                            value={editedTask.description || ''}
                            onChange={(e) => setEditedTask({ ...editedTask, description: e.target.value })}
                            className="min-h-[100px] bg-slate-50 border-slate-200 text-slate-900 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
                            placeholder="Add details..."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-slate-700 font-medium">Due Date</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant={"outline"}
                                        className={cn(
                                            "w-full justify-start text-left font-normal bg-slate-50 border-slate-200 text-slate-900 hover:bg-slate-100 transition-all",
                                            !editedTask.due_date && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4 text-blue-600" />
                                        {editedTask.due_date ? format(new Date(editedTask.due_date), "PPP") : <span>Pick a date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={editedTask.due_date ? new Date(editedTask.due_date) : undefined}
                                        onSelect={(date) => setEditedTask({ ...editedTask, due_date: date ? format(date, 'yyyy-MM-dd') : null })}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-slate-700">Category</Label>
                            <Select
                                value={editedTask.category}
                                onValueChange={(value) => setEditedTask({ ...editedTask, category: value })}
                            >
                                <SelectTrigger className="bg-slate-50 border-slate-200 text-slate-900 hover:bg-blue-50 hover:text-blue-600 hover:shadow-[0_0_15px_rgba(37,99,235,0.5)] hover:border-blue-200 transition-all">
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="General">General</SelectItem>
                                    <SelectItem value="Application">Application</SelectItem>
                                    <SelectItem value="Exam">Exam</SelectItem>
                                    <SelectItem value="Financial Aid">Financial Aid</SelectItem>
                                    <SelectItem value="Documentation">Documentation</SelectItem>
                                    <SelectItem value="Academic">Academic</SelectItem>
                                    <SelectItem value="Personal">Personal</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label className="text-slate-700 flex items-center gap-2">
                            <Bell className="w-4 h-4" />
                            Reminder
                        </Label>
                        <div className="flex gap-2">
                            <Select
                                value={reminderType}
                                onValueChange={(value) => {
                                    setReminderType(value);
                                    if (value !== 'none') {
                                        requestNotificationPermission();
                                    }
                                }}
                            >
                                <SelectTrigger className="flex-1 bg-slate-50 border-slate-200 text-slate-900 hover:bg-blue-50 hover:text-blue-600 hover:shadow-[0_0_15px_rgba(37,99,235,0.5)] hover:border-blue-200 transition-all">
                                    <SelectValue placeholder="Set reminder" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">No reminder</SelectItem>
                                    <SelectItem value="1_hour_before">1 hour before due date</SelectItem>
                                    <SelectItem value="1_day_before">1 day before due date</SelectItem>
                                    <SelectItem value="3_days_before">3 days before due date</SelectItem>
                                    <SelectItem value="custom">Custom date & time</SelectItem>
                                </SelectContent>
                            </Select>

                            {reminderType === 'custom' && (
                                <Input
                                    type="datetime-local"
                                    className="flex-1 bg-slate-50 border-slate-200 text-slate-900 focus:ring-blue-500 focus:border-blue-500 hover:bg-blue-50 hover:text-blue-600 hover:shadow-[0_0_15px_rgba(37,99,235,0.5)] hover:border-blue-200 transition-all"
                                    style={{ colorScheme: 'light' }}
                                    value={customReminderDate ? format(customReminderDate, "yyyy-MM-dd'T'HH:mm") : ''}
                                    onChange={(e) => setCustomReminderDate(e.target.value ? new Date(e.target.value) : undefined)}
                                />
                            )}
                        </div>
                        {editedTask.reminder_date && (
                            <p className="text-xs text-slate-500 mt-1">
                                Currently scheduled for: {format(new Date(editedTask.reminder_date), "PPP p")}
                            </p>
                        )}
                    </div>
                </div>

                <DialogFooter className="flex justify-between sm:justify-between pt-4 border-t border-slate-100">
                    <Button
                        variant="ghost"
                        className="text-red-500 hover:text-red-600 hover:bg-red-50 hover:shadow-[0_0_15px_rgba(239,68,68,0.25)] transition-all"
                        onClick={() => {
                            if (confirm("Are you sure you want to delete this task?")) {
                                onDelete(task.id);
                                onOpenChange(false);
                            }
                        }}
                    >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Task
                    </Button>
                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            className="bg-white text-slate-700 transition-all hover:-translate-y-0.5"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="liquid-button hover:-translate-y-0.5 transition-transform text-white"
                        >
                            {isSaving ? "Saving..." : "Save Changes"}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
