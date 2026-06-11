# Architecture — Portfolio Cloud Pipeline

## System Diagram

```
┌──────────────────────────────────────────────────────┐
│                   BROWSER                             │
│  index.html  ──  script.js                           │
│                     │                                │
│           fetch(AZURE_FUNCTION_URL)                  │
└─────────────────────┬────────────────────────────────┘
                      │ HTTPS GET/POST
┌─────────────────────▼────────────────────────────────┐
│             AZURE FUNCTIONS (Serverless)              │
│                                                      │
│  GetVisitorCount  (HTTP GET)                         │
│  ┌─────────────────────────────────────────────┐     │
│  │ 1. UPDATE VisitorCount SET Views = Views+1  │     │
│  │ 2. SELECT Views FROM VisitorCount           │     │
│  │ 3. Return { views: N }                      │     │
│  └─────────────────────────────────────────────┘     │
│                                                      │
│  SubmitContactForm  (HTTP POST)                      │
│  ┌─────────────────────────────────────────────┐     │
│  │ 1. Deserialize JSON body                    │     │
│  │ 2. Validate name / email / message          │     │
│  │ 3. INSERT into ContactMessages              │     │
│  │ 4. Return { success: true }                 │     │
│  └─────────────────────────────────────────────┘     │
└─────────────────────┬────────────────────────────────┘
                      │ ADO.NET / SqlConnection
┌─────────────────────▼────────────────────────────────┐
│                  AZURE SQL DATABASE                   │
│                                                      │
│  VisitorCount     ContactMessages                    │
│  ─────────────    ─────────────────────              │
│  PageName (PK)    Id (PK, IDENTITY)                  │
│  Views (INT)      Name, Email, MessageText           │
│                   SubmissionDate (GETDATE())          │
└──────────────────────────────────────────────────────┘
```

## Request Flow — Visitor Count

```
1. Browser loads index.html
2. script.js fires fetch() to Azure Function URL
3. Azure Function opens SqlConnection (from env var)
4. SQL: UPDATE VisitorCount SET Views = Views + 1
5. SQL: SELECT Views (returns new total)
6. Function returns { views: N } as JSON
7. script.js animates counter from 0 → N
```

## Why This Architecture?

**Serverless Functions** — No server to manage or scale. Azure Functions scale to zero when idle (zero cost) and spin up instantly on request. Correct tool for a stateless HTTP handler.

**Azure SQL** — Relational database with ACID guarantees. The `Views + 1` update is atomic — no race conditions on concurrent visitors.

**Environment Variables** — `SqlConnectionString` is injected at runtime via Azure App Settings, never committed to source control. Industry-standard secrets management.

**ADO.NET** — Low-level, explicit data access. No ORM overhead. Good choice for a small number of well-defined SQL operations where query control matters.

## What I Would Add Next

- **AI-powered visitor analytics** — pipe each visit event to Claude API to generate weekly summary reports ("peak visit times, referrer patterns, suggested content improvements")
- **n8n webhook** — fire a webhook on each contact form submission to trigger an n8n workflow: enrich lead data, notify via Slack, log to a CRM
- **Azure Application Insights** — real-time telemetry and error tracking
- **Rate limiting** — throttle the visitor count endpoint to prevent abuse
