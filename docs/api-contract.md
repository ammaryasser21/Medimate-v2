# Medimate Frontend — Backend API Contract Specification

This document defines every backend endpoint consumed by the Medimate frontend, the environment variables that configure each service, exact request/response payloads, timeout limits, and optimization notes to prevent overfetching and underfetching.

---

## 1. Service Base URLs & Environment Variables

| Service | Env Variable | Default (Local) | Frontend Timeout |
| :--- | :--- | :--- | :--- |
| **Auth & Patient History API** | `NEXT_PUBLIC_AUTH_API_URL` | `http://localhost:5001/api` | `12s` (Profile: `10s`) |
| **AI Clinical Service** (Chat, OCR, Interactions) | `NEXT_PUBLIC_API_URL` | `http://localhost:5000` | Chat: `25s`, OCR: `30s`, Interactions: `15s` |
| **Medicine Catalog Service** | `NEXT_PUBLIC_MEDICINE_API_URL` | `http://localhost:3001/api` | List: `12s`, Autocomplete: `6s` |
| **API Connection Mode** | `NEXT_PUBLIC_API_MODE` | `auto` (`auto` \| `demo` \| `live`) | — |

### Standard Headers
- **JSON endpoints:** `Content-Type: application/json`, `Accept: application/json`
- **Protected endpoints:** `Authorization: Bearer <JWT>`
- **File uploads:** `Content-Type: multipart/form-data` (only `image/jpeg`, `image/png`, `image/webp`, max `10 MB`)

### Standard Error Response Shape
```json
{
  "Status": "Error",
  "message": "Human-readable error explanation (max 240 chars)"
}
```
*(The frontend also supports `{ "error": "..." }` from Python/Flask AI services.)*

---

## 2. Auth & User Profile Service (`NEXT_PUBLIC_AUTH_API_URL`)

### 2.1 `POST /login`
Authenticates an existing patient and returns a signed JWT.

- **Request Body**
```json
{
  "email": "sarah.patient@medimate.health",
  "password": "StrongPassword1!"
}
```
- **JWT Payload Claims Expected**
```json
{
  "userId": "665f1c9a2e1a9d0012345678",
  "email": "sarah.patient@medimate.health",
  "Role": "User",
  "iat": 1734500000,
  "exp": 1735104800
}
```
- **Response (`200 OK`)**
```json
{
  "Status": "Success",
  "Data": {
    "id": "665f1c9a2e1a9d0012345678",
    "token": "<JWT>",
    "expirationDate": "2026-12-26T00:00:00.000Z"
  }
}
```

---

### 2.2 `POST /register`
Registers a new patient account.

- **Request Body**
```json
{
  "username": "Sarah Mitchell",
  "email": "sarah.patient@medimate.health",
  "password": "StrongPassword1!",
  "gender": "Female"
}
```
- **Response (`201 Created` or `200 OK`)**
```json
{
  "status": "Success",
  "message": "Account created successfully",
  "data": {
    "_id": "665f1c9a2e1a9d0012345678",
    "username": "Sarah Mitchell",
    "email": "sarah.patient@medimate.health",
    "gender": "Female"
  }
}
```

---

### 2.3 `GET /users/:userId` *(Protected — Cached 60s, Deduplicated)*
Fetches the patient's profile. `:userId` must be a valid 24-character hex MongoDB ObjectId. Executed **in parallel** with `GET /history` on login and `/profile` mount.

- **Response (`200 OK`)**
```json
{
  "Status": "Success",
  "Data": {
    "_id": "665f1c9a2e1a9d0012345678",
    "username": "Sarah Mitchell",
    "email": "sarah.patient@medimate.health",
    "bio": "Focused on preventive care and heart health.",
    "gender": "Female",
    "profileImage": "https://cdn.example.com/avatars/sarah.png",
    "Role": "User",
    "createdAt": "2025-03-14T10:00:00.000Z",
    "favorites": [
      {
        "id": 1,
        "name": "Amoxicillin 500mg",
        "category": "Penicillin Antibiotic",
        "dosage": "500mg every 8 hours",
        "usage": "Bacterial respiratory and ear infections",
        "sideEffects": ["Nausea", "Diarrhea"],
        "rating": 4.6,
        "reviews": 312
      }
    ]
  }
}
```

