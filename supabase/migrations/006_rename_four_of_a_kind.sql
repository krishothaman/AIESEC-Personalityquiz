-- The dinner is now called "Four of a Kind". The slug stays 'beyond-the-bio' because the
-- backend config (DEFAULT_EVENT_SLUG) and existing rows look the event up by it.
UPDATE public.events SET name = 'Four of a Kind' WHERE slug = 'beyond-the-bio' AND name = 'Beyond the Bio';
ALTER TABLE public.events ALTER COLUMN name SET DEFAULT 'Four of a Kind';
