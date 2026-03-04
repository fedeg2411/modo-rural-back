# Chat & Realtime with Supabase

This guide explains how to enable realtime chat backed by Supabase, with secure Row-Level Security (RLS) so users only receive updates for conversations they participate in.

## 1) Run the SQL setup

Use the Supabase SQL editor to run:

- `supabase/sql/chat_setup.sql` (in this repo)

It provides:
- Function `public.ensure_dm_conversation(a, b)` to create/fetch DM conversations only if both users are mutually connected (via `user_contacts`) and not blocked.
- Enables RLS and creates read policies for `conversations`, `conversation_participants`, `messages`, `user_contacts`.
- Adds tables to the `supabase_realtime` publication.
- Optional trigger to auto-set `acted_at` on `contact_requests` when status changes.

## 2) Enable Realtime in the UI (optional if step 1 done)

In Supabase: Database ➜ Replication ➜ Realtime ➜ enable for tables:
- `public.conversations`
- `public.conversation_participants`
- `public.messages`
- (optional) `public.user_contacts`

The SQL already adds these to the publication; the UI is a visual check.

## 3) Storage for message attachments

- Create a bucket `message-attachments` (public read recommended for simplicity).
- The backend endpoint `POST /uploads/messages/attachments` stores uploads at `attachments/<userId>/<timestamp>_<originalname>`.
- If you prefer private buckets, add a small endpoint to generate signed URLs for attachment paths.

## 4) Frontend example: subscribe to a user's messages

```ts
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(import.meta.env.VITE_SUPABASE_URL!, import.meta.env.VITE_SUPABASE_ANON_KEY!);

// user must be signed-in with Supabase Auth so auth.uid() is available for RLS

// Subscribe to messages in conversations where the user is a participant
const channel = supabase
  .channel('messages-for-user', { config: { broadcast: { self: false }, presence: { key: 'chat' } } })
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'messages',
      // optional: filter by conversation_id = '...' if you only want a single conversation
    },
    (payload) => {
      // payload.new / payload.old contain row data
      console.log('message change', payload);
    },
  )
  .subscribe();

// Remember to unsubscribe when unmounting
// await supabase.removeChannel(channel)
```

RLS policies ensure the client only receives rows from conversations it participates in.

## 5) DM creation requirements y nuevo campo `listingId`

`POST /conversations/dm` uses `public.ensure_dm_conversation(a,b)`. It will throw unless:
- Both users have each other in `user_contacts` (`owner_user_id -> contact_user_id` both directions), and
- Neither contact is blocked (`is_blocked = false`).

Use the `users/:ownerUserId/contacts` endpoints to create mutual contacts before starting a DM.

Ahora, las conversaciones soportan un campo opcional `listingId` (UUID) para indicar por cuál publicación se inicia la conversación.

### Crear/conectar una conversación DM

Endpoint:

POST `/conversations/dm`

Body:

```
{
  "otherUserId": "<uuid del otro usuario>",
  "listingId": "<uuid de la publicación opcional>"
}
```

Respuesta:

```
{
  "conversationId": "<uuid>"
}
```

Notas:
- Si envías `listingId`, el backend lo asignará a la conversación si aún no tuviera uno. No sobreescribe un `listingId` existente.
- Si omites `listingId`, la conversación quedará sin referencia de publicación.

### Crear conversación de grupo con `listingId` (opcional)

Endpoint:

POST `/conversations`

Body:

```
{
  "type": "group",
  "participantIds": ["<uuid>", "<uuid>", ...],
  "listingId": "<uuid de la publicación opcional>"
}
```

La respuesta incluye el objeto de conversación con el campo `listingId` y el arreglo `participants`.

### Lectura de conversaciones y mensajes

- GET `/conversations/:conversationId` devuelve `{ id, type, createdAt, listingId, participants: [...] }`.
- GET `/users/:userId/conversations` devuelve `{ items: [{ id, type, createdAt, listingId, ... }], total, page, limit }`.