---

### 2.4 `PATCH /users/:userId` *(Protected — Invalidates `profile:` cache)*
Updates editable patient profile fields (`username`, `email`, `bio`). `:userId` must be a valid 24-character hex MongoDB ObjectId.

- **Request Body** *(partial updates supported; empty strings for `username` and `email` are omitted)*
```json
{
  "username": "Sarah Mitchell",
  "email": "sarah.patient@medimate.health",
  "bio": "Focused on preventive care and heart health."
}
```
- **Response (`200 OK`)**
```json
{
  "Status": "Success",
  "Data": {
    "_id": "665f1c9a2e1a9d0012345678",
    "username": "Sarah Mitchell",
    "email": "sarah.patient@medimate.health",
    "bio": "Focused on preventive care and heart health."
  }
}
```

---

### 2.5 `PUT /users/:userId` *(Protected — Invalidates `profile:` cache)*
Uploads a profile photo using `multipart/form-data` with field name `profileImage` (no manual `Content-Type` header).

- **Response (`200 OK`)**
```json
{
  "Status": "Success",
  "Data": {
    "_id": "665f1c9a2e1a9d0012345678",
    "username": "Sarah Mitchell",
    "email": "sarah.patient@medimate.health",
    "bio": "Focused on preventive care and heart health.",
    "profileImage": "https://cdn.example.com/avatars/sarah.png"
  }
}
```

---

### 2.6 `PUT /users/changepassword/:userId` *(Protected)*
Changes the password for the user identified by the 24-character hex MongoDB ObjectId `:userId`.

---

## 3. Patient Medical History Service (`NEXT_PUBLIC_AUTH_API_URL`)

### 3.1 `GET /history` *(Protected — Cached 30s, Deduplicated, only loaded on `/profile` & post-login)*
Returns saved prescription and medical test records for the authenticated patient.

- **Response (`200 OK`)**
```json
{
  "success": true,
  "data": [
    {
      "id": "hist_rx_001",
      "type": "prescription",
      "fileName": "Dr_Hanna_Clinic_Prescription.png",
      "uploadedAt": "2026-12-15T10:30:00.000Z",
      "results": {
        "medicines": [
          {
            "id": 101,
            "name": "Amoxicillin 500mg",
            "confidence": 0.97,
            "possibleMatches": ["Amoxicillin 500mg"],
            "dosage": "500 mg (1 capsule)",
            "frequency": "3 times daily",
            "duration": "7 days",
            "category": "Antibiotic",
            "timeOfDay": "multiple",
            "withFood": true,
            "withWater": true,
            "instructions": ["Take one capsule every 8 hours."],
            "warnings": ["Stop if skin rash appears."]
          }
        ]
      }
    },
    {
      "id": "hist_lab_001",
      "type": "medical-test",
      "fileName": "Annual_Wellness_Lab_Panel.png",
      "uploadedAt": "2026-12-10T09:15:00.000Z",
      "results": {
        "tests": [
          {
            "name": "Hemoglobin (Hb)",
            "value": 13.4,
            "unit": "g/dL",
            "normalRange": { "min": 12.0, "max": 16.0 },
            "critical": false,
            "trend": "stable",
            "percentile": 58,
            "lastUpdated": "2026-12-10",
            "category": "Hematology",
            "interpretation": "Healthy oxygen-carrying capacity."
          }
        ]
      }
    }
  ]
}
```

---

### 3.2 `POST /history/prescription` *(Protected — Invalidates `history:` cache)*
Saves an analyzed prescription record.

- **Request Body**
```json
{
  "userId": "665f1c9a2e1a9d0012345678",
  "fileName": "prescription_2026.png",
  "results": {
    "medicines": [ /* ExtractedMedicine[] */ ]
  }
}
```
- **Response (`201 Created`)**
```json
{
  "success": true,
  "data": { /* Saved PrescriptionHistory object */ }
}
```

