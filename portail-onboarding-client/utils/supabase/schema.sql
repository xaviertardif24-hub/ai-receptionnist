-- Script SQL pour configurer la base de données Portail Onboarding Client sur Supabase
-- À exécuter dans le "SQL Editor" de votre tableau de bord Supabase

-- 1. Création de la table des profils utilisateurs
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  full_name text,
  company_name text,
  phone text,
  onboarding_step text default 'welcome', -- welcome, company_details, documents, completed
  onboarding_completed boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Activation de la sécurité RLS (Row Level Security)
alter table public.profiles enable row level security;

-- 3. Politiques d'accès RLS (Row Level Security)
create policy "Les utilisateurs peuvent voir leur propre profil."
  on public.profiles for select
  using ( auth.uid() = id );

create policy "Les utilisateurs peuvent modifier leur propre profil."
  on public.profiles for update
  using ( auth.uid() = id );

-- 4. Fonction Postgres pour créer automatiquement un profil à l'inscription (Sign Up)
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, onboarding_step, onboarding_completed)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'welcome',
    false
  );
  return new;
end;
$$ language plpgsql security definer;

-- 5. Trigger associé pour exécuter la fonction lors de l'insertion dans auth.users
create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
