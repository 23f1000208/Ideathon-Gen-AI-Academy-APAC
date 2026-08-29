# Personal Gemini Journal

> A secure, production-grade personal AI journal featuring sovereign zero-trust tenant isolation, server-side Google Cloud Secret Manager proxying, multi-turn reflective dialogues, auto-summarization, and an Action Commitment Tracker.

---

## 🌟 Key Features

1. **Firebase Authentication**: Seamless Google Sign-In and Email/Password authentication with Firebase tokens.
2. **Zero-Trust Cloud Firestore Isolation**: User documents are strictly partitioned under `/users/{uid}/*` and guarded by default-deny Firestore Security Rules.
3. **Multi-Turn Gemini Dialogue**: Context-aware reflection, brainstorming, planning, and idea exploration via `gemini-3.6-flash`.
4. **Automated Structured Summarization**: Generates narrative overviews, key ideas, mindset reflections, decisions, and questions to revisit.
5. **Action Commitment Tracker (Original Enhancement)**: Automatically extracts actionable commitments from session summaries and tracks their lifecycle from `Identified` to `Completed`.
6. **Weekly Personal Review**: Private multi-session synthesis detecting recurring growth themes and focus areas.
7. **Privacy Shield**: One-click physical shoulder-surfing obfuscation filter.
8. **Live Security Audit & Threat Model**: Built-in adversarial audit suite testing token verification, secret concealment, and tenant boundaries.

---

## 🛡️ Security Architecture

- **No Client-Side Secrets**: Browser clients never receive or store the `GEMINI_API_KEY`. All Gemini SDK interactions are proxied through an authenticated Express backend.
- **Server Rate Limiting**: Built-in 30 req/min per-client rate limiting to prevent abuse and denial of service.
- **Strict Headers**: Enforces `X-Content-Type-Options: nosniff`, `X-Frame-Options`, and `Referrer-Policy`.

---

## 🚀 Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```
