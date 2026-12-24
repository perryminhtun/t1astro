-- T1 Astro weekly Monday batch payout.
-- Apply to database t1_astro only. Never connect to or migrate the POS database.
-- Built-in Postgres only. No extensions required beyond gen_random_uuid().

CREATE TABLE IF NOT EXISTS payout_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  week_start_date date NOT NULL,
  week_end_date date NOT NULL,
  astrologer_id uuid NOT NULL,
  total_gross_mmk integer NOT NULL,
  commission_10pct_mmk integer NOT NULL,
  net_payout_90pct_mmk integer NOT NULL,
  status varchar(32) NOT NULL,
  transfer_ref varchar(80),
  paid_at timestamptz,
  paid_by_admin_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT payout_batches_status_check
    CHECK (status IN ('payout_pending', 'paid_out')),
  CONSTRAINT payout_batches_week_end_check
    CHECK (week_end_date = week_start_date + 6),
  CONSTRAINT payout_batches_amounts_check
    CHECK (
      total_gross_mmk >= 0
      AND commission_10pct_mmk >= 0
      AND net_payout_90pct_mmk >= 0
      AND commission_10pct_mmk + net_payout_90pct_mmk = total_gross_mmk
    ),
  CONSTRAINT payout_batches_paid_fields_check
    CHECK (
      (status = 'payout_pending' AND transfer_ref IS NULL AND paid_at IS NULL AND paid_by_admin_id IS NULL)
      OR (status = 'paid_out' AND transfer_ref IS NOT NULL AND paid_at IS NOT NULL AND paid_by_admin_id IS NOT NULL)
    ),
  CONSTRAINT payout_batches_week_astrologer_unique
    UNIQUE (week_start_date, astrologer_id)
);

COMMENT ON TABLE payout_batches IS
  'One Monday batch per astrologer for the previous Monday-Sunday week. Sunday 23:59 Asia/Yangon cutoff. Status starts payout_pending; paid_out only after admin records transfer_ref.';

CREATE TABLE IF NOT EXISTS consultation_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  astrologer_id uuid NOT NULL,
  client_user_id uuid,
  client_name varchar(120) NOT NULL,
  fee_mmk integer NOT NULL,
  status varchar(32) NOT NULL DEFAULT 'pending_verification',
  payment_transaction_id varchar(80),
  completed_at timestamptz,
  payout_batch_id uuid REFERENCES payout_batches (id),
  payout_status varchar(32),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT consultation_bookings_status_check
    CHECK (status IN ('pending_verification', 'confirmed', 'completed', 'cancelled')),
  CONSTRAINT consultation_bookings_fee_check
    CHECK (fee_mmk >= 0),
  CONSTRAINT consultation_bookings_payout_status_check
    CHECK (payout_status IS NULL OR payout_status IN ('payout_pending', 'paid_out'))
);

COMMENT ON TABLE consultation_bookings IS
  '1-on-1 consultation bookings. Fee is collected into the T1 Astro account first. Status: pending_verification -> confirmed -> completed. Only completed bookings with completed_at inside the Monday-Sunday week are payout-eligible. Subscription and registration fees never attach a payout_batch_id.';

COMMENT ON COLUMN consultation_bookings.payout_batch_id IS
  'Nullable. Set when the completed booking is included in a weekly payout batch.';

CREATE INDEX IF NOT EXISTS consultation_bookings_payout_batch_id_idx
  ON consultation_bookings (payout_batch_id);

CREATE INDEX IF NOT EXISTS consultation_bookings_week_eligibility_idx
  ON consultation_bookings (astrologer_id, status, completed_at);
