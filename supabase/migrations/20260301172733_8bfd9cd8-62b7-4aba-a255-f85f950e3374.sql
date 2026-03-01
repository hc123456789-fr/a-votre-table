
-- =============================================
-- Phase 1: Database Foundation
-- =============================================

-- 1. Role enum
CREATE TYPE public.app_role AS ENUM ('client', 'chef', 'extra', 'admin');

-- 2. Document status enum
CREATE TYPE public.document_status AS ENUM ('pending', 'approved', 'rejected');

-- 3. Menu category enum
CREATE TYPE public.menu_category AS ENUM ('entree', 'plat', 'dessert', 'amuse_bouche', 'fromage');

-- =============================================
-- PROFILES TABLE
-- =============================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  bio TEXT,
  location TEXT,
  verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- =============================================
-- USER_ROLES TABLE
-- =============================================
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- =============================================
-- SECURITY DEFINER: has_role
-- =============================================
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- =============================================
-- CHEF_PROFILES TABLE
-- =============================================
CREATE TABLE public.chef_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  specialty TEXT,
  tagline TEXT,
  location TEXT,
  price_from NUMERIC(10,2),
  travel_radius_km INTEGER DEFAULT 20,
  years_experience INTEGER,
  training TEXT,
  cuisine_types TEXT[] DEFAULT '{}',
  verified_at TIMESTAMPTZ,
  stripe_account_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.chef_profiles ENABLE ROW LEVEL SECURITY;

-- =============================================
-- EXTRA_PROFILES TABLE
-- =============================================
CREATE TABLE public.extra_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  skills TEXT[] DEFAULT '{}',
  experience_level TEXT DEFAULT 'beginner',
  hourly_rate NUMERIC(10,2),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.extra_profiles ENABLE ROW LEVEL SECURITY;

-- =============================================
-- ADDRESSES TABLE
-- =============================================
CREATE TABLE public.addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  label TEXT NOT NULL DEFAULT 'Domicile',
  street TEXT NOT NULL,
  city TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;

-- =============================================
-- DOCUMENTS TABLE
-- =============================================
CREATE TABLE public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL, -- 'id', 'siret', 'food_safety', 'cv'
  file_url TEXT NOT NULL,
  status document_status NOT NULL DEFAULT 'pending',
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- =============================================
-- CHEF_MENUS TABLE
-- =============================================
CREATE TABLE public.chef_menus (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chef_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  category menu_category NOT NULL DEFAULT 'plat',
  description TEXT,
  photo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.chef_menus ENABLE ROW LEVEL SECURITY;

-- =============================================
-- CHEF_AVAILABILITY TABLE
-- =============================================
CREATE TABLE public.chef_availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chef_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  available BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (chef_id, date)
);

ALTER TABLE public.chef_availability ENABLE ROW LEVEL SECURITY;

-- =============================================
-- TRIGGER: auto-create profile on signup
-- =============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- TRIGGER: updated_at
-- =============================================
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_chef_profiles_updated_at BEFORE UPDATE ON public.chef_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_extra_profiles_updated_at BEFORE UPDATE ON public.extra_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON public.documents FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- =============================================
-- SECURITY DEFINER: assign_role (for signup)
-- =============================================
CREATE OR REPLACE FUNCTION public.assign_role(_user_id UUID, _role app_role)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_roles (user_id, role)
  VALUES (_user_id, _role)
  ON CONFLICT (user_id, role) DO NOTHING;
  
  -- Auto-create role-specific profile
  IF _role = 'chef' THEN
    INSERT INTO public.chef_profiles (user_id)
    VALUES (_user_id)
    ON CONFLICT (user_id) DO NOTHING;
  ELSIF _role = 'extra' THEN
    INSERT INTO public.extra_profiles (user_id)
    VALUES (_user_id)
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
END;
$$;

-- =============================================
-- RLS POLICIES
-- =============================================

-- PROFILES
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Public can view chef/extra profiles" ON public.profiles FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM public.user_roles WHERE user_roles.user_id = profiles.user_id AND role IN ('chef', 'extra'))
);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- USER_ROLES
CREATE POLICY "Users can view own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins can view all roles" ON public.user_roles FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- CHEF_PROFILES
CREATE POLICY "Anyone can view chef profiles" ON public.chef_profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Chefs can update own profile" ON public.chef_profiles FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Chefs can insert own profile" ON public.chef_profiles FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- EXTRA_PROFILES
CREATE POLICY "Anyone can view extra profiles" ON public.extra_profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Extras can update own profile" ON public.extra_profiles FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Extras can insert own profile" ON public.extra_profiles FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- ADDRESSES
CREATE POLICY "Users manage own addresses" ON public.addresses FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- DOCUMENTS
CREATE POLICY "Users manage own documents" ON public.documents FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Admins can view all documents" ON public.documents FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update documents" ON public.documents FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- CHEF_MENUS
CREATE POLICY "Anyone can view chef menus" ON public.chef_menus FOR SELECT TO authenticated USING (true);
CREATE POLICY "Chefs manage own menus" ON public.chef_menus FOR ALL TO authenticated USING (chef_id = auth.uid()) WITH CHECK (chef_id = auth.uid());

-- CHEF_AVAILABILITY
CREATE POLICY "Anyone can view availability" ON public.chef_availability FOR SELECT TO authenticated USING (true);
CREATE POLICY "Chefs manage own availability" ON public.chef_availability FOR ALL TO authenticated USING (chef_id = auth.uid()) WITH CHECK (chef_id = auth.uid());
