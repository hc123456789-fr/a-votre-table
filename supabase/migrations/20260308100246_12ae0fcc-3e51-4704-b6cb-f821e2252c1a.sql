
-- ============================================
-- PHASE 1: Create all missing tables
-- ============================================

-- Booking status enum
CREATE TYPE public.booking_status AS ENUM ('pending', 'accepted', 'declined', 'paid', 'completed', 'cancelled', 'refunded');

-- Job posting status enum  
CREATE TYPE public.job_status AS ENUM ('open', 'filled', 'cancelled', 'completed');

-- Application status enum
CREATE TYPE public.application_status AS ENUM ('pending', 'shortlisted', 'accepted', 'declined', 'withdrawn');

-- Transaction status enum
CREATE TYPE public.transaction_status AS ENUM ('pending', 'completed', 'refunded', 'failed');

-- Notification type enum
CREATE TYPE public.notification_type AS ENUM (
  'new_booking', 'booking_accepted', 'booking_declined', 'booking_cancelled',
  'new_application', 'application_accepted', 'application_declined',
  'new_message', 'payment_received', 'payout_completed',
  'new_review', 'account_verified', 'admin_alert',
  'new_registration', 'dispute_opened'
);

-- ============================================
-- BOOKINGS
-- ============================================
CREATE TABLE public.bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  chef_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  event_date DATE NOT NULL,
  event_time TIME,
  guests INTEGER NOT NULL DEFAULT 2,
  occasion TEXT,
  dietary_requirements TEXT,
  address_id UUID REFERENCES public.addresses(id),
  address_text TEXT,
  menu_notes TEXT,
  status public.booking_status NOT NULL DEFAULT 'pending',
  amount NUMERIC(10,2),
  commission NUMERIC(10,2),
  chef_payout NUMERIC(10,2),
  client_notes TEXT,
  chef_notes TEXT,
  admin_notes TEXT,
  cancelled_by UUID REFERENCES auth.users(id),
  cancel_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- JOB POSTINGS (Chefs posting extra missions)
-- ============================================
CREATE TABLE public.job_postings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  chef_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  role TEXT NOT NULL DEFAULT 'commis',
  event_date DATE NOT NULL,
  start_time TIME,
  duration_hours NUMERIC(4,1) NOT NULL DEFAULT 4,
  pay_rate NUMERIC(10,2) NOT NULL,
  location TEXT,
  requirements TEXT,
  spots INTEGER NOT NULL DEFAULT 1,
  filled_spots INTEGER NOT NULL DEFAULT 0,
  status public.job_status NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- APPLICATIONS (Extras applying to jobs)
-- ============================================
CREATE TABLE public.applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id UUID NOT NULL REFERENCES public.job_postings(id) ON DELETE CASCADE,
  extra_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  cover_note TEXT,
  status public.application_status NOT NULL DEFAULT 'pending',
  chef_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(job_id, extra_id)
);

-- ============================================
-- MESSAGES
-- ============================================
CREATE TABLE public.messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  job_id UUID REFERENCES public.job_postings(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- TRANSACTIONS
-- ============================================
CREATE TABLE public.transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  payer_id UUID NOT NULL REFERENCES auth.users(id),
  payee_id UUID REFERENCES auth.users(id),
  amount NUMERIC(10,2) NOT NULL,
  commission NUMERIC(10,2) NOT NULL DEFAULT 0,
  net_amount NUMERIC(10,2) NOT NULL,
  status public.transaction_status NOT NULL DEFAULT 'pending',
  stripe_payment_id TEXT,
  stripe_payout_id TEXT,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- REVIEWS
-- ============================================
CREATE TABLE public.reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  job_id UUID REFERENCES public.job_postings(id) ON DELETE SET NULL,
  reviewer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reviewee_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  moderated_at TIMESTAMPTZ,
  moderated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(booking_id, reviewer_id),
  UNIQUE(job_id, reviewer_id)
);

-- ============================================
-- NOTIFICATIONS
-- ============================================
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type public.notification_type NOT NULL,
  title TEXT NOT NULL,
  content TEXT,
  link TEXT,
  read BOOLEAN NOT NULL DEFAULT false,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- ADMIN LOGS
-- ============================================
CREATE TABLE public.admin_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  admin_id UUID NOT NULL REFERENCES auth.users(id),
  action TEXT NOT NULL,
  target_table TEXT,
  target_id UUID,
  target_user_id UUID REFERENCES auth.users(id),
  details JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- TRIGGERS: auto-update updated_at
