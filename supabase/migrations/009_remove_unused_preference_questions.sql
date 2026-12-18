-- The guest form no longer asks "What kind of person would you like to meet?"
-- (it overlapped with the social-energy question) or "Would you prefer not to be paired
-- with someone you already know?" (nothing could act on it; organisers use the private note
-- and Do-Not-Pair Exclusions instead).
--
-- Deploying: run step 1 before the new backend goes live, so the old and new backends both
-- work during the switch. Run step 2 once the new backend is live.

-- Step 1: stop requiring answers to the removed questions.
ALTER TABLE public.participant_preferences ALTER COLUMN partner_preference DROP NOT NULL;
ALTER TABLE public.participant_preferences ALTER COLUMN avoid_known_people DROP NOT NULL;

-- Step 2: remove the columns.
ALTER TABLE public.participant_preferences DROP COLUMN IF EXISTS partner_preference;
ALTER TABLE public.participant_preferences DROP COLUMN IF EXISTS avoid_known_people;
