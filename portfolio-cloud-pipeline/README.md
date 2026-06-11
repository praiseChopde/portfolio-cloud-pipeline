# Portfolio Cloud Pipeline

> A serverless web application that replaces static portfolio pages with a live cloud analytics backend — tracking real visitor data through Azure Functions and Azure SQL, with zero infrastructure to manage.

**Live site:** [your-username.github.io/portfolio-cloud-pipeline](https://your-username.github.io/portfolio-cloud-pipeline) *(update after deploy)*

---

## The Problem

Static portfolio pages have no data. You can't tell if anyone has visited, which projects got attention, or whether your contact form worked. A backend solves this, but running a server for a portfolio is expensive and over-engineered.

## The Solution

Azure Functions handles the backend serverlessly — no server, no cost when idle. Azure SQL stores visitor counts and contact messages with full ACID guarantees. The frontend gets live data on every page load.

---

## Features

- **Live visitor counter** — every page load triggers an Azure Function that increments and returns the view count from Azure SQL
- **Contact form persistence** — form submissions insert directly to a `ContactMessages` table via parameterized SQL (SQL injection safe)
- **Zero-server architecture** — Azure Functions scale to zero when idle; you pay only for actual requests
- **Secrets management** — database connection string stored in Azure App Settings, never in source code

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript (Vanilla) |
| Backend | C# Azure Functions (Isolated Worker) |
| Database | Azure SQL (ADO.NET data access) |
| Hosting | Azure Static Web Apps / GitHub Pages |
| DevOps | Git, GitHub, Azure App Settings |

---

## Project Structure

```
portfolio-cloud-pipeline/
├── index.html            ← Portfolio frontend
├── script.js             ← Fetches live data from Azure Function
├── PortfolioApi.cs       ← Azure Functions: GetVisitorCount + SubmitContactForm
├── azure-sql-setup.sql   ← Database schema (run in Azure SQL Editor)
├── ARCHITECTURE.md       ← System design + data flow diagrams
└── README.md
```

---

## Quick Start

### 1. Set up Azure SQL

1. Create a free-tier Azure SQL database at [portal.azure.com](https://portal.azure.com)
2. Open **Query Editor** and run [`azure-sql-setup.sql`](./azure-sql-setup.sql)
3. Copy your connection string from **Settings → Connection strings**

### 2. Deploy Azure Functions

```bash
# Install Azure Functions Core Tools
npm install -g azure-functions-core-tools@4

# Deploy to Azure
func azure functionapp publish YOUR_FUNCTION_APP_NAME
```

In **Azure Portal → Function App → Configuration → Application Settings**, add:

```
SqlConnectionString = your_azure_sql_connection_string
```

### 3. Update the frontend

In `script.js`, replace:

```js
const AZURE_FUNCTION_URL = 'https://your-app.azurewebsites.net/api/GetVisitorCount';
```

### 4. Deploy frontend

Push to GitHub and enable **GitHub Pages** under repo Settings → Pages, or deploy to **Azure Static Web Apps**.

---

## API Endpoints

### `GET /api/GetVisitorCount`
Increments the view count and returns the new total.

**Response:**
```json
{ "views": 42 }
```

### `POST /api/SubmitContactForm`
Saves a contact message to Azure SQL.

**Request body:**
```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "message": "Hi Praise, I'd love to connect."
}
```

**Response:**
```json
{ "success": true, "message": "Message saved successfully!" }
```

---

## What I'd Add Next

- **n8n webhook integration** — fire a webhook on each contact submission to trigger automated follow-up workflows
- **AI visitor analytics** — route visit events through Claude API to generate weekly summary reports
- **Azure Application Insights** — real-time telemetry and error monitoring
- **Rate limiting** — throttle the visitor count endpoint

---

## Author

**Praise Chopde** — Computer Science, University of New Brunswick  
[GitHub](https://github.com/yourusername) · [LinkedIn](https://linkedin.com/in/yourprofile)
