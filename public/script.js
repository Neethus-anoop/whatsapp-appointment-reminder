const form = document.getElementById('appointmentForm');
const statusText = document.getElementById('status');
const appointmentsTable = document.getElementById('appointmentsTable');
const logsDiv = document.getElementById('logs');
const refreshBtn = document.getElementById('refreshBtn');

function formatIST(dateValue) {
  if (!dateValue) return '';
  return new Date(dateValue).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata'
  });
}

function addLog(text) {
  const time = new Date().toLocaleTimeString('en-IN');
  logsDiv.innerHTML = `<div>[${time}] ${text}</div>` + logsDiv.innerHTML;
}

async function loadAppointments() {
  appointmentsTable.innerHTML = '<tr><td colspan="4">Loading...</td></tr>';
  try {
    const response = await fetch('/api/appointments');
    const appointments = await response.json();

    if (!response.ok) {
      throw new Error(appointments.error || 'Failed to load appointments');
    }

    if (!appointments.length) {
      appointmentsTable.innerHTML = '<tr><td colspan="4">No appointments yet.</td></tr>';
      return;
    }

    appointmentsTable.innerHTML = appointments.map(item => `
      <tr>
        <td>${item.customer_name}</td>
        <td>${item.phone_number}</td>
        <td>${formatIST(item.appointment_time)}</td>
        <td>${item.message_status || 'saved'}</td>
      </tr>
    `).join('');
  } catch (error) {
    appointmentsTable.innerHTML = `<tr><td colspan="4">${error.message}</td></tr>`;
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const customerName = document.getElementById('customerName').value.trim();
  const phoneNumber = document.getElementById('phoneNumber').value.trim();
  const appointmentTime = document.getElementById('appointmentTime').value;

  statusText.textContent = 'Saving...';

  try {
    const response = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerName, phoneNumber, appointmentTime })
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || 'Something went wrong');
    }

    statusText.textContent = 'Appointment saved and message simulated successfully.';
    addLog(`Message status: ${result.sendResult.status}. To: ${phoneNumber}`);
    form.reset();
    await loadAppointments();
  } catch (error) {
    statusText.textContent = error.message;
    addLog(`Error: ${error.message}`);
  }
});

refreshBtn.addEventListener('click', loadAppointments);
loadAppointments();
