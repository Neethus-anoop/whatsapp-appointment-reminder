# WhatsApp Appointment Reminder - Supabase Project

This project is for the AI Automation Developer practical test.

## Features
- Appointment form: customer name, phone number, appointment time
- Saves appointments to Supabase database
- Simulates WhatsApp/SMS sending in server logs
- Live dashboard reads data from Supabase
- Bonus endpoint checks appointments within 1 hour and marks reminder sent

## Run locally
1. Install Node.js.
2. Create Supabase project.
3. Run `supabase_schema.sql` in Supabase SQL Editor.
4. Copy `.env.example` to `.env` and add your Supabase keys.
5. Run:

```bash
npm install
npm start
```

Open:

```text
http://localhost:3000
```

## Deploy on Vercel
1. Push this folder to GitHub.
2. Go to Vercel > Add New Project > Import GitHub repo.
3. Add Environment Variables:
   - SUPABASE_URL
   - SUPABASE_SERVICE_ROLE_KEY
   - REAL_MESSAGE_ENABLED=false
4. Deploy.
5. Open your Vercel live URL.

## Real WhatsApp/SMS
Currently message sending is simulated. Replace the `sendMessage()` function in `server.js` with WhatsApp Cloud API or Twilio API code.