-- ============================================
CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_job_postings_updated_at BEFORE UPDATE ON public.job_postings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_applications_updated_at BEFORE UPDATE ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================
-- ENABLE REALTIME for messages & notifications
-- ============================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- ============================================
-- RLS POLICIES
-- ============================================

-- BOOKINGS
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Clients can view own bookings" ON public.bookings
  FOR SELECT USING (client_id = auth.uid());

CREATE POLICY "Chefs can view own bookings" ON public.bookings
  FOR SELECT USING (chef_id = auth.uid());

CREATE POLICY "Admins can view all bookings" ON public.bookings
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Clients can create bookings" ON public.bookings
  FOR INSERT WITH CHECK (client_id = auth.uid());

CREATE POLICY "Chefs can update own bookings" ON public.bookings
  FOR UPDATE USING (chef_id = auth.uid());

CREATE POLICY "Admins can update all bookings" ON public.bookings
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

-- JOB POSTINGS
ALTER TABLE public.job_postings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view open jobs" ON public.job_postings
  FOR SELECT USING (true);

CREATE POLICY "Chefs can create jobs" ON public.job_postings
  FOR INSERT WITH CHECK (chef_id = auth.uid() AND public.has_role(auth.uid(), 'chef'));

CREATE POLICY "Chefs can update own jobs" ON public.job_postings
  FOR UPDATE USING (chef_id = auth.uid());

CREATE POLICY "Admins can update all jobs" ON public.job_postings
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

-- APPLICATIONS
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Extras can view own applications" ON public.applications
  FOR SELECT USING (extra_id = auth.uid());

CREATE POLICY "Chefs can view applications to their jobs" ON public.applications
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.job_postings WHERE id = job_id AND chef_id = auth.uid()
  ));

CREATE POLICY "Admins can view all applications" ON public.applications
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Extras can create applications" ON public.applications
  FOR INSERT WITH CHECK (extra_id = auth.uid() AND public.has_role(auth.uid(), 'extra'));

CREATE POLICY "Chefs can update applications to their jobs" ON public.applications
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM public.job_postings WHERE id = job_id AND chef_id = auth.uid()
  ));

CREATE POLICY "Extras can update own applications" ON public.applications
  FOR UPDATE USING (extra_id = auth.uid());

-- MESSAGES
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own messages" ON public.messages
  FOR SELECT USING (sender_id = auth.uid() OR receiver_id = auth.uid());

CREATE POLICY "Admins can view all messages" ON public.messages
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can send messages" ON public.messages
  FOR INSERT WITH CHECK (sender_id = auth.uid());

CREATE POLICY "Receivers can mark messages read" ON public.messages
  FOR UPDATE USING (receiver_id = auth.uid());

-- TRANSACTIONS
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own transactions" ON public.transactions
  FOR SELECT USING (payer_id = auth.uid() OR payee_id = auth.uid());

CREATE POLICY "Admins can view all transactions" ON public.transactions
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- REVIEWS
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view visible reviews" ON public.reviews
  FOR SELECT USING (is_visible = true);

CREATE POLICY "Admins can view all reviews" ON public.reviews
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can create reviews" ON public.reviews
  FOR INSERT WITH CHECK (reviewer_id = auth.uid());

CREATE POLICY "Admins can update reviews" ON public.reviews
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

-- NOTIFICATIONS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications" ON public.notifications
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications" ON public.notifications
  FOR UPDATE USING (user_id = auth.uid());

-- ADMIN LOGS
ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all logs" ON public.admin_logs
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can create logs" ON public.admin_logs
  FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============================================
-- INDEXES for performance
-- ============================================
CREATE INDEX idx_bookings_client ON public.bookings(client_id);
CREATE INDEX idx_bookings_chef ON public.bookings(chef_id);
CREATE INDEX idx_bookings_status ON public.bookings(status);
CREATE INDEX idx_bookings_event_date ON public.bookings(event_date);
CREATE INDEX idx_job_postings_chef ON public.job_postings(chef_id);
CREATE INDEX idx_job_postings_status ON public.job_postings(status);
CREATE INDEX idx_applications_job ON public.applications(job_id);
CREATE INDEX idx_applications_extra ON public.applications(extra_id);
CREATE INDEX idx_messages_sender ON public.messages(sender_id);
CREATE INDEX idx_messages_receiver ON public.messages(receiver_id);
CREATE INDEX idx_notifications_user ON public.notifications(user_id);
CREATE INDEX idx_notifications_read ON public.notifications(user_id, read);
CREATE INDEX idx_transactions_booking ON public.transactions(booking_id);
CREATE INDEX idx_reviews_reviewee ON public.reviews(reviewee_id);
CREATE INDEX idx_admin_logs_admin ON public.admin_logs(admin_id);
