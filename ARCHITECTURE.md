# Personal Gemini Journal — Architecture & Security Blueprint

Personal Gemini Journal is a production-grade, sovereign personal reflection and reasoning environment designed with zero-trust tenant isolation, server-side Google Cloud Secret Manager proxying, and AI-assisted action tracking.

---

## 1. System Architecture

```text
┌─────────────────────────────────────────────────────────────┐
│                       Client Browser                        │
│   React 19 + TypeScript + Tailwind CSS + Motion             │
│   • Firebase Authentication (Client SDK)                    │
│   • Direct Firestore SDK (Scoped to /users/{uid}/*)         │
│   • Privacy Shield Obfuscation Filter                       │
└──────────────────────────────┬──────────────────────────────┘
                               │
            ┌──────────────────┴──────────────────┐
            │                                     │
   Firebase Auth ID Token            Firestore Security Rules
   (Bearer in HTTP Headers)          (request.auth.uid == userId)
            │                                     │
            ▼                                     ▼
┌───────────────────────────────┐     ┌───────────────────────┐
│     Full-Stack Server Proxy   │     │    Cloud Firestore    │
│     (Node.js Express + TS)    │     │                       │
│  • Rate Limiting (DoS Defense)│     │  /users/{uid}/        │
│  • Token Verification Layer   │     │    ├── conversations  │
│  • Payload Bound Sanitizer    │     │    ├── summaries      │
│  • Secure HTTP Headers        │     │    ├── commitments    │
│  • Non-Sensitive Logging      │     │    └── auditLogs      │
└───────────────┬───────────────┘     └───────────────────────┘
                │
                ▼
┌───────────────────────────────┐
│  Secret Manager / Server Env  │
│      (GEMINI_API_KEY)         │
└───────────────┬───────────────┘
                │
                ▼
┌───────────────────────────────┐
│       Google Gemini API       │
│       (gemini-3.6-flash)      │
│  • Multi-Turn Chat Reflection │
│  • JSON Structured Summary    │
│  • Weekly Review Synthesis    │
└───────────────────────────────┘
```

---

## 2. Trust Boundaries & Defense-in-Depth

1. **Client Boundary**: Browser clients are assumed hostile. No Gemini API key or administrative credentials ever touch client memory or network traces.
2. **Database Boundary**: Cloud Firestore Security Rules enforce default-deny root rules. Reading and writing is exclusively permitted when `request.auth.uid == userId`.
3. **Server API Boundary**: Endpoints (`/api/journal/chat`, `/api/journal/summarize`, `/api/journal/weekly-synthesis`) require valid Firebase ID tokens and enforce rate limiting and input size controls.
4. **Model Boundary**: Structured prompts separate system governance from user input, applying token bounds and sanitizing output formats.

---

## 3. Firestore Isolation Model

```text
/users/{userId}
   ├── /conversations/{conversationId}
   │      └── /messages/{messageId}
   ├── /summaries/{summaryId}
   ├── /commitments/{commitmentId}
   ├── /settings/{settingId}
   └── /auditLogs/{logId} [Immutable]
```

---

## 4. Original Enhancement Feature: Action Commitment Tracker & Weekly Synthesis

- **Action Commitment Tracker**: Automatically extracts identified commitments from conversation summaries and enables trackable lifecycle progression (`Identified → Planned → In Progress → Completed`).
- **Weekly Personal Review**: Performs cross-session pattern extraction without aggregating across tenants.
