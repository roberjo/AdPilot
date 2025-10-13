// Database types for Supabase

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          clerk_id: string
          email: string
          role: 'owner' | 'admin' | 'viewer'
          preferences: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          clerk_id: string
          email: string
          role?: 'owner' | 'admin' | 'viewer'
          preferences?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          clerk_id?: string
          email?: string
          role?: 'owner' | 'admin' | 'viewer'
          preferences?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
      ad_accounts: {
        Row: {
          id: string
          user_id: string
          platform: string
          account_id: string
          account_name: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          platform: string
          account_id: string
          account_name: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          platform?: string
          account_id?: string
          account_name?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      conversations: {
        Row: {
          id: string
          user_id: string
          title: string
          messages: Json
          context: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          messages?: Json
          context?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          messages?: Json
          context?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
      agent_memory: {
        Row: {
          id: string
          user_id: string
          agent_type: string
          key: string
          value: Json
          expires_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          agent_type: string
          key: string
          value: Json
          expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          agent_type?: string
          key?: string
          value?: Json
          expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      actions_log: {
        Row: {
          id: string
          user_id: string
          conversation_id: string | null
          agent_type: string
          action_type: string
          parameters: Json
          result: Json | null
          status: 'pending' | 'completed' | 'failed' | 'cancelled'
          error: string | null
          requires_confirmation: boolean
          confirmed_at: string | null
          created_at: string
          completed_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          conversation_id?: string | null
          agent_type: string
          action_type: string
          parameters: Json
          result?: Json | null
          status?: 'pending' | 'completed' | 'failed' | 'cancelled'
          error?: string | null
          requires_confirmation?: boolean
          confirmed_at?: string | null
          created_at?: string
          completed_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          conversation_id?: string | null
          agent_type?: string
          action_type?: string
          parameters?: Json
          result?: Json | null
          status?: 'pending' | 'completed' | 'failed' | 'cancelled'
          error?: string | null
          requires_confirmation?: boolean
          confirmed_at?: string | null
          created_at?: string
          completed_at?: string | null
        }
      }
      integrations: {
        Row: {
          id: string
          user_id: string
          platform: string
          access_token: string
          refresh_token: string | null
          token_expires_at: string | null
          scopes: string[]
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          platform: string
          access_token: string
          refresh_token?: string | null
          token_expires_at?: string | null
          scopes: string[]
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          platform?: string
          access_token?: string
          refresh_token?: string | null
          token_expires_at?: string | null
          scopes?: string[]
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      scheduled_tasks: {
        Row: {
          id: string
          user_id: string
          agent_type: string
          action_type: string
          parameters: Json
          schedule: string
          is_active: boolean
          last_run_at: string | null
          next_run_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          agent_type: string
          action_type: string
          parameters: Json
          schedule: string
          is_active?: boolean
          last_run_at?: string | null
          next_run_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          agent_type?: string
          action_type?: string
          parameters?: Json
          schedule?: string
          is_active?: boolean
          last_run_at?: string | null
          next_run_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          tier: 'starter' | 'growth' | 'pro'
          status: 'active' | 'cancelled' | 'past_due' | 'trialing'
          stripe_customer_id: string
          stripe_subscription_id: string
          current_period_start: string
          current_period_end: string
          cancel_at_period_end: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          tier: 'starter' | 'growth' | 'pro'
          status?: 'active' | 'cancelled' | 'past_due' | 'trialing'
          stripe_customer_id: string
          stripe_subscription_id: string
          current_period_start: string
          current_period_end: string
          cancel_at_period_end?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          tier?: 'starter' | 'growth' | 'pro'
          status?: 'active' | 'cancelled' | 'past_due' | 'trialing'
          stripe_customer_id?: string
          stripe_subscription_id?: string
          current_period_start?: string
          current_period_end?: string
          cancel_at_period_end?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      usage_tracking: {
        Row: {
          id: string
          user_id: string
          subscription_id: string
          period: string
          chat_messages: number
          actions_executed: number
          tokens_used: number
          cost: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          subscription_id: string
          period: string
          chat_messages?: number
          actions_executed?: number
          tokens_used?: number
          cost?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          subscription_id?: string
          period?: string
          chat_messages?: number
          actions_executed?: number
          tokens_used?: number
          cost?: number
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: 'owner' | 'admin' | 'viewer'
      action_status: 'pending' | 'completed' | 'failed' | 'cancelled'
      subscription_tier: 'starter' | 'growth' | 'pro'
      subscription_status: 'active' | 'cancelled' | 'past_due' | 'trialing'
    }
  }
}

