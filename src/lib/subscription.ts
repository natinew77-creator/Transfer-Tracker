import { supabase } from './supabase';

export interface SubscriptionState {
    status: 'free' | 'pro';
    aiInteractionCount: number;
    maxAiInteractions: number;
    maxUniversities: number;
}

// Mock initial state
const DEFAULT_STATE: SubscriptionState = {
    status: 'free',
    aiInteractionCount: 0,
    maxAiInteractions: 5,
    maxUniversities: 1
};

export const getSubscriptionStatus = async (): Promise<SubscriptionState> => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return DEFAULT_STATE;

    // In a real app, we'd fetch this from a 'subscriptions' table
    // For now, we'll use user_metadata to store the mocked status
    const metadata = session.user.user_metadata;

    const status = metadata.subscription_status || 'free';
    const aiCount = metadata.ai_interaction_count || 0;

    return {
        status: status as 'free' | 'pro',
        aiInteractionCount: aiCount,
        maxAiInteractions: status === 'pro' ? Infinity : 5,
        maxUniversities: status === 'pro' ? Infinity : 1
    };
};

export const incrementAiInteraction = async (): Promise<boolean> => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return false;

    const state = await getSubscriptionStatus();

    if (state.status === 'free' && state.aiInteractionCount >= state.maxAiInteractions) {
        return false;
    }

    const currentCount = session.user.user_metadata.ai_interaction_count || 0;

    await supabase.auth.updateUser({
        data: { ai_interaction_count: currentCount + 1 }
    });

    return true;
};

export const isPro = async (): Promise<boolean> => {
    const state = await getSubscriptionStatus();
    return state.status === 'pro';
};
