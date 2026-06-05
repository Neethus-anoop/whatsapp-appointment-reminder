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
I built a WhatsApp Appointment Reminder System using Node.js, Express.js, Supabase, Twilio WhatsApp API, HTML, CSS, and JavaScript. The application allows users to create appointments by entering customer details and appointment time through a web form. The data is stored in Supabase and displayed in a live dashboard. When a new appointment is created, a WhatsApp confirmation message is automatically sent through Twilio. The dashboard retrieves appointment data directly from the database in real time. I also implemented the bonus reminder functionality structure for sending reminders before appointments. The application is deployed on Vercel and connected to Supabase and Twilio services
