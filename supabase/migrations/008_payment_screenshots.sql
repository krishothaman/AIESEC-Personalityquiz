-- Guests pay the registration fee by UPI and upload a screenshot of the payment.
-- Only guests who have uploaded one are seated. Screenshots live in their own table
-- so listing guests never loads the images.
ALTER TABLE public.participants ADD COLUMN IF NOT EXISTS payment_submitted_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS public.payment_proofs (
    participant_id UUID PRIMARY KEY REFERENCES public.participants(id) ON DELETE CASCADE,
    screenshot TEXT NOT NULL,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Only the backend (service role) reads screenshots; no browser policies.
ALTER TABLE public.payment_proofs ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.payment_proofs TO service_role;
