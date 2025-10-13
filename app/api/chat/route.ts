import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { agentRouter } from '@/agents/core/agent-router';
import { ContextManager } from '@/agents/core/context-manager';
import { supabaseAdmin } from '@/lib/db/supabase';
import { generateId } from '@/lib/utils';

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { message, history } = body;

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Get or create user in database
    let { data: user, error: userError } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('clerk_id', userId)
      .single();

    if (userError || !user) {
      // Create user if doesn't exist
      const { data: newUser, error: createError } = await supabaseAdmin
        .from('users')
        .insert({
          clerk_id: userId,
          email: 'user@example.com', // Would get from Clerk in production
          role: 'owner',
        })
        .select()
        .single();

      if (createError) {
        console.error('Error creating user:', createError);
        return NextResponse.json(
          { error: 'Failed to create user' },
          { status: 500 }
        );
      }

      user = newUser;
    }

    // Get or create conversation
    let { data: conversations, error: convError } = await supabaseAdmin
      .from('conversations')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false })
      .limit(1);

    if (convError) {
      console.error('Error fetching conversations:', convError);
    }

    let conversationId: string;

    if (!conversations || conversations.length === 0) {
      // Create new conversation
      const { data: newConv, error: createConvError } = await supabaseAdmin
        .from('conversations')
        .insert({
          user_id: user.id,
          title: 'New Conversation',
          messages: [],
        })
        .select()
        .single();

      if (createConvError) {
        console.error('Error creating conversation:', createConvError);
        return NextResponse.json(
          { error: 'Failed to create conversation' },
          { status: 500 }
        );
      }

      conversationId = newConv.id;
    } else {
      conversationId = conversations[0].id;
    }

    // Get full context
    const context = await ContextManager.getContext(
      user.id,
      conversationId,
      message
    );

    // Route to appropriate agent
    const response = await agentRouter.route(context);

    // Add message to conversation
    await ContextManager.addMessage(conversationId, {
      id: generateId(),
      conversationId,
      role: 'user',
      content: message,
      createdAt: new Date(),
    });

    await ContextManager.addMessage(conversationId, {
      id: generateId(),
      conversationId,
      role: 'assistant',
      content: response.message,
      agentType: response.intent.actionType as any,
      metadata: response.metadata,
      createdAt: new Date(),
    });

    return NextResponse.json({
      message: response.message,
      intent: response.intent,
      actionRequired: response.actionRequired,
      metadata: response.metadata,
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

