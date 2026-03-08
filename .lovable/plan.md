

## Analysis

The current project has a well-designed homepage with premium B&W editorial styling (Playfair Display + Inter, warm grays, cinematic hero). Lovable Cloud is enabled but the database is completely empty -- no tables, no functions, no triggers. The project is purely a static landing page today.

The request is enormous -- essentially a full production marketplace with 4 role dashboards, Stripe Connect, real-time messaging, job board, booking system, admin panel, GDPR compliance, notifications, etc. This cannot be built in a single prompt. It needs to be broken into sequential phases.

## Phased Implementation Plan

### Phase 1: Database Foundation & Authentication

**Database tables** (via migrations):
- `profiles` -- user profiles linked to `auth.users`, with fields: full_name, avatar_url, phone, bio, location, verified (boolean), created_at
- `user_roles` -- role enum (`client`, `chef`, `extra`, `admin`) with user_id FK, using the security definer pattern from the instructions
- `chef_profiles` -- extended chef data: specialty, tagline, location, price_from, travel_radius_km, years_experience, training, verified_at, stripe_account_id
- `extra_profiles` -- extended extra data: skills (array), experience_level, hourly_rate, verified_at
- `addresses` -- client saved addresses: label, street, city, postal_code, lat, lng
- `documents` -- uploaded verification docs: user_id, type (id, siret, food_safety, cv), file_url, status (pending/approved/rejected), admin_notes
- `chef_menus` -- sample menus: chef_id, name, category (entree/plat/dessert), description, photo_url
- `chef_availability` -- chef_id, date, available (boolean)

**Auth setup:**
- Email/password signup with email verification (no auto-confirm)
- Role selection during signup (client/chef/extra)
- Auth pages: `/auth/login`, `/auth/signup`, `/auth/forgot-password`, `/reset-password`
- Auth context provider with role-based routing
- Protected route wrapper component

**RLS policies:**
- Profiles: users read own, update own; public read for chefs/extras
- User roles: read own only; managed via security definer function
- Documents: users manage own; admins read all via `has_role()`

### Phase 2: Chef Discovery & Profiles

- `/chefs` page with filters (location, cuisine type, budget, date, rating)
- Chef cards grid with pagination
- `/chefs/:id` profile page with bio, menus (accordion), reviews, availability calendar, "Demander un devis" CTA
- Favorite chefs functionality (favorites table)

### Phase 3: Booking System

**Database tables:**
- `bookings` -- client_id, chef_id, date, time_slot, guest_count, occasion, cuisine_preferences, allergies, budget_per_person, address_id, status enum (pending/accepted/declined/paid/completed/cancelled/refunded), stripe_payment_intent_id, total_amount, platform_fee, cancellation_reason
- `booking_messages` -- for booking-specific communication

**Flow:**
- Multi-step booking form (event details → preferences → contact → summary)
- Chef receives notification, can accept/decline
- Status management with appropriate transitions

### Phase 4: Stripe Connect Integration

- Enable Stripe via Lovable's Stripe tool
- Chef onboarding to Stripe Connect
- Payment authorization on booking request, capture on acceptance
- Platform commission deduction
- Automated payouts
- Refund handling

### Phase 5: Extras Job Board

**Database tables:**
- `job_postings` -- chef_id, date, start_time, duration, location, event_type, role_needed, extras_needed, pay_rate, pay_type (hourly/flat), experience_required, dress_code, description, status
- `job_applications` -- job_id, extra_id, message, status enum (applied/shortlisted/accepted/rejected/completed)

**Pages:**
- `/extras-jobs` -- browse/filter job listings
- `/extras-jobs/post` -- chef creates job posting
- Application flow with status tracking

### Phase 6: Dashboards

- `/dashboard/client` -- bookings, messages, favorites, profile settings
- `/dashboard/chef` -- booking requests, job postings, extra applications, earnings, calendar, profile/menu editor, reviews
- `/dashboard/extra` -- available jobs, applications, upcoming missions, earnings, profile/availability
- `/admin` -- user verification queue, disputes, user management, booking oversight, transactions, content moderation, analytics KPIs

### Phase 7: Messaging System

**Database tables:**
- `conversations` -- participants, type (booking/job), reference_id
- `messages` -- conversation_id, sender_id, content, file_url, read_at, created_at

- Real-time messaging using Lovable Cloud's realtime capabilities
- Conversation inbox in each dashboard
- Typing indicators, read receipts

### Phase 8: Reviews & Notifications

**Database tables:**
- `reviews` -- reviewer_id, reviewee_id, booking_id or job_application_id, rating (1-5), comment, photos, created_at
- `notifications` -- user_id, type, title, body, reference_type, reference_id, read, created_at

- In-app notification center (bell icon)
- Email notifications via edge functions
- Review submission after completed bookings/missions

### Phase 9: GDPR & Polish

- Cookie consent banner
- Data export endpoint (edge function)
- Account deletion flow
- Privacy policy & CGU pages (`/mentions-legales`, `/cgu`, `/confidentialite`)
- FAQ page
- Scroll animations (intersection observer)
- SEO meta tags per page

## Recommended Approach

This is a large platform. I recommend building it phase by phase, starting with **Phase 1 (Database + Auth)** -- this is the foundation everything else depends on. Each phase should be a separate conversation prompt for best results.

Shall I proceed with **Phase 1: Database Foundation & Authentication**?

