# web-to-discord-status

> **Logic layer sample from Realm Explorer.**
> Use this as a template if you have a running website that you want to connect as a status to your Discord channel.

## Use as a Template

This repository is designed to be **Developer Friendly** and supports any database stack:
*   **Supabase Users:** Use the `status-board` template to query your tables directly.
*   **Non-Supabase Users:** Use the `status-external` template to connect any website via a REST API (Node.js, PHP, Python, etc.).

If you want to broadcast live metrics from your platform directly into a Discord status board, you can fork this and be live in minutes.

> 💡
> The code files in this repo are commented to help you **learn** exactly how the integration works cuz why not

### How to get started:
1.  **Clone/Fork** this repo to your own GitHub.
2.  **Pick your Engine:** 
    *   Use `status-board` if your website data is already in Supabase.
    *   Use `status-external` if your website is on another platform (you'll just need a REST API).
3.  **Deploy:** Connect your repo to a [Supabase Project](https://supabase.com) and push to GitHub — it will **auto-deploy**


## Current Functions

| Function Name | Description | Runtime |
| :--- | :--- | :--- |
| `status-board` | Updates Discord using **Supabase** database metrics. | Deno |
| `status-external` | Updates Discord using an **External REST API**. | Deno |

## 💡 How it Works

This repository uses **Supabase Edge Functions** (built on Deno) to bridge the gap between your website and Discord.

1.  **Trigger:** You set up a [Supabase Cron Job](https://supabase.com/docs/guides/functions/schedule-functions) to run this function every hour (or any interval).
2.  **Fetch:** The function runs and pulls live data from your database (using the Supabase client) or from an external API (using `fetch`).
3.  **Format:** The data is transformed into a **Discord Embed Object**.
4.  **Broadcast:** The function sends a secure POST request to the Discord API, updating your status board.

## Setup & Development

### Prerequisites
- [Supabase CLI](https://supabase.com/docs/guides/cli) installed.
- Docker running (for local development).

### Local Development
1. **Clone the repository:**
   ```bash
   git clone https://github.com/Realm-Explorer/web-to-discord-status.git
   ```
2. **Initialize Supabase locally:**
   ```bash
   supabase init
   ```
3. **Run a function locally:**
   ```bash
   supabase functions serve <function-name> --no-verify-jwt
   ```

## Deployment

Deployments are automated via **GitHub Actions**. Every push to the `main` branch will trigger a deployment to the Supabase production project.

### Manual Deployment
```bash
supabase functions deploy <function-name> --project-ref <your-project-id>
```

---

## Security & Secrets

> **Important**: You must provide your own secrets

Secrets are managed via the Supabase Dashboard and GitHub Secrets. **Never commit `.env` files to this repository.**

### How to set up your secrets:
1.  **In Supabase:** Go to your Project Settings -> API -> Edge Functions and add your secrets there (e.g., `DISCORD_BOT_TOKEN`).
2.  **In GitHub:** Go to your Repository Settings -> Secrets and variables -> Actions and add your `SUPABASE_PROJECT_ID` and `SUPABASE_ACCESS_TOKEN` for the auto-deployment to work.

### Required secrets for this template:
- `SUPABASE_SERVICE_ROLE_KEY` (Auto-managed by Supabase)
- `DISCORD_BOT_TOKEN` (Your own Discord Bot Token)
- `DISCORD_CHANNEL_ID` (The ID of your Discord channel)