---

### 3.3 `POST /history/medical-test` *(Protected — Invalidates `history:` cache)*
Saves an analyzed lab test report.

- **Request Body**
```json
{
  "userId": "665f1c9a2e1a9d0012345678",
  "fileName": "lab_report_2026.png",
  "results": {
    "tests": [ /* LabTestResult[] */ ]
  }
}
```
- **Response (`201 Created`)**
```json
{
  "success": true,
  "data": { /* Saved MedicalTestHistory object */ }
}
```

---

### 3.4 `DELETE /history/:id` *(Protected — Invalidates `history:` cache)*
Deletes a specific saved record owned by the authenticated patient.

- **Response (`200 OK` or `204 No Content`)**
```json
{
  "success": true,
  "message": "Record deleted"
}
```

---

## 4. AI Clinical Service (`NEXT_PUBLIC_API_URL`)

### 4.1 `POST /chat` *(Timeout: `25s`, Deduplicated while in-flight)*
Sends a patient question with the last 5 conversation turns to the AI Medical Assistant.

- **Request Body**
```json
{
  "message": "Can I take ibuprofen and paracetamol together?",
  "chat_history": [
    { "type": "bot", "content": "Hello — I'm Medimate AI..." },
    { "type": "user", "content": "I have a mild headache." }
  ]
}
```
- **Response (`200 OK`)**
```json
{
  "message": "For most healthy adults, Ibuprofen and Paracetamol can be taken safely...",
  "is_medical": true,
  "category": "medication"
}
```
> Allowed `category` values: `"general" | "diagnosis" | "medication" | "lifestyle"`

---

### 4.2 `POST /extract-prescriptions` *(Timeout: `30s`, `multipart/form-data`)*
Extracts structured medications from a prescription photo.

- **Request Body (`multipart/form-data`)**: `file` (JPG / PNG / WebP image, <= 10 MB)
- **Response (`200 OK`)**
```json
{
  "prescriptions": [
    {
      "id": 101,
      "name": "Amoxicillin 500mg",
      "confidence": 0.97,
      "possibleMatches": ["Amoxicillin 500mg", "Amoxil 500mg"],
      "dosage": "500 mg (1 capsule)",
      "frequency": "3 times daily (every 8 hours)",
      "duration": "7 days",
      "category": "Antibiotic",
      "timeOfDay": "multiple",
      "withFood": true,
      "withWater": true,
      "instructions": [
        "Take one capsule every 8 hours with a full glass of water.",
        "Complete the full 7-day course."
      ],
      "warnings": [
        "Stop and seek care if rash or facial swelling develops."
      ]
    }
  ]
}
```

---

### 4.3 `POST /extract-medical-tests` *(Timeout: `30s`, `multipart/form-data`)*
Extracts biomarkers, numeric values, reference ranges, and clinical interpretations from a lab report image.

- **Request Body (`multipart/form-data`)**: `file` (JPG / PNG / WebP image, <= 10 MB)
- **Response (`200 OK`)**
```json
{
  "medical_tests": [
    {
      "name": "LDL Cholesterol",
      "value": 164,
      "unit": "mg/dL",
      "normalRange": { "min": 50, "max": 100 },
      "critical": true,
      "trend": "up",
      "percentile": 91,
      "lastUpdated": "2026-12-18",
      "category": "Lipid Panel",
      "interpretation": "Markedly elevated LDL cholesterol increases cardiovascular risk."
    }
  ]
}
```
> Allowed `trend` values: `"up" | "down" | "stable"` (optional)

---

### 4.4 `POST /drug-interactions` *(Timeout: `15s`, Cached 45s, Deduplicated)*
Screens a primary medication against one or more companion medications.

- **Request Body**
```json
{
  "primary_drug": "Simvastatin",
  "related_drugs": ["Clarithromycin", "Warfarin", "Metformin"]
}
```
- **Response (`200 OK`)**
```json
{
  "primary_drug": "Simvastatin",
  "interactions": [
    {
      "drug": "Clarithromycin",
      "has_interactions": true,
      "interactions": [
        "Major Interaction: Clarithromycin strongly inhibits CYP3A4, raising Simvastatin exposure and myopathy risk."
      ]
    },
    {
      "drug": "Metformin",
      "has_interactions": false,
      "interactions": [],
      "message": "No significant interaction found between Simvastatin and Metformin."
    }
  ],
  "summary": {
    "total_drugs_checked": 3,
    "drugs_with_interactions": 2
  }
}
```

---

## 5. Medicine Catalog Service (`NEXT_PUBLIC_MEDICINE_API_URL`)

### 5.1 `GET /medicines` *(Timeout: `12s`, Cached 60s, Deduplicated)*
Paginated, filterable medication reference directory.

- **Query Parameters**
  - `page` (number, default `1`)
  - `limit` (number, default `6`)
  - `search` (string, debounced `280ms`)
  - `classes` (comma-separated string, sorted for cache consistency)
  - `uses` (comma-separated string, sorted for cache consistency)
  - `includeFacets` (`"true" | "false"` — sent as `"true"` only on initial load to avoid overfetching full `classes`/`uses` lists on every page change!)
- **Response (`200 OK`)**
```json
{
  "medicines": [
    {
      "id": 1,
      "NAME": "Amoxicillin 500mg",
      "CLASS": ["Penicillin Antibiotic", "Beta-Lactam"],
      "Uses": ["Upper and lower respiratory tract infections"],
      "SIDEEFFECT": ["Nausea", "Mild diarrhea", "Skin rash"]
    }
  ],
  "totalPages": 3,
  "totalItems": 16,
  "classes": ["ACE Inhibitor", "Analgesic", "Penicillin Antibiotic"],
  "uses": ["Fever reduction", "High blood pressure management"]
}
```

---

### 5.2 `GET /medicines/autocomplete` *(Timeout: `6s`, Debounced `250ms`, Cached 60s, Deduplicated)*
Lightweight typeahead endpoint used by **Medicine Guide** search and **Drug Interaction Checker** inputs so autocomplete never overfetches full side-effect/usage payloads.

- **Query Parameters**
  - `q` (string, min length `2`)
  - `limit` (number, default `6`)
  - `fields` (`"id,NAME,CLASS"`)
- **Response (`200 OK`)**
```json
{
  "suggestions": [
    { "id": 1, "name": "Amoxicillin 500mg", "primaryClass": "Penicillin Antibiotic" },
    { "id": 8, "name": "Amlodipine 5mg", "primaryClass": "Calcium Channel Blocker" }
  ]
}
```
*(Note: The frontend also accepts `{ "medicines": [{ "id": 1, "NAME": "...", "CLASS": ["..."] }] }` if you reuse your existing search controller with field projection.)*

---

## 6. Frontend Data-Fetching Optimizations Built In
- **Zero Duplicate Calls:** `executeDeduplicated()` in `lib/api/request-manager.ts` coalesces simultaneous identical requests and serves fresh TTL-cached reads (`30s–60s`), invalidated automatically on write mutations (`save`, `delete`, `updateProfile`, `logout`, or API mode switch).
- **Zero Overfetching:**
  - `useHistory({ autoLoad: false })` prevents `/prescription` and `/medical-tests` from firing unused `GET /history` calls.
  - `GET /medicines` sends `includeFacets=false` after filter facets are already loaded.
  - `GET /medicines/autocomplete` fetches only `{ id, name, primaryClass }` capped to 6 items.
- **Parallel Independent Fetches:**
  - Post-login and `/profile` mount execute `fetchUserProfile` and `HistoryService.getAll()` concurrently via `Promise.allSettled`.
- **Deterministic Time Limits:** Every data fetch enforces both a soft slow-loading hint (`4–5s`) with Cancel button and a hard timeout cutoff (`6s–30s`) so skeleton loaders never hang indefinitely.
