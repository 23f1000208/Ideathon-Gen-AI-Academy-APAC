# Security Constitution & Policy (SECURITY.md)

Personal Gemini Journal adheres to the Google Cloud / OWASP ASVS Security Constitution.

---

## 1. Threat Model & Mitigations

| Threat | Attack Vector | Impact | Mitigation | Verification Method |
| :--- | :--- | :--- | :--- | :--- |
| **IDOR / Cross-User Firestore Access** | Changing UID or document ID in client requests | Unauthorized access to private thoughts | Firestore security rules enforce `request.auth.uid == userId` | Automated security rule unit tests & penetration verification |
| **Secret & API Key Leakage** | Inspecting client bundles or network headers | Quota theft, API abuse | Full-stack server proxy; Gemini SDK only loaded server-side | Client bundle source audit & browser DevTools trace audit |
| **Prompt Injection** | Crafting payloads to override system prompts | Misbehavior or unintended output | Strict role separation, system instructions, temperature limits | Adversarial prompt testing |
| **Denial of Service / Resource Exhaustion** | Flooding chat and summary endpoints | Server crash, quota exhaustion | In-memory token bucket rate limiting (30 req/min/IP), max payload limits (1MB, 4K chars/msg) | Load testing returning HTTP 429 |
| **Sensitive Journal Logging** | Printing raw conversation bodies in logs | PII / private reflections in operational logs | Sanitized error handlers that emit only error codes | Log review on deliberate failure injections |
| **Shoulder Surfing** | Physical observation of screen | In-person privacy loss | One-click Privacy Shield blur filter in application header | Visual UI verification |

---

## 2. Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false; // Default Deny
    }
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      match /{allSubcollections=**} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

---

## 3. Vulnerability Reporting

To report security vulnerabilities, please contact the development team with detailed reproduction steps and logs.
