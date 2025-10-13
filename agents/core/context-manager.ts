import { supabaseAdmin } from '@/lib/db/supabase';
import type { AgentContext, Message } from '@/types';

export class ContextManager {
  // Get full agent context for a user and conversation
  static async getContext(
    userId: string,
    conversationId: string,
    message: string
  ): Promise<AgentContext> {
    // Get user data
    const { data: user, error: userError } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (userError || !user) {
      throw new Error('User not found');
    }

    // Get conversation history
    const conversationResult = await supabaseAdmin
      .from('conversations')
      .select('*')
      .eq('id', conversationId)
      .single();

    if (conversationResult.error || !conversationResult.data) {
      throw new Error('Conversation not found');
    }

    // TypeScript workaround for Supabase type narrowing issue
    const conversation = conversationResult.data as any;

    // Get integrations
    const { data: integrations } = await supabaseAdmin
      .from('integrations')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true);

    // Get ad accounts
    const { data: adAccounts } = await supabaseAdmin
      .from('ad_accounts')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true);

    return {
      userId,
      conversationId,
      message,
      history: (conversation.messages as any) || [],
      integrations: integrations || [],
      adAccounts: adAccounts || [],
      userPreferences: user.preferences as any,
    };
  }

  // Update conversation with new message
  static async addMessage(
    conversationId: string,
    message: Message
  ): Promise<void> {
    const conversationResult = await supabaseAdmin
      .from('conversations')
      .select('messages')
      .eq('id', conversationId)
      .single();

    if (conversationResult.error || !conversationResult.data) {
      throw new Error('Conversation not found');
    }

    // TypeScript workaround for Supabase type narrowing issue
    const conversation = conversationResult.data as any;
    const messages = (conversation.messages as any) || [];
    messages.push(message);

    const { error: updateError } = await supabaseAdmin
      .from('conversations')
      .update({ messages, updated_at: new Date().toISOString() })
      .eq('id', conversationId);

    if (updateError) {
      throw new Error('Failed to update conversation');
    }
  }

  // Get or create agent memory
  static async getMemory(
    userId: string,
    agentType: string,
    key: string
  ): Promise<any | null> {
    try {
      const { data, error } = await supabaseAdmin
        .from('agent_memory')
        .select('value')
        .eq('user_id', userId)
        .eq('agent_type', agentType)
        .eq('key', key)
        .single();

      if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "not found"
      return data?.value || null;
    } catch (error) {
      console.error('Error getting agent memory:', error);
      return null;
    }
  }

  // Set agent memory
  static async setMemory(
    userId: string,
    agentType: string,
    key: string,
    value: any,
    expiresAt?: Date
  ): Promise<void> {
    try {
      const { error } = await supabaseAdmin
        .from('agent_memory')
        .upsert({
          user_id: userId,
          agent_type: agentType,
          key,
          value,
          expires_at: expiresAt?.toISOString(),
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error setting agent memory:', error);
      throw new Error('Failed to save memory');
    }
  }

  // Clean up expired memory
  static async cleanupExpiredMemory(): Promise<void> {
    try {
      const { error } = await supabaseAdmin
        .from('agent_memory')
        .delete()
        .lt('expires_at', new Date().toISOString());

      if (error) throw error;
    } catch (error) {
      console.error('Error cleaning up memory:', error);
    }
  }
}

