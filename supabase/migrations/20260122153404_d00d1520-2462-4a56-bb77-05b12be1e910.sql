-- Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('user', 'admin');

-- Create enum for difficulty levels
CREATE TYPE public.difficulty_level AS ENUM ('A', 'B', 'C', 'D', 'E', 'F');

-- Create enum for verdict types
CREATE TYPE public.verdict_type AS ENUM ('pending', 'accepted', 'wrong_answer', 'time_limit_exceeded', 'compilation_error', 'runtime_error');

-- Create enum for programming languages
CREATE TYPE public.programming_language AS ENUM ('cpp', 'python');

-- Create user_roles table (separate from profiles for security)
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL DEFAULT 'user',
    UNIQUE (user_id, role)
);

-- Create profiles table
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL,
    problems_solved INTEGER DEFAULT 0,
    highest_difficulty difficulty_level DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create problems table
CREATE TABLE public.problems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    difficulty difficulty_level NOT NULL,
    statement TEXT NOT NULL,
    input_format TEXT NOT NULL,
    output_format TEXT NOT NULL,
    sample_input TEXT NOT NULL,
    sample_output TEXT NOT NULL,
    time_limit INTEGER NOT NULL DEFAULT 1000,
    memory_limit INTEGER NOT NULL DEFAULT 256,
    test_cases JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create contests table
CREATE TABLE public.contests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    problem_ids UUID[] NOT NULL DEFAULT '{}',
    is_public BOOLEAN NOT NULL DEFAULT true,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create contest_participants table
CREATE TABLE public.contest_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    contest_id UUID REFERENCES public.contests(id) ON DELETE CASCADE NOT NULL,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, contest_id)
);

-- Create submissions table
CREATE TABLE public.submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    problem_id UUID REFERENCES public.problems(id) ON DELETE CASCADE NOT NULL,
    contest_id UUID REFERENCES public.contests(id) ON DELETE SET NULL,
    language programming_language NOT NULL,
    code TEXT NOT NULL,
    verdict verdict_type NOT NULL DEFAULT 'pending',
    execution_time INTEGER,
    memory_used INTEGER,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create helper function to check if user has a role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Create helper function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_role(_user_id, 'admin')
$$;

-- Create helper function to check if contest is active
CREATE OR REPLACE FUNCTION public.is_contest_active(_contest_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.contests
    WHERE id = _contest_id
      AND now() BETWEEN start_time AND end_time
  )
$$;

-- Create function to auto-update updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for profiles updated_at
CREATE TRIGGER profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Create trigger for problems updated_at
CREATE TRIGGER problems_updated_at
BEFORE UPDATE ON public.problems
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Create trigger for contests updated_at
CREATE TRIGGER contests_updated_at
BEFORE UPDATE ON public.contests
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, username, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)), NEW.email);
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable RLS on all tables
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contest_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own roles" ON public.user_roles
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles" ON public.user_roles
FOR SELECT USING (public.is_admin(auth.uid()));

-- RLS Policies for profiles
CREATE POLICY "Anyone can view profiles" ON public.profiles
FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile" ON public.profiles
FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for problems
CREATE POLICY "Anyone can view problems" ON public.problems
FOR SELECT USING (true);

CREATE POLICY "Admins can create problems" ON public.problems
FOR INSERT WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update problems" ON public.problems
FOR UPDATE USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can delete problems" ON public.problems
FOR DELETE USING (public.is_admin(auth.uid()));

-- RLS Policies for contests
CREATE POLICY "Anyone can view public contests" ON public.contests
FOR SELECT USING (is_public = true OR public.is_admin(auth.uid()));

CREATE POLICY "Admins can create contests" ON public.contests
FOR INSERT WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update contests" ON public.contests
FOR UPDATE USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can delete contests" ON public.contests
FOR DELETE USING (public.is_admin(auth.uid()));

-- RLS Policies for contest_participants
CREATE POLICY "Users can view contest participants" ON public.contest_participants
FOR SELECT USING (true);

CREATE POLICY "Authenticated users can join contests" ON public.contest_participants
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave contests they joined" ON public.contest_participants
FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for submissions
CREATE POLICY "Users can view their own submissions" ON public.submissions
FOR SELECT USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

CREATE POLICY "Authenticated users can create submissions" ON public.submissions
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can update submissions" ON public.submissions
FOR UPDATE USING (public.is_admin(auth.uid()));

-- Create indexes for performance
CREATE INDEX idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX idx_problems_difficulty ON public.problems(difficulty);
CREATE INDEX idx_submissions_user_id ON public.submissions(user_id);
CREATE INDEX idx_submissions_problem_id ON public.submissions(problem_id);
CREATE INDEX idx_submissions_contest_id ON public.submissions(contest_id);
CREATE INDEX idx_contest_participants_user_id ON public.contest_participants(user_id);
CREATE INDEX idx_contest_participants_contest_id ON public.contest_participants(contest_id);