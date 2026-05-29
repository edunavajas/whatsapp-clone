-- Create chat_rooms table
CREATE TABLE IF NOT EXISTS public.chat_rooms (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slug text NOT NULL UNIQUE,
    name text NOT NULL UNIQUE,
    created_by_user_id uuid REFERENCES auth.users(id),
    is_default boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Create chat_messages table
CREATE TABLE IF NOT EXISTS public.chat_messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id uuid NOT NULL REFERENCES public.chat_rooms(id) ON DELETE CASCADE,
    author_user_id uuid NOT NULL REFERENCES auth.users(id),
    author_name text NOT NULL,
    body text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- Validation: max body length 2000 chars
ALTER TABLE public.chat_messages
    ADD CONSTRAINT chat_messages_body_max_length
    CHECK (LENGTH(body) <= 2000);

-- Validation: non-empty body (trimmed length > 0)
ALTER TABLE public.chat_messages
    ADD CONSTRAINT chat_messages_body_not_empty
    CHECK (LENGTH(TRIM(body)) > 0);

-- Unique constraint: only one non-default room per creator
-- This enforces the "room creation limit" at the DB level
CREATE UNIQUE INDEX idx_chat_rooms_one_custom_per_creator
    ON public.chat_rooms (created_by_user_id)
    WHERE is_default = false;

-- Helper function to derive author_name from auth.users
-- Priority: profile->name -> metadata->name -> email local-part
CREATE OR REPLACE FUNCTION public.get_user_display_name(p_user_id uuid)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
AS $$
DECLARE
    v_profile jsonb;
    v_metadata jsonb;
    v_email text;
    v_name text;
BEGIN
    SELECT profile, metadata, email
    INTO v_profile, v_metadata, v_email
    FROM auth.users
    WHERE id = p_user_id;

    -- Try profile->name first
    v_name := v_profile ->> 'name';
    IF v_name IS NOT NULL AND LENGTH(TRIM(v_name)) > 0 THEN
        RETURN TRIM(v_name);
    END IF;

    -- Try metadata->name second
    v_name := v_metadata ->> 'name';
    IF v_name IS NOT NULL AND LENGTH(TRIM(v_name)) > 0 THEN
        RETURN TRIM(v_name);
    END IF;

    -- Fallback to email local-part
    IF v_email IS NOT NULL THEN
        RETURN SPLIT_PART(v_email, '@', 1);
    END IF;

    RETURN 'Unknown';
END;
$$;

-- Trigger function to auto-populate author_name on insert
CREATE OR REPLACE FUNCTION public.set_message_author_name()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    NEW.author_name := public.get_user_display_name(NEW.author_user_id);
    RETURN NEW;
END;
$$;

-- Attach trigger to chat_messages
CREATE TRIGGER trigger_set_message_author_name
    BEFORE INSERT ON public.chat_messages
    FOR EACH ROW
    EXECUTE FUNCTION public.set_message_author_name();

-- Seed default 'general' room
INSERT INTO public.chat_rooms (slug, name, is_default)
VALUES ('general', 'General', true)
ON CONFLICT (slug) DO NOTHING;

-- Enable RLS on chat_rooms
ALTER TABLE public.chat_rooms ENABLE ROW LEVEL SECURITY;

-- RLS: authenticated users can SELECT all rooms
CREATE POLICY chat_rooms_select
    ON public.chat_rooms
    FOR SELECT
    TO authenticated
    USING (true);

-- RLS: authenticated users can INSERT custom rooms only (is_default = false)
CREATE POLICY chat_rooms_insert
    ON public.chat_rooms
    FOR INSERT
    TO authenticated
    WITH CHECK (
        is_default = false
        AND created_by_user_id = (SELECT auth.uid())
    );

-- RLS: authenticated users can DELETE their own custom rooms only
CREATE POLICY chat_rooms_delete
    ON public.chat_rooms
    FOR DELETE
    TO authenticated
    USING (
        is_default = false
        AND created_by_user_id = (SELECT auth.uid())
    );

-- No UPDATE policies (not allowed)

-- Enable RLS on chat_messages
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- RLS: authenticated users can SELECT all messages
CREATE POLICY chat_messages_select
    ON public.chat_messages
    FOR SELECT
    TO authenticated
    USING (true);

-- RLS: authenticated users can INSERT only when they are the author
-- AND the target room exists
CREATE POLICY chat_messages_insert
    ON public.chat_messages
    FOR INSERT
    TO authenticated
    WITH CHECK (
        author_user_id = (SELECT auth.uid())
        AND EXISTS (
            SELECT 1 FROM public.chat_rooms
            WHERE id = room_id
        )
    );

-- No UPDATE or DELETE policies (not allowed)

-- Create indexes for common query patterns
CREATE INDEX idx_chat_messages_room_id ON public.chat_messages(room_id);
CREATE INDEX idx_chat_messages_created_at ON public.chat_messages(created_at DESC);
CREATE INDEX idx_chat_rooms_is_default ON public.chat_rooms(is_default);
