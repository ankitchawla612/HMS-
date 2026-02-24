-- Migration: 018_create_messaging.sql
-- Description: Creates the messaging schema (threads, participants, messages) and enforces RLS for tenant isolation.

-- 1. Message Threads
CREATE TABLE IF NOT EXISTS public.message_threads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
    title TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- 2. Thread Participants
CREATE TABLE IF NOT EXISTS public.thread_participants (
    thread_id UUID REFERENCES public.message_threads(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_read_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (thread_id, user_id)
);

-- 3. Messages
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    thread_id UUID REFERENCES public.message_threads(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.message_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.thread_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Message Threads Policies
-- Users can view threads they are participants in, OR all threads in their hospital? Let's say all threads in their hospital for a simple org-wide chat, or we can restrict it. Let's restrict to hospital_id for now to allow hospital-wide channels.
CREATE POLICY "Users can view threads in their hospital"
ON public.message_threads FOR SELECT
USING (hospital_id = public.get_auth_hospital_id());

CREATE POLICY "Users can insert threads in their hospital"
ON public.message_threads FOR INSERT
WITH CHECK (hospital_id = public.get_auth_hospital_id());

CREATE POLICY "Users can update threads in their hospital"
ON public.message_threads FOR UPDATE
USING (hospital_id = public.get_auth_hospital_id());

-- Thread Participants Policies
CREATE POLICY "Users can view participants in their hospital's threads"
ON public.thread_participants FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.message_threads t
        WHERE t.id = thread_id AND t.hospital_id = public.get_auth_hospital_id()
    )
);

CREATE POLICY "Users can insert participants for their hospital's threads"
ON public.thread_participants FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.message_threads t
        WHERE t.id = thread_id AND t.hospital_id = public.get_auth_hospital_id()
    )
);

CREATE POLICY "Users can update their own participant record"
ON public.thread_participants FOR UPDATE
USING (user_id = auth.uid());

CREATE POLICY "Users can delete participants in their hospital's threads"
ON public.thread_participants FOR DELETE
USING (
    EXISTS (
        SELECT 1 FROM public.message_threads t
        WHERE t.id = thread_id AND t.hospital_id = public.get_auth_hospital_id()
    )
);

-- Messages Policies
CREATE POLICY "Users can view messages in their hospital's threads"
ON public.messages FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.message_threads t
        WHERE t.id = thread_id AND t.hospital_id = public.get_auth_hospital_id()
    )
);

CREATE POLICY "Users can insert messages in their hospital's threads"
ON public.messages FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.message_threads t
        WHERE t.id = thread_id AND t.hospital_id = public.get_auth_hospital_id()
    ) AND sender_id = auth.uid()
);

CREATE POLICY "Users can update their own messages"
ON public.messages FOR UPDATE
USING (sender_id = auth.uid());

-- Triggers for updated_at
CREATE TRIGGER set_timestamp_message_threads
BEFORE UPDATE ON public.message_threads
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_message_threads_hospital_id ON public.message_threads(hospital_id);
CREATE INDEX IF NOT EXISTS idx_thread_participants_user_id ON public.thread_participants(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_thread_id ON public.messages(thread_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages(created_at DESC);

-- Enable Realtime for Messages
-- Usually done via the Supabase dashboard or by altering the publication:
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
-- We'll omit this here and handle it via MCP if needed, or assume it's set manually if error.
