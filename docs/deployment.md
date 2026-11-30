# Deploying CarePoint for free

Three free services, all signed in with GitHub, no credit card:

| Part | Service | Folder | Notes |
|---|---|---|---|
| Database | TiDB Cloud Starter (MySQL-compatible) | `backend/database` | Free: 5 GiB storage and 50M request units a month. Over the limit, new connections are refused until the next month. |
| Backend API | Render, free web service | `backend/` | Sleeps after 15 minutes without visitors. The first request after that takes about a minute. |
| Frontend | Vercel, Hobby plan | `View/` | Always on. Redeploys on every push. |

Do the steps in this order: each one needs an address from the one before.

```
Browser ──> Vercel (View/) ──> Render (backend/) ──> TiDB Cloud (database)
```

## Before you start

- Push the branch you want to deploy to GitHub (for example `Rayan`). All three services deploy from GitHub.
- Generate a new login secret for production. In any terminal:

  ```
  node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
  ```

  Copy the output somewhere private; it is your `JWT_SECRET`. **Never use the one in `.env.example`**: it is public on GitHub, and anyone could use it to forge an admin login. The server refuses to start in production with it.

## 1. Database: TiDB Cloud

1. Sign up at **tidbcloud.com** and create a cluster on the **Starter** (free) plan. Any region close to you; pick the same region in Render later if offered.
2. Open the cluster, click **Connect**, choose **General** connection, and click **Generate Password**. Copy these four values:
   - host (looks like `gateway01.<region>.prod.aws.tidbcloud.com`)
   - port (`4000`)
   - user (looks like `xxxxxxxx.root`)
   - password
3. Load the tables and demo data from your laptop. In PowerShell, in the `backend` folder, set the values for this window only (they override `backend\.env` and disappear when you close it):

   ```powershell
   $env:DB_HOST="gateway01.<region>.prod.aws.tidbcloud.com"
   $env:DB_PORT="4000"
   $env:DB_USER="xxxxxxxx.root"
   $env:DB_PASSWORD="the generated password"
   $env:DB_NAME="clinic_portal"
   $env:DB_SSL="true"
   npm run db:reset
   ```

   You should see `13 tables in clinic_portal`. If it prints an error instead, keep the message: it says which statement TiDB did not accept.

## 2. Backend: Render

1. Sign up at **render.com** with GitHub. Click **New → Web Service** and pick the repository.
2. Settings:

   | Setting | Value |
   |---|---|
   | Branch | the branch you pushed |
   | Root Directory | `backend` |
   | Runtime | Node |
   | Build Command | `npm install` |
   | Start Command | `npm start` |
   | Instance Type | **Free** |
   | Health Check Path (Advanced) | `/api/health` |

3. Under **Environment Variables**, add:

   | Key | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `DB_HOST` | TiDB host |
   | `DB_PORT` | `4000` |
   | `DB_USER` | TiDB user |
   | `DB_PASSWORD` | TiDB password |
   | `DB_NAME` | `clinic_portal` |
   | `DB_SSL` | `true` |
   | `JWT_SECRET` | the secret you generated |
   | `CLIENT_URL` | `http://localhost:5173` for now (you replace it in step 4) |

   Do not set `PORT`: Render sets it.
4. Click **Create Web Service** and wait for the log to show `Connected to MySQL`. Copy the service address, for example `https://carepoint-api.onrender.com`.
5. Check it: open `https://<your-service>.onrender.com/api/doctors` in a browser. You should see Dr. Khan and Dr. Lee.

## 3. Frontend: Vercel

1. Sign up at **vercel.com** with GitHub. Click **Add New → Project** and import the repository.
2. Settings:

   | Setting | Value |
   |---|---|
   | Root Directory | `View` |
   | Framework Preset | Vite (detected automatically) |
   | Environment Variable | `VITE_API_URL` = `https://<your-service>.onrender.com/api` |

   Note the `/api` at the end.
3. Click **Deploy**. Copy the site address, for example `https://carepoint.vercel.app`.

`View/vercel.json` makes every address load the app, so refreshing a page such as `/appointments` works. (`View/public/_redirects` does the same if you use Netlify instead.)

## 4. Connect the two

Back in Render, change `CLIENT_URL` to the Vercel address (for example `https://carepoint.vercel.app`) and save. Render restarts the API. Until you do this, the browser blocks the site's requests to the API.

To allow several addresses, separate them with commas: `https://carepoint.vercel.app,http://localhost:5173`.

## 5. Check the live site

1. Open the Vercel address. If the API was asleep, the first sign-in can take up to a minute.
2. Sign in with a demo account (password `Clinic@123`, list in `docs/demo-accounts.md`).
3. Book an appointment, refresh the page, and check it is still there.

**Before presenting:** open the site a minute or two early so the API is awake.

## Changing things later

- **Code:** push to the deployed branch. Render and Vercel redeploy by themselves.
- **`VITE_API_URL`:** it is built into the site, so after changing it in Vercel, redeploy (Deployments → ... → Redeploy).
- **Reset the live data:** run step 1.3 again. **It deletes everything** on the live database, including real sign-ups.

## Troubleshooting

| What you see | Cause | Fix |
|---|---|---|
| Render log: `Refusing to start in production` | A required setting is missing, or `JWT_SECRET` is the public example | Read the list it prints and fix those variables |
| Render log: `MySQL connection failed` | Wrong TiDB host, user or password, or `DB_SSL` not `true` | Copy the values again from TiDB **Connect** |
| Site loads but sign-in fails; browser console shows a CORS error | `CLIENT_URL` does not match the Vercel address | Set it to the exact address shown in the browser bar |
| Sign-in spins for about a minute, then works | The free API was asleep | Normal on the free plan |
| Requests fail with "network error" and the site uses `localhost` | `VITE_API_URL` was not set when Vercel built the site | Set it and redeploy |
| TiDB refuses connections near the end of the month | Free monthly quota used up | Wait for the new month, or reset with fewer test runs |
