# Database Documentation — SehatSigap

## 1. Overview
This document is based on the ERD screenshot supplied for Milestone 7. The diagram shows `profiles`, `medical_facilities`, `staff_facilities`, and `emergency_requests`, alongside Supabase Authentication (`auth.users`).

## 2. Tables

### `profiles`
| Column | Type | Description |
|---|---|---|
| `id` | uuid | Profile identifier associated with an authenticated user |
| `full_name` | text | User's full name |
| `email` | text | Email address |
| `phone_number` | text | Phone number |
| `created_at` | timestamptz | Creation timestamp |
| `role` | text | Application role |

### `medical_facilities`
| Column | Type | Description |
|---|---|---|
| `id` | uuid | Facility identifier |
| `name` | text | Facility name |
| `type` | text | Facility type |
| `address` | text | Facility address |
| `phone` | text | Contact number |
| `latitude` | float8 | Facility latitude |
| `longitude` | float8 | Facility longitude |
| `created_at` | timestamptz | Creation timestamp |
| `updated_at` | timestamptz | Last update timestamp |

### `staff_facilities`
| Column | Type | Description |
|---|---|---|
| `id` | uuid | Association identifier |
| `profile_id` | uuid | Reference to `profiles.id` |
| `facility_id` | uuid | Reference to `medical_facilities.id` |
| `created_at` | timestamptz | Creation timestamp |

### `emergency_requests`
| Column | Type | Description |
|---|---|---|
| `id` | uuid | Emergency request identifier |
| `user_id` | uuid | Requesting user's identifier |
| `latitude` | float8 | User latitude |
| `longitude` | float8 | User longitude |
| `status` | text | Request status |
| `description` | text | Emergency description |
| `assigned_ambulance_id` | uuid | Assigned ambulance identifier, if any |
| `nearest_hospital_id` | uuid | Nearest hospital identifier, if any |
| `created_at` | timestamptz | Creation timestamp |
| `updated_at` | timestamptz | Last update timestamp |

## 3. Relationships visible in the ERD
- `staff_facilities.profile_id` → `profiles.id`.
- `staff_facilities.facility_id` → `medical_facilities.id`.
- `profiles.id` is associated with the Supabase authenticated user identifier.
- `emergency_requests.user_id` is shown connected to `auth.users.id`.

The ERD also shows `assigned_ambulance_id` and `nearest_hospital_id`, but their referenced tables are not visible. Verify those foreign keys in Supabase before documenting their target tables.

## 4. Integrity and access control
Use UUIDs consistently for identifiers, define appropriate NOT NULL and foreign-key constraints, and index columns frequently used for filtering after reviewing query patterns. Enable and test Row Level Security (RLS) for personal profile and emergency-location data.

## 5. Verification required
Confirm exact SQL types, nullability, primary/foreign keys, indexes, RLS policies, and any ambulance-related tables in the Supabase dashboard or SQL Editor. The ERD screenshot alone does not establish these details.

## 6. ERD
Insert the SehatSigap ERD screenshot supplied for Milestone 7 here.
