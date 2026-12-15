/*
# Allow demo companies without an owner

1. Modified Tables
- `companies`: owner_id becomes nullable. Real companies created by recruiters
  always have owner_id (default auth.uid()); seeded demo showcase companies have
  no owner because no auth user exists for them.
2. Security
- No policy changes: owner-only write policies compare auth.uid() = owner_id,
  which is false for ownerless demo rows, so demo companies remain read-only
  for everyone.
*/
ALTER TABLE public.companies ALTER COLUMN owner_id DROP NOT NULL;
