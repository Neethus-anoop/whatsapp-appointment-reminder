require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const twilio = require('twilio');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

async function sendMessage(phoneNumber, customerName, appointmentTime, type = 'confirmation') {
  const formattedTime = new Date(appointmentTime).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata'
  });

  const message =
    type === 'reminder'
      ? `Reminder: Hello ${customerName}, your appointment is within 1 hour at ${formattedTime}.`
      : `Hello ${customerName}, your appointment is confirmed for ${formattedTime}.`;

  if (process.env.REAL_MESSAGE_ENABLED === 'true') {
    const result = await twilioClient.messages.create({
      from: process.env.TWILIO_FROM_WHATSAPP,
      to: `whatsapp:${phoneNumber}`,
      body: message
    });

    console.log('WhatsApp sent:', result.sid);

    return {
      status: type === 'reminder' ? 'reminder_sent' : 'sent',
      sid: result.sid,
      message
    };
  }

  console.log('Simulated WhatsApp/SMS message');
  console.log('To:', phoneNumber);
  console.log('Message:', message);

  return {
    status: type === 'reminder' ? 'reminder_simulated' : 'simulated',
    message
  };
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'Server running' });
});

app.post('/api/appointments', async (req, res) => {
  try {
    const { customerName, phoneNumber, appointmentTime } = req.body;

    if (!customerName || !phoneNumber || !appointmentTime) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    const appointmentDate = new Date(appointmentTime);

    if (Number.isNaN(appointmentDate.getTime())) {
      return res.status(400).json({ error: 'Invalid appointment time.' });
    }

    const sendResult = await sendMessage(
      phoneNumber,
      customerName,
      appointmentDate.toISOString(),
      'confirmation'
    );

    const { data, error } = await supabase
      .from('appointments')
      .insert({
        customer_name: customerName,
        phone_number: phoneNumber,
        appointment_time: appointmentDate.toISOString(),
        message_status: sendResult.status,
        reminder_sent: false
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({ appointment: data, sendResult });
  } catch (error) {
    console.error('Create appointment error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/appointments', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .order('appointment_time', { ascending: true });

    if (error) throw error;

    res.json(data || []);
  } catch (error) {
    console.error('Fetch appointments error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

async function checkUpcomingReminders() {
  try {
    const now = new Date();
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);

    const { data: appointments, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('reminder_sent', false)
      .gte('appointment_time', now.toISOString())
      .lte('appointment_time', oneHourLater.toISOString());

    if (error) throw error;

    for (const appointment of appointments || []) {
      await sendMessage(
        appointment.phone_number,
        appointment.customer_name,
        appointment.appointment_time,
        'reminder'
      );

      await supabase
        .from('appointments')
        .update({
          reminder_sent: true,
          message_status: 'reminder_sent'
        })
        .eq('id', appointment.id);

      console.log('Reminder sent for:', appointment.customer_name);
    }
  } catch (error) {
    console.error('Reminder error:', error.message);
  }
}

setInterval(checkUpcomingReminders, 60 * 1000);

app.get('/api/check-reminders', async (req, res) => {
  await checkUpcomingReminders();
  res.json({ checked: true });
});

app.listen(PORT, () => {
  console.log(`App running at http://localhost:${PORT}`);
});