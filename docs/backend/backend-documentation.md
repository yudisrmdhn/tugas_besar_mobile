# Backend Documentation — SehatSigap

## 1. Overview
SehatSigap uses Supabase as its backend platform. Backend access is organized into service modules under `src/services/`, separating data operations from screen components.

The project structure shown during development includes:
- `authService.ts`
- `emergencyService.ts`
- `facilityService.ts`
- `locationService.ts`
- `networkService.ts`
- `offlineService.ts`
- `realtimeService.ts`
- `searchService.ts`
- `secureStorage.ts`
- `supabase.ts`

Confirm the current source tree before submission.

## 2. Supabase client
The client is initialized in `src/services/supabase.ts` using:
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

The configuration validates the URL/key and uses AsyncStorage for session persistence, automatic token refresh, and disabled URL session detection. Never place a Supabase service-role key in the mobile application.

## 3. Service responsibilities
- **`authService.ts`** — authentication operations such as registration, login, logout, and retrieving the current session/user. List exact exported functions from the source file.
- **`emergencyService.ts`** — emergency-request data operations. The ERD shows request ownership, coordinates, status, description, assigned ambulance identifier, nearest hospital identifier, and timestamps. Document only operations actually implemented.
- **`facilityService.ts`** — queries for medical-facility information such as name, type, address, phone, and coordinates.
- **`locationService.ts`** — location permission and coordinate-related operations. Describe the actual implementation.
- **`networkService.ts`** — network connectivity status.
- **`offlineService.ts`** — offline data handling and synchronization. Describe actual retry/queue behavior only if implemented.
- **`realtimeService.ts`** — Supabase Realtime subscriptions. Specify actual tables/events and cleanup behavior from the code.
- **`searchService.ts`** — search-related operations.
- **`secureStorage.ts`** — secure local storage operations. Specify the actual stored values and mechanism from the code.

## 4. General data flow
1. A screen receives a user action.
2. The screen calls the appropriate function in `src/services/`.
3. The service performs a Supabase query or local operation.
4. The service returns data or an error.
5. The screen updates its state and displays the result.

Adjust this flow if the implementation differs.

## 5. Error handling
Document actual handling for Supabase errors, missing/expired sessions, network failures, empty results, and offline synchronization failures. Do not claim that a case is handled unless the source code confirms it.

## 6. Integration evidence
Attach real evidence for authentication, emergency-request creation/retrieval, facility retrieval, Realtime updates, and offline synchronization where those features are implemented. A mocked unit-test result is not proof of a live database operation.
