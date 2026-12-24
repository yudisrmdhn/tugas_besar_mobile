# Security Documentation — SehatSigap

## 1. Overview
SehatSigap handles account information and emergency-related location data. Security controls must prevent unauthorized access to user profiles and emergency records.

This document is a verification guide; checklist items must not be marked complete until checked in the actual project.

## 2. Authentication
The application uses Supabase Authentication. Protected features should require a valid session, handle expired sessions, and provide a logout operation. Passwords must not be stored directly in application tables or logs.

## 3. Environment variables and keys
The Supabase URL and publishable key are loaded from Expo public environment variables.
- Never embed a Supabase `service_role` key in the mobile app.
- Keep `.env` out of version control.
- Use placeholder values in `.env.example`.
- Rotate any secret accidentally committed or shared.

A publishable key is not a replacement for database authorization controls.

## 4. Row Level Security (RLS)
Enable RLS on tables containing protected data and define policies based on authenticated identity and application role.

Review policies for:
- `profiles`: users should access only permitted profile records.
- `emergency_requests`: users should access only requests they are authorized to view; staff access should be limited by role/assignment.
- `staff_facilities`: only authorized administrators should manage staff-to-facility assignments.
- `medical_facilities`: decide whether records are publicly readable; restrict write operations to authorized roles.

Avoid broad `USING (true)` or `WITH CHECK (true)` policies on sensitive tables.

## 5. Location-data protection
Emergency coordinates are sensitive. Collect them only when needed, request location permission appropriately, restrict access through RLS, avoid logging precise coordinates in production, and do not expose emergency locations to unrelated users.

## 6. Local storage and logging
Review `secureStorage.ts` to identify sensitive values stored using platform-secure storage. Do not store passwords or service-role keys locally. Avoid logging passwords, access/refresh tokens, or unnecessary personal data. User-facing errors should not expose secrets or internal database details.

## 7. Security verification checklist
- [ ] RLS is enabled on every table containing protected user/emergency data.
- [ ] Policies are tested with multiple user accounts and relevant roles.
- [ ] A user cannot access another user's private profile or emergency request without authorization.
- [ ] Staff access is limited to authorized facilities and requests.
- [ ] No service-role key or secret is committed to the repository.
- [ ] `.env` is excluded from Git; `.env.example` contains placeholders only.
- [ ] Sensitive tokens and precise location data are not written to production logs.
- [ ] Logout and expired-session behavior are tested.

## 8. Evidence
Attach screenshots or test results from Supabase Authentication, RLS policies, and authorization tests. Mark checklist items only after verifying them in the actual project.
