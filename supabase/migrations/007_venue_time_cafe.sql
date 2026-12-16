-- The event address is now set. Only the old placeholder is replaced, so admin edits are kept.
UPDATE public.events SET venue_address = 'Time Cafe, Nungambakkam'
WHERE slug = 'beyond-the-bio' AND venue_address = 'Address Configurable in Admin Dashboard';
