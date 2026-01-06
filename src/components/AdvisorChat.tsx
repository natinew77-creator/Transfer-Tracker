import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, User, Bot, Loader2, Plus, Image as ImageIcon, Paperclip, X, Globe, Telescope } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { streamChatWithAdvisor, ChatMessage } from '@/lib/gemini';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { History, MoreVertical, Pencil, Trash2, Check } from 'lucide-react';
import { extractTextFromPdf } from '@/lib/pdf';
import { useNavigate } from 'react-router-dom';
import { useDemo } from '@/context/DemoContext';

interface AdvisorChatProps {
    courses: any[];
    onboardingData: any;
}

interface Attachment {
    type: 'image' | 'file' | 'screenshot';
    url?: string;
    name: string;
    file?: File;
    content?: string; // Extracted text content
}

const AdvisorChat = ({ courses: initialCourses, onboardingData }: AdvisorChatProps) => {
    const navigate = useNavigate();
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [tasks, setTasks] = useState<any[]>([]);
    const [courses, setCourses] = useState<any[]>(initialCourses);
    const [attachments, setAttachments] = useState<Attachment[]>([]);

    const [sessions, setSessions] = useState<any[]>([]);
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
    const [editTitleInput, setEditTitleInput] = useState('');
    const [editingMessageIndex, setEditingMessageIndex] = useState<number | null>(null);
    const [editInput, setEditInput] = useState('');
    const { isDemo, demoTasks, demoCourses } = useDemo();


    const scrollRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const cameraInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();

    useEffect(() => {
        initializeSession();
        loadContextData();
    }, []);

    const loadContextData = async () => {
        if (isDemo) {
            setTasks(demoTasks);
            setCourses(demoCourses);
            return;
        }

        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        const { data: tasksData } = await supabase
            .from('tasks')
            .select('*')
            .eq('user_id', session.user.id);

        if (tasksData) setTasks(tasksData);

        const { data: coursesData } = await supabase
            .from('user_courses')
            .select('*')
            .eq('user_id', session.user.id);

        if (coursesData) setCourses(coursesData);
    };

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, attachments]); // Scroll when attachments change too

    const loadSessions = async () => {
        if (isDemo) {
            // In demo mode, we just keep the current session in memory or mock a list
            // For simplicity, we'll just show the current session if it exists
            if (sessionId) {
                setSessions([{ id: sessionId, title: 'Demo Chat', created_at: new Date().toISOString() }]);
            } else {
                setSessions([]);
            }
            return;
        }

        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        const { data } = await supabase
            .from('chat_sessions')
            .select('*')
            .eq('user_id', session.user.id)
            .order('updated_at', { ascending: false });

        if (data) setSessions(data);
    };

    const initializeSession = async () => {
        try {
            if (isDemo) {
                createNewSession();
                return;
            }

            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            await loadSessions();

            const { data: sessions } = await supabase
                .from('chat_sessions')
                .select('*')
                .eq('user_id', session.user.id)
                .order('updated_at', { ascending: false })
                .limit(1);

            if (sessions && sessions.length > 0) {
                setSessionId(sessions[0].id);
                loadMessages(sessions[0].id);
            } else {
                createNewSession();
            }
        } catch (error) {
            if (import.meta.env.DEV) console.error('Error initializing session:', error);
        }
    };

    const createNewSession = async () => {
        try {
            if (isDemo) {
                const newId = `demo-session-${Date.now()}`;
                setSessionId(newId);
                const initialMsg = "Hello! I'm your AI Academic Advisor. I can help you plan your courses, answer transfer questions, or explore 'what if' scenarios. How can I assist you today?";
                setMessages([{ role: 'model', content: initialMsg }]);
                setSessions([{ id: newId, title: 'Demo Chat', created_at: new Date().toISOString() }]);
                return;
            }

            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            const { data, error } = await supabase
                .from('chat_sessions')
                .insert({ user_id: session.user.id, title: 'New Chat' })
                .select()
                .single();

            if (error) throw error;
            if (data) {
                setSessionId(data.id);
                const initialMsg = "Hello! I'm your AI Academic Advisor. I can help you plan your courses, answer transfer questions, or explore 'what if' scenarios. How can I assist you today?";
                setMessages([{ role: 'model', content: initialMsg }]);
                await supabase.from('chat_messages').insert({
                    session_id: data.id,
                    role: 'model',
                    content: initialMsg
                });
                loadSessions();
            }
        } catch (error) {
            if (import.meta.env.DEV) console.error('Error creating session:', error);
        }
    };

    const loadMessages = async (id: string) => {
        if (isDemo) {
            // In demo mode, we don't load messages from DB. 
            // If switching sessions was supported in demo, we'd need local state for it.
            // For now, just reset or keep current if it matches.
            return;
        }

        const { data } = await supabase
            .from('chat_messages')
            .select('*')
            .eq('session_id', id)
            .order('created_at', { ascending: true });

        if (data) {
            setMessages(data.map(m => ({ role: m.role as 'user' | 'model', content: m.content })));
        }
    };

    const switchSession = (session: any) => {
        setSessionId(session.id);
        loadMessages(session.id);
        setIsSheetOpen(false);
    };

    const handleRenameSession = async (id: string, newTitle: string) => {
        if (!newTitle.trim()) return;

        if (isDemo) {
            setSessions(prev => prev.map(s => s.id === id ? { ...s, title: newTitle } : s));
            setEditingSessionId(null);
            return;
        }

        const { error } = await supabase
            .from('chat_sessions')
            .update({ title: newTitle })
            .eq('id', id);

        if (!error) {
            setSessions(prev => prev.map(s => s.id === id ? { ...s, title: newTitle } : s));
            setEditingSessionId(null);
        } else {
            toast({ title: "Error", description: "Failed to rename chat", variant: "destructive" });
        }
    };

    const handleDeleteSession = async (id: string) => {
        if (isDemo) {
            setSessions(prev => prev.filter(s => s.id !== id));
            if (sessionId === id) {
                handleNewChat();
            }
            return;
        }

        const { error } = await supabase
            .from('chat_sessions')
            .delete()
            .eq('id', id);

        if (!error) {
            setSessions(prev => prev.filter(s => s.id !== id));
            if (sessionId === id) {
                handleNewChat();
            }
        } else {
            toast({ title: "Error", description: "Failed to delete chat", variant: "destructive" });
        }
    };

    const generateChatTitle = async (message: string, sessionId: string) => {
        try {
            const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
            if (!apiKey) return;

            const prompt = `
                Generate a short, concise title (3-5 words max) for a chat that starts with this message:
                "${message}"
                Return ONLY the title, no quotes or other text.
            `;

            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }]
                })
            });

            if (response.ok) {
                const data = await response.json();
                const title = data.candidates[0].content.parts[0].text.trim();

                await supabase
                    .from('chat_sessions')
                    .update({ title: title })
                    .eq('id', sessionId);

                loadSessions();
            }
        } catch (error) {
            if (import.meta.env.DEV) console.error("Error generating title:", error);
        }
    };

    const handleNewChat = () => {
        createNewSession();
        setAttachments([]);
        setInput('');
    };

    // --- Feature Handlers ---



    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.type === 'application/pdf') {
            try {
                const text = await extractTextFromPdf(file);
                setAttachments(prev => [...prev, { type: 'file', name: file.name, file, content: text }]);
            } catch (error) {
                toast({ title: "Error", description: "Could not parse PDF", variant: "destructive" });
            }
        } else if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setAttachments(prev => [...prev, { type: 'image', name: file.name, file, url: e.target?.result as string }]);
            };
            reader.readAsDataURL(file);
        } else {
            setAttachments(prev => [...prev, { type: 'file', name: file.name, file }]);
        }

        // Reset input
        if (fileInputRef.current) fileInputRef.current.value = '';
        if (cameraInputRef.current) cameraInputRef.current.value = '';
    };

    const removeAttachment = (index: number) => {
        setAttachments(prev => prev.filter((_, i) => i !== index));
    };

    const handleSend = async () => {
        if ((!input.trim() && attachments.length === 0) || !sessionId) return;

        // Construct message content including attachments
        let messageContent = input;

        // Append attachment info to the message for context
        if (attachments.length > 0) {
            const attachmentDescriptions = attachments.map(att => {
                if (att.content) return `[Attached PDF Content: ${att.name}]\n${att.content}`;
                if (att.type === 'image' || att.type === 'screenshot') return `[Attached Image: ${att.name}]`;
                return `[Attached File: ${att.name}]`;
            }).join('\n\n');

            messageContent = `${messageContent}\n\n${attachmentDescriptions}`;
        }

        const userMsg: ChatMessage = { role: 'user', content: messageContent };

        // Optimistically update UI with just the input text for cleanliness, 
        // or show attachments in the chat stream? 
        // For now, let's show the input text and maybe a "Sent attachments" note.
        const displayContent = input + (attachments.length > 0 ? `\n\n*[Sent ${attachments.length} attachment(s)]*` : '');

        setMessages(prev => [...prev, { role: 'user', content: displayContent }]);
        setInput('');
        setAttachments([]);
        setLoading(true);

        if (!isDemo) {
            // Save user message
            await supabase.from('chat_messages').insert({
                session_id: sessionId,
                role: 'user',
                content: messageContent
            });
        }

        setMessages(prev => [...prev, { role: 'model', content: '' }]);

        try {
            const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
            if (!apiKey) throw new Error('API Key missing');

            let fullResponse = '';
            await streamChatWithAdvisor(
                [...messages, userMsg],
                onboardingData,
                (chunk) => {
                    fullResponse += chunk;
                    setMessages(prev => {
                        const newMsgs = [...prev];
                        newMsgs[newMsgs.length - 1].content = fullResponse;
                        return newMsgs;
                    });
                },
                tasks,
                courses,
                apiKey
            );

            if (!isDemo) {
                await supabase.from('chat_messages').insert({
                    session_id: sessionId,
                    role: 'model',
                    content: fullResponse
                });

                await supabase.from('chat_sessions').update({ updated_at: new Date().toISOString() }).eq('id', sessionId);

                // Generate title if this is the first user message
                if (messages.length === 1) {
                    generateChatTitle(messageContent, sessionId);
                } else {
                    loadSessions(); // Refresh list to update order/time
                }
            }

        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to get advice. Please try again.",
                variant: "destructive"
            });
            setMessages(prev => {
                const last = prev[prev.length - 1];
                if (last.role === 'model' && !last.content) {
                    return prev.slice(0, -1);
                }
                return prev;
            });
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = (index: number, content: string) => {
        setEditingMessageIndex(index);
        setEditInput(content);
    };

    const handleCancelEdit = () => {
        setEditingMessageIndex(null);
        setEditInput('');
    };

    const handleSaveEdit = async (index: number) => {
        if (!editInput.trim() || !sessionId) return;

        // 1. Optimistic Update: Slice messages up to this index and update content
        const newMessages = messages.slice(0, index + 1);
        newMessages[index] = { ...newMessages[index], content: editInput };
        setMessages(newMessages);
        setEditingMessageIndex(null);
        setLoading(true);

        if (isDemo) {
            // In demo mode, just regenerate response without DB sync
            setMessages(prev => [...prev, { role: 'model', content: '' }]);

            try {
                const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
                if (!apiKey) throw new Error('API Key missing');

                let fullResponse = '';
                await streamChatWithAdvisor(
                    newMessages,
                    onboardingData,
                    (chunk) => {
                        fullResponse += chunk;
                        setMessages(prev => {
                            const newMsgs = [...prev];
                            newMsgs[newMsgs.length - 1].content = fullResponse;
                            return newMsgs;
                        });
                    },
                    tasks,
                    courses,
                    apiKey
                );
            } catch (error) {
                if (import.meta.env.DEV) console.error("Error saving edit:", error);
                toast({
                    title: "Error",
                    description: "Failed to update conversation.",
                    variant: "destructive"
                });
            } finally {
                setLoading(false);
            }
            return;
        }

        // 2. Backend Sync: Update this message and delete future ones
        try {
            // Get the message ID (we need to fetch it first or rely on order)
            // Since we don't store IDs in state, we'll fetch all messages for session, order by created_at
            const { data: dbMessages } = await supabase
                .from('chat_messages')
                .select('id, created_at')
                .eq('session_id', sessionId)
                .order('created_at', { ascending: true });

            if (dbMessages && dbMessages[index]) {
                const messageId = dbMessages[index].id;
                const messageCreatedAt = dbMessages[index].created_at;

                // Update the edited message
                await supabase
                    .from('chat_messages')
                    .update({ content: editInput })
                    .eq('id', messageId);

                // Delete all messages created AFTER this one
                await supabase
                    .from('chat_messages')
                    .delete()
                    .eq('session_id', sessionId)
                    .gt('created_at', messageCreatedAt);
            }

            // 3. Regenerate Response
            // Add a placeholder for the new model response
            setMessages(prev => [...prev, { role: 'model', content: '' }]);

            const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
            if (!apiKey) throw new Error('API Key missing');

            let fullResponse = '';
            await streamChatWithAdvisor(
                newMessages, // Use the truncated history with edited message
                onboardingData,
                (chunk) => {
                    fullResponse += chunk;
                    setMessages(prev => {
                        const newMsgs = [...prev];
                        newMsgs[newMsgs.length - 1].content = fullResponse;
                        return newMsgs;
                    });
                },
                tasks,
                courses,
                apiKey
            );

            // Save new model response
            await supabase.from('chat_messages').insert({
                session_id: sessionId,
                role: 'model',
                content: fullResponse
            });

            await supabase.from('chat_sessions').update({ updated_at: new Date().toISOString() }).eq('id', sessionId);

        } catch (error) {
            if (import.meta.env.DEV) console.error("Error saving edit:", error);
            toast({
                title: "Error",
                description: "Failed to update conversation.",
                variant: "destructive"
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm h-[700px] flex flex-col relative overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white/80 backdrop-blur-sm z-10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                        <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-slate-900">AI Advisor Chat</h3>
                        <p className="text-xs text-slate-500">Ask about courses, transfer goals, and more</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="sm" className="text-slate-500 hover:text-blue-600 hover:bg-blue-50">
                                <History className="w-4 h-4 mr-2" />
                                History
                            </Button>
                        </SheetTrigger>
                        <SheetContent className="bg-white">
                            <SheetHeader>
                                <SheetTitle>Chat History</SheetTitle>
                            </SheetHeader>
                            <div className="mt-4 space-y-2 overflow-y-auto max-h-[calc(100vh-100px)]">
                                {sessions.map((session) => (
                                    <div key={session.id} className="group flex items-center gap-2 w-full">
                                        {editingSessionId === session.id ? (
                                            <div className="flex items-center gap-2 w-full bg-slate-100 p-1 rounded">
                                                <input
                                                    value={editTitleInput}
                                                    onChange={(e) => setEditTitleInput(e.target.value)}
                                                    className="flex-1 bg-transparent border-none text-sm focus:ring-0 px-2 text-slate-900"
                                                    autoFocus
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') handleRenameSession(session.id, editTitleInput);
                                                        if (e.key === 'Escape') setEditingSessionId(null);
                                                    }}
                                                />
                                                <Button size="icon" variant="ghost" className="h-6 w-6 text-green-600" onClick={() => handleRenameSession(session.id, editTitleInput)}>
                                                    <Check className="w-3 h-3" />
                                                </Button>
                                                <Button size="icon" variant="ghost" className="h-6 w-6 text-red-600" onClick={() => setEditingSessionId(null)}>
                                                    <X className="w-3 h-3" />
                                                </Button>
                                            </div>
                                        ) : (
                                            <>
                                                <Button
                                                    variant="ghost"
                                                    className={cn(
                                                        "flex-1 justify-start text-left font-normal truncate hover:bg-blue-50 hover:text-slate-900",
                                                        sessionId === session.id ? "bg-blue-50 text-blue-700" : "text-slate-600"
                                                    )}
                                                    onClick={() => switchSession(session)}
                                                >
                                                    <div className="truncate w-full">
                                                        <div className="font-medium truncate">{session.title || 'New Chat'}</div>
                                                        <div className="text-xs text-slate-500">
                                                            {new Date(session.created_at).toLocaleDateString()}
                                                        </div>
                                                    </div>
                                                </Button>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <MoreVertical className="w-4 h-4 text-slate-400" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="bg-white border-slate-200 shadow-lg">
                                                        <DropdownMenuItem onClick={() => {
                                                            setEditingSessionId(session.id);
                                                            setEditTitleInput(session.title || 'New Chat');
                                                        }} className="cursor-pointer hover:bg-blue-50 hover:text-blue-700 text-slate-700 focus:bg-blue-50 focus:text-blue-700">
                                                            <Pencil className="w-4 h-4 mr-2" />
                                                            Rename
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleDeleteSession(session.id)} className="text-red-600 cursor-pointer hover:bg-red-50 hover:text-red-700 focus:bg-red-50 focus:text-red-700">
                                                            <Trash2 className="w-4 h-4 mr-2" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </SheetContent>
                    </Sheet>
                    <Button variant="ghost" size="sm" onClick={handleNewChat} className="text-slate-500 hover:text-blue-600 hover:bg-blue-50">
                        <Plus className="w-4 h-4 mr-2" />
                        New Chat
                    </Button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-40" ref={scrollRef}>
                {messages.map((msg, idx) => (
                    <div key={idx} className={cn(
                        "flex gap-4 max-w-[85%]",
                        msg.role === 'user' ? "ml-auto flex-row-reverse group" : ""
                    )}>
                        <div className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1",
                            msg.role === 'user' ? "bg-slate-100 text-slate-600" : "bg-blue-600 text-white"
                        )}>
                            {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                        </div>
                        <div className={cn(
                            "text-sm leading-relaxed relative",
                            msg.role === 'user' ? "text-slate-800 bg-slate-100 px-4 py-3 rounded-2xl rounded-tr-none w-full" : "text-slate-800"
                        )}>
                            {msg.role === 'user' && editingMessageIndex === idx ? (
                                <div className="space-y-2">
                                    <Textarea
                                        value={editInput}
                                        onChange={(e) => setEditInput(e.target.value)}
                                        className="min-h-[80px] bg-white border-slate-200 focus-visible:ring-blue-500"
                                    />
                                    <div className="flex justify-end gap-2">
                                        <Button size="sm" variant="ghost" onClick={handleCancelEdit} className="h-7 text-xs">Cancel</Button>
                                        <Button size="sm" onClick={() => handleSaveEdit(idx)} className="h-7 text-xs bg-blue-600 hover:bg-blue-700 text-white">Save & Submit</Button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    {msg.role === 'user' ? (
                                        <>
                                            <div className="whitespace-pre-wrap">{msg.content}</div>
                                            <button
                                                onClick={() => handleEditClick(idx, msg.content)}
                                                className="absolute -left-8 top-2 p-1.5 rounded-full bg-white shadow-sm border border-slate-300 text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-all"
                                                title="Edit message"
                                            >
                                                <Pencil className="w-3 h-3" />
                                            </button>
                                        </>
                                    ) : (
                                        <ReactMarkdown
                                            remarkPlugins={[remarkGfm]}
                                            components={{
                                                ul: ({ node, ...props }) => <ul className="list-disc pl-4 space-y-1 my-2" {...props} />,
                                                ol: ({ node, ...props }) => <ol className="list-decimal pl-4 space-y-1 my-2" {...props} />,
                                                li: ({ node, ...props }) => <li className="pl-1" {...props} />,
                                                p: ({ node, ...props }) => <p className="mb-3 last:mb-0" {...props} />,
                                                strong: ({ node, ...props }) => <span className="font-bold text-slate-900" {...props} />,
                                                a: ({ node, ...props }) => <a className="text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer" {...props} />,
                                            }}
                                        >
                                            {msg.content}
                                        </ReactMarkdown>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex gap-4">
                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0 mt-1 text-white">
                            <Bot className="w-4 h-4" />
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-75" />
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-150" />
                        </div>
                    </div>
                )}
            </div>



            {/* Floating Input Area */}
            {/* Floating Input Area */}
            <div className="absolute bottom-0 left-0 right-0 px-4 pb-3 pt-2 bg-gradient-to-t from-white via-white/95 to-transparent pointer-events-none">
                <div className="liquid-glass rounded-[20px] p-1.5 flex flex-col gap-0 transition-all focus-within:ring-2 focus-within:ring-blue-100/50 pointer-events-auto">

                    {/* Attachments Preview */}
                    {attachments.length > 0 && (
                        <div className="flex gap-2 px-1 pb-2 overflow-x-auto">
                            {attachments.map((att, idx) => (
                                <div key={idx} className="relative group bg-white/80 border border-slate-200 rounded-lg p-2 w-20 h-20 flex items-center justify-center flex-shrink-0 backdrop-blur-sm">
                                    <button
                                        onClick={() => removeAttachment(idx)}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                    {att.type === 'image' || att.type === 'screenshot' ? (
                                        <img src={att.url} alt={att.name} className="w-full h-full object-cover rounded" />
                                    ) : (
                                        <div className="flex flex-col items-center text-xs text-slate-500 truncate">
                                            <Paperclip className="w-6 h-6 mb-1" />
                                            <span className="max-w-full truncate px-1">{att.name}</span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    <Textarea
                        placeholder="Ask anything"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                        className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 px-3 py-2 h-auto min-h-[36px] max-h-24 resize-none text-slate-900 placeholder:text-slate-500 text-sm"
                    />

                    <div className="flex justify-between items-center px-1">
                        <div className="flex items-center gap-1">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="rounded-full h-8 w-8 text-slate-600 hover:bg-slate-200/50 shrink-0">
                                        <Plus className="w-5 h-5" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="start" className="w-56 p-2 bg-white border border-slate-200 shadow-lg">
                                    <DropdownMenuItem onClick={() => fileInputRef.current?.click()} className="cursor-pointer hover:bg-blue-50 hover:text-blue-700 text-slate-700 focus:bg-blue-50 focus:text-blue-700">
                                        <Paperclip className="w-4 h-4 mr-2" />
                                        Upload file
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => fileInputRef.current?.click()} className="cursor-pointer hover:bg-blue-50 hover:text-blue-700 text-slate-700 focus:bg-blue-50 focus:text-blue-700">
                                        <ImageIcon className="w-4 h-4 mr-2" />
                                        Upload photo
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>



                        <Button
                            onClick={handleSend}
                            disabled={loading || (!input.trim() && attachments.length === 0)}
                            className={cn(
                                "rounded-full h-8 w-8 p-0 bg-blue-600 hover:bg-blue-700 text-white shrink-0 shadow-sm flex items-center justify-center transition-all",
                                (input.trim() || attachments.length > 0) ? "opacity-100" : "opacity-100" // Always visible as per design, but maybe disabled if empty?
                            )}
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 ml-0.5" />}
                        </Button>
                    </div>
                </div>

                <div className="text-center mt-1 pointer-events-none">
                    <p className="text-[10px] text-slate-400">
                        AI can make mistakes. Check important info.
                    </p>
                </div>
            </div>

            {/* Hidden Inputs */}
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                onChange={handleFileSelect}
                accept=".pdf,image/*,.txt,.doc,.docx"
            />
        </div >
    );
};

export default AdvisorChat;
