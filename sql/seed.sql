DO $$
BEGIN
  IF current_database() <> 'portfolio_db' THEN
    RAISE EXCEPTION 'Wrong target database';
  END IF;
END $$;

INSERT INTO public.projects (title, description, technologies, status)
VALUES
  ('Personal Portfolio', 'This site pairs a responsive frontend with an Express API that reads project details from Neon PostgreSQL.',
   ARRAY['JavaScript', 'Express', 'PostgreSQL'], 'In progress'),
  ('Task Manager', 'A planned workspace for organizing tasks and tracking their progress.',
   ARRAY['JavaScript', 'Express', 'PostgreSQL'], 'Planned'),
  ('Ecommerce Store', 'A planned storefront for browsing products and managing a shopping cart.',
   ARRAY['JavaScript', 'Express', 'PostgreSQL'], 'Planned'),
  ('Blog Platform', 'A planned blogging application for writing, publishing and reading posts.',
   ARRAY['JavaScript', 'Express', 'PostgreSQL'], 'Planned')
ON CONFLICT (title) DO NOTHING;
