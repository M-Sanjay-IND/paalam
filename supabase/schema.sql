-- Paalam database: profiles, private two-person conversations, messages and memories.
-- Run once in the Supabase SQL editor (or as a migration).

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique not null,
  name text not null default '',
  language text not null default 'en-IN',
  gender text not null default 'Male' check (gender in ('Male', 'Female')),
  created_at timestamptz not null default now()
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);

create table if not exists public.members (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  primary key (conversation_id, user_id)
);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null default 'text' check (kind in ('text', 'voice')),
  body text not null check (char_length(body) between 1 and 1000),
  body_lang text not null,
  translated text not null default '',
  translated_lang text not null,
  created_at timestamptz not null default now()
);
create index if not exists messages_conv_idx on public.messages (conversation_id, created_at);

create table if not exists public.memories (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  text text not null,
  created_at timestamptz not null default now()
);

-- Membership check used by the policies (security definer avoids policy recursion).
create or replace function public.is_member(conv uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members where conversation_id = conv and user_id = auth.uid());
$$;

-- Create the caller's profile row on sign-up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, lower(new.email), coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Start (or reopen) a private chat with another signed-up person by email.
create or replace function public.start_conversation(other_email text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  other uuid;
  conv uuid;
begin
  if me is null then raise exception 'Not signed in'; end if;
  select id into other from public.profiles where email = lower(trim(other_email));
  if other is null then raise exception 'No Paalam account uses that email yet'; end if;
  if other = me then raise exception 'That is your own email'; end if;
  select m1.conversation_id into conv
    from public.members m1 join public.members m2 on m1.conversation_id = m2.conversation_id
    where m1.user_id = me and m2.user_id = other limit 1;
  if conv is not null then return conv; end if;
  insert into public.conversations default values returning id into conv;
  insert into public.members (conversation_id, user_id) values (conv, me), (conv, other);
  return conv;
end;
$$;
revoke all on function public.start_conversation(text) from public, anon;
grant execute on function public.start_conversation(text) to authenticated;

alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.members enable row level security;
alter table public.messages enable row level security;
alter table public.memories enable row level security;

-- Profiles: you see yourself and the people you share a chat with; you edit only yourself.
drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated using (
  id = auth.uid() or exists (
    select 1 from public.members a join public.members b on a.conversation_id = b.conversation_id
    where a.user_id = auth.uid() and b.user_id = profiles.id)
);
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "conversations read" on public.conversations;
create policy "conversations read" on public.conversations for select to authenticated using (public.is_member(id));

drop policy if exists "members read" on public.members;
create policy "members read" on public.members for select to authenticated using (public.is_member(conversation_id));

drop policy if exists "messages read" on public.messages;
create policy "messages read" on public.messages for select to authenticated using (public.is_member(conversation_id));
drop policy if exists "messages send" on public.messages;
create policy "messages send" on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and public.is_member(conversation_id));

-- Memories are private to the person who saved them.
drop policy if exists "memories own" on public.memories;
create policy "memories own" on public.memories for all to authenticated
  using (owner_id = auth.uid() and public.is_member(conversation_id))
  with check (owner_id = auth.uid() and public.is_member(conversation_id));

-- Live updates for new messages.
do $$ begin
  alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null; end $$;

-- Reactions on messages (one per person per message).
create table if not exists public.reactions (
  message_id bigint not null references public.messages (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  emoji text not null check (char_length(emoji) between 1 and 8),
  created_at timestamptz not null default now(),
  primary key (message_id, user_id)
);
alter table public.reactions enable row level security;
create or replace function public.can_see_message(msg bigint)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.messages m where m.id = msg and public.is_member(m.conversation_id));
$$;
drop policy if exists "reactions read" on public.reactions;
create policy "reactions read" on public.reactions for select to authenticated using (public.can_see_message(message_id));
drop policy if exists "reactions write own" on public.reactions;
create policy "reactions write own" on public.reactions for all to authenticated
  using (user_id = auth.uid() and public.can_see_message(message_id))
  with check (user_id = auth.uid() and public.can_see_message(message_id));
do $$ begin
  alter publication supabase_realtime add table public.reactions;
exception when duplicate_object then null; end $$;

-- Keep helper functions out of reach of signed-out callers.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.is_member(uuid) from public, anon;
revoke execute on function public.can_see_message(bigint) from public, anon;
grant execute on function public.is_member(uuid) to authenticated;
grant execute on function public.can_see_message(bigint) to authenticated;

-- The language a person's family speaks (used for Word of the day). Null means "pick from my chats".
alter table public.profiles add column if not exists native_language text;

-- Invites: a grandchild sets up a family member, who joins with one tap and no email or password.
-- Needs "Anonymous sign-ins" switched on in Supabase Auth. Each invite works once, for 7 days,
-- and only opens a chat with the person who made it.
alter table public.profiles alter column email drop not null;
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, lower(new.email),
          coalesce(new.raw_user_meta_data ->> 'name', split_part(coalesce(new.email, ''), '@', 1), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create table if not exists public.invites (
  token uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  relation text not null default '',
  language text not null,
  gender text not null default 'Female' check (gender in ('Male', 'Female')),
  used_by uuid references public.profiles (id) on delete set null,
  conversation_id uuid references public.conversations (id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days'
);
alter table public.invites enable row level security;
drop policy if exists "invites own" on public.invites;
create policy "invites own" on public.invites for all to authenticated
  using (created_by = auth.uid()) with check (created_by = auth.uid() and used_by is null);

-- What the join screen may show before sign-in: only who invited whom, for a valid token.
create or replace function public.peek_invite(t uuid)
returns table (inviter text, invitee text, language text)
language sql stable security definer set search_path = public as $$
  select p.name, i.name, i.language from public.invites i join public.profiles p on p.id = i.created_by
  where i.token = t and i.used_by is null and i.expires_at > now();
$$;
revoke all on function public.peek_invite(uuid) from public;
grant execute on function public.peek_invite(uuid) to anon, authenticated;

-- Accept: sets up the new person's profile and opens the one chat with the inviter.
create or replace function public.accept_invite(t uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  inv public.invites%rowtype;
  conv uuid;
begin
  if me is null then raise exception 'Not signed in'; end if;
  select * into inv from public.invites where token = t for update;
  if not found or inv.used_by is not null or inv.expires_at <= now() then
    raise exception 'This invite has already been used or has expired';
  end if;
  if inv.created_by = me then raise exception 'This is your own invite. Send it to them.'; end if;
  update public.profiles set name = inv.name, language = inv.language, gender = inv.gender where id = me;
  insert into public.conversations default values returning id into conv;
  insert into public.members (conversation_id, user_id) values (conv, me), (conv, inv.created_by);
  update public.invites set used_by = me, conversation_id = conv where token = t;
  return conv;
end;
$$;
revoke all on function public.accept_invite(uuid) from public, anon;
grant execute on function public.accept_invite(uuid) to authenticated;
