DO $$
BEGIN
  IF current_database() <> 'portfolio_db' THEN
    RAISE EXCEPTION 'Wrong target database';
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.projects (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title text NOT NULL UNIQUE CHECK (btrim(title) <> ''),
  description text NOT NULL,
  technologies text[] NOT NULL DEFAULT '{}',
  status text NOT NULL CHECK (status IN ('Planned', 'In progress', 'Completed')),
  github_url text,
  live_demo_url text
);
