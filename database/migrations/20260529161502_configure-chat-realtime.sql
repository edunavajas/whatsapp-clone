-- Register chat:room:% channel pattern for realtime subscriptions
INSERT INTO realtime.channels (pattern, description, enabled)
VALUES ('chat:room:%', 'Per-room chat message updates', true)
ON CONFLICT (pattern) DO UPDATE
SET description = EXCLUDED.description,
    enabled = EXCLUDED.enabled;

-- Trigger function to publish message_created events to realtime
CREATE OR REPLACE FUNCTION public.publish_chat_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    PERFORM realtime.publish(
        'chat:room:' || NEW.room_id::text,
        'message_created',
        jsonb_build_object(
            'id', NEW.id,
            'room_id', NEW.room_id,
            'author_user_id', NEW.author_user_id,
            'author_name', NEW.author_name,
            'body', NEW.body,
            'created_at', NEW.created_at
        )
    );

    RETURN NEW;
END;
$$;

-- Attach AFTER INSERT trigger to chat_messages
CREATE TRIGGER trigger_publish_chat_message
    AFTER INSERT ON public.chat_messages
    FOR EACH ROW
    EXECUTE FUNCTION public.publish_chat_message();

-- Enable RLS on realtime.channels
ALTER TABLE realtime.channels ENABLE ROW LEVEL SECURITY;

-- RLS: authenticated users can subscribe to chat:room:* channels
-- only if the room exists
CREATE POLICY chat_channels_subscribe
    ON realtime.channels
    FOR SELECT
    TO authenticated
    USING (
        pattern = 'chat:room:%'
        AND EXISTS (
            SELECT 1 FROM public.chat_rooms
            WHERE id = NULLIF(split_part(realtime.channel_name(), ':', 3), '')::uuid
        )
    );

-- Enable RLS on realtime.messages
ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY;

-- RLS: authenticated users can publish to chat:room:* channels
-- only if they are sending messages to an existing room
-- (Note: actual message insertion is controlled by chat_messages RLS)
CREATE POLICY chat_messages_publish
    ON realtime.messages
    FOR INSERT
    TO authenticated
    WITH CHECK (
        channel_name LIKE 'chat:room:%'
        AND EXISTS (
            SELECT 1 FROM public.chat_rooms
            WHERE id = NULLIF(split_part(channel_name, ':', 3), '')::uuid
        )
    );
