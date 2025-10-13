import { supabaseAdmin } from '@/lib/db/supabase';
import type { AgentContext, Message } from '@/types';

/**
 * ContextManager handles all agent context retrieval and management.
 * It serves as the central hub for gathering user data, conversation history,
 * integrations, and ad accounts needed by agents to process requests.
 */
export class ContextManager {
  /**
   * Retrieves complete agent context for processing a user message.
   * 
   * This method gathers all necessary information from multiple database tables:
   * - User profile and preferences
   * - Conversation history with previous messages
   * - Connected integrations (ad platforms, email services)
   * - Ad accounts linked to the user
   * 
   * @param userId - The UUID of the authenticated user
   * @param conversationId - The UUID of the current conversation
   * @param message - The new message from the user to process
   * 
   * @returns AgentContext object containing all required data for agent processing
   * @throws Error if user or conversation not found
   * 
   * @example
   * const context = await ContextManager.getContext(
   *   'user-uuid',
   *   'conversation-uuid',
   *   'Show me my campaign performance'
   * );
   */
  static async getContext(
    userId: string,
    conversationId: string,
    message: string
  ): Promise<AgentContext> {
    // Step 1: Fetch user profile data including preferences
    // This includes the user's LLM provider preference, notification settings, etc.
    const { data: user, error: userError } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (userError || !user) {
      throw new Error('User not found');
    }

    // Step 2: Fetch conversation history
    // This includes all previous messages in the conversation for context
    // The conversation messages are stored as JSONB for flexibility
    const conversationResult = await supabaseAdmin
      .from('conversations')
      .select('*')
      .eq('id', conversationId)
      .single();

    if (conversationResult.error || !conversationResult.data) {
      throw new Error('Conversation not found');
    }

    // Note: @ts-ignore used due to TypeScript's inability to narrow Supabase types after error checks
    // This is a known issue with Supabase client type definitions and control flow analysis
    // @ts-ignore - TypeScript has issues with Supabase type narrowing after error checks
    const conversation = conversationResult.data;

    // Step 3: Get all active integrations for the user
    // These are the connected ad platforms (Google Ads, Meta Ads) and email services
    // Only active integrations are fetched to avoid showing disconnected services
    const { data: integrations } = await supabaseAdmin
      .from('integrations')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true);

    // Step 4: Get all active ad accounts
    // These are specific account IDs linked to each integration platform
    // Agents use these to query and modify campaigns
    const { data: adAccounts } = await supabaseAdmin
      .from('ad_accounts')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true);

    // Return the complete context object that agents will use
    // This provides agents with everything they need to understand the user's request
    // and execute actions on their behalf
    return {
      userId,
      conversationId,
      message,
      // @ts-ignore - Type narrowing issue with Supabase
      history: (conversation.messages as any) || [],
      integrations: integrations || [],
      adAccounts: adAccounts || [],
      // @ts-ignore - Type narrowing issue with Supabase
      userPreferences: user.preferences as any,
    };
  }

  /**
   * Adds a new message to the conversation history.
   * 
   * This method appends a message (from either user or assistant) to the 
   * conversation's message array in the database. Messages are stored as JSONB
   * to allow flexible metadata storage.
   * 
   * @param conversationId - The UUID of the conversation to update
   * @param message - The message object to add (includes role, content, metadata)
   * @throws Error if conversation not found or update fails
   * 
   * @example
   * await ContextManager.addMessage('conv-uuid', {
   *   id: 'msg-uuid',
   *   role: 'assistant',
   *   content: 'Here are your campaign results...',
   *   createdAt: new Date()
   * });
   */
  static async addMessage(
    conversationId: string,
    message: Message
  ): Promise<void> {
    // Fetch the current conversation to get existing messages
    const conversationResult = await supabaseAdmin
      .from('conversations')
      .select('messages')
      .eq('id', conversationId)
      .single();

    if (conversationResult.error || !conversationResult.data) {
      throw new Error('Conversation not found');
    }

    // @ts-ignore - TypeScript has issues with Supabase type narrowing after error checks
    const conversation = conversationResult.data;
    // Get existing messages array and append the new message
    const messages = (conversation.messages as any) || [];
    messages.push(message);

    // Update the conversation with the new messages array
    // Also update the updated_at timestamp to track conversation activity
    // @ts-ignore - Type narrowing issue with Supabase
    const result = await supabaseAdmin
      .from('conversations')
      // @ts-ignore
      .update({ messages, updated_at: new Date().toISOString() })
      .eq('id', conversationId);
    
    const { error: updateError } = result;

    if (updateError) {
      throw new Error('Failed to update conversation');
    }
  }

  /**
   * Retrieves agent-specific memory for a user.
   * 
   * Agent memory allows agents to store and recall information between conversations.
   * For example, the MediaBuyerAgent might remember a user's preferred budget range,
   * or the AnalyticsAgent might cache recent performance calculations.
   * 
   * @param userId - The UUID of the user
   * @param agentType - The type of agent (e.g., 'media-buyer', 'analytics')
   * @param key - The memory key to retrieve
   * @returns The stored value, or null if not found
   * 
   * @example
   * const lastBudget = await ContextManager.getMemory(
   *   'user-uuid',
   *   'media-buyer',
   *   'last_budget_preference'
   * );
   */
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

      // PGRST116 is Supabase's "not found" error code - this is expected when memory doesn't exist
      if (error && error.code !== 'PGRST116') throw error;
      // @ts-ignore - Type narrowing issue with Supabase
      return data?.value || null;
    } catch (error) {
      console.error('Error getting agent memory:', error);
      return null; // Return null instead of throwing to allow graceful handling
    }
  }

  /**
   * Stores agent-specific memory for a user.
   * 
   * Uses upsert to either create new memory or update existing memory.
   * Memory can optionally expire after a certain date for temporary storage.
   * 
   * @param userId - The UUID of the user
   * @param agentType - The type of agent storing the memory
   * @param key - The memory key
   * @param value - The value to store (can be any JSON-serializable data)
   * @param expiresAt - Optional expiration date for the memory
   * @throws Error if save fails
   * 
   * @example
   * await ContextManager.setMemory(
   *   'user-uuid',
   *   'media-buyer',
   *   'last_campaign_viewed',
   *   { campaignId: 'camp-123', viewedAt: new Date() },
   *   new Date(Date.now() + 86400000) // Expires in 24 hours
   * );
   */
  static async setMemory(
    userId: string,
    agentType: string,
    key: string,
    value: any,
    expiresAt?: Date
  ): Promise<void> {
    try {
      // Upsert will insert if the record doesn't exist, or update if it does
      // The unique constraint on (user_id, agent_type, key) ensures proper upsert behavior
      // @ts-ignore - Type issue with Supabase upsert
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

  /**
   * Removes expired agent memory entries.
   * 
   * This method should be called periodically (e.g., via a cron job or scheduled task)
   * to clean up memory that has passed its expiration date. This prevents the
   * agent_memory table from growing indefinitely.
   * 
   * @example
   * // In a scheduled task or cleanup job:
   * await ContextManager.cleanupExpiredMemory();
   */
  static async cleanupExpiredMemory(): Promise<void> {
    try {
      // Delete all memory entries where expires_at is in the past
      const { error } = await supabaseAdmin
        .from('agent_memory')
        .delete()
        .lt('expires_at', new Date().toISOString());

      if (error) throw error;
    } catch (error) {
      console.error('Error cleaning up memory:', error);
      // Don't throw - cleanup failures shouldn't break the application
    }
  }
}

