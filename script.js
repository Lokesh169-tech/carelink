/* script.js — CareLink Hospital (Frontend Only Version)
   Handles universal login, registration, dashboards, appointments, and payments (demo mode)
*/

const go = (url) => (window.location.href = url);

// -------------------------
// LOGIN (Frontend Only)
// -------------------------
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const email = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value.trim();
      const role = document.getElementById("loginRole").value.trim();
      const msg = document.getElementById("loginMsg");

      if (!email || !password || !role) {
        msg.textContent = "⚠️ Please fill all fields!";
        msg.style.color = "red";
        return;
      }

      // Store user info in sessionStorage
      const user = { name: email.split("@")[0], email, role };
      sessionStorage.setItem("carelink_user", JSON.stringify(user));

      msg.textContent = "✅ Login successful!";
      msg.style.color = "green";

      setTimeout(() => {
        if (role === "admin") go("admin-dashboard.html");
        else if (role === "doctor") go("doctor-dashboard.html");
        else go("patient-dashboard.html");
      }, 800);
    });
  }

  // -------------------------
  // REGISTER (Frontend Only)
  // -------------------------
  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = document.getElementById("regName").value.trim();
      const email = document.getElementById("regEmail").value.trim();
      const password = document.getElementById("regPassword").value.trim();
      const role = document.getElementById("regRole").value;
      const msg = document.getElementById("registerMsg");

      if (!name || !email || !password || !role) {
        msg.textContent = "⚠️ Please fill all fields!";
        msg.style.color = "red";
        return;
      }

      const users = JSON.parse(localStorage.getItem("carelink_users") || "[]");
      users.push({ name, email, password, role });
      localStorage.setItem("carelink_users", JSON.stringify(users));

      msg.textContent = "✅ Registered successfully!";
      msg.style.color = "green";
      setTimeout(() => go("index.html"), 1000);
    });
  }

  // -------------------------
  // DASHBOARD INITIALIZATION
  // -------------------------
  if (document.body.classList.contains("dashboard-page")) {
    dashboardInit();
  }
});

// -------------------------
// DASHBOARD INIT (Frontend)
// -------------------------
function dashboardInit() {
  const userData = JSON.parse(sessionStorage.getItem("carelink_user") || "{}");
  if (!userData || !userData.role) {
    alert("Please login first!");
    go("index.html");
    return;
  }

  const { name, role, email } = userData;
  document.querySelectorAll(".userName").forEach((el) => (el.textContent = name));

  document.querySelectorAll(".logout-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      sessionStorage.clear();
      go("index.html");
    });
  });

  if (role === "admin") loadAdminDashboard();
  else if (role === "doctor") loadDoctorDashboard(name);
  else if (role === "patient") loadPatientDashboard(userData);
}

// -------------------------
// ADMIN DASHBOARD (Demo Data)
// -------------------------
function loadAdminDashboard() {
  const appointments = [
    { patient_name: "John Doe", doctor_name: "Dr. Smith", appointment_date: "2025-11-06", appointment_time: "10:00 AM", reason: "Checkup" },
    { patient_name: "Jane Roe", doctor_name: "Dr. Miller", appointment_date: "2025-11-07", appointment_time: "11:30 AM", reason: "Follow-up" }
  ];

  const payments = [
    { patient_name: "John Doe", doctor_name: "Dr. Smith", amount: 500, date: "2025-11-05" },
    { patient_name: "Jane Roe", doctor_name: "Dr. Miller", amount: 700, date: "2025-11-06" }
  ];

  document.getElementById("adminAppointments").innerHTML = appointments.map(a => `
    <div class="appt-card">
      <h4>👤 Patient: ${a.patient_name}</h4>
      <p>👨‍⚕️ Doctor: ${a.doctor_name}</p>
      <p>📅 ${a.appointment_date} ⏰ ${a.appointment_time}</p>
      <p>📝 ${a.reason}</p>
    </div>`).join("");

  document.getElementById("adminPayments").innerHTML = payments.map(p => `
    <div class="payment-card">
      <p>👤 Patient: ${p.patient_name}</p>
      <p>👨‍⚕️ Doctor: ${p.doctor_name}</p>
      <p>💰 Amount: ₹${p.amount}</p>
      <p>📅 ${p.date}</p>
    </div>`).join("");
}

// -------------------------
// DOCTOR DASHBOARD (Demo Data)
// -------------------------
function loadDoctorDashboard(doctorName) {
  const appointments = [
    { patient_name: "John Doe", appointment_date: "2025-11-06", appointment_time: "10:00 AM", reason: "Checkup" },
    { patient_name: "Mark Lee", appointment_date: "2025-11-07", appointment_time: "2:00 PM", reason: "Flu" }
  ];

  document.getElementById("doctorAppointments").innerHTML = appointments.map(a => `
    <div class="appt-card">
      <h4>👤 ${a.patient_name}</h4>
      <p>📅 ${a.appointment_date} ⏰ ${a.appointment_time}</p>
      <p>📝 ${a.reason}</p>
    </div>`).join("");
}

// -------------------------
// PATIENT DASHBOARD (Demo Data)
// -------------------------
function loadPatientDashboard(user) {
  const appointments = [
    { doctor_name: "Dr. Smith", appointment_date: "2025-11-06", appointment_time: "10:00 AM", reason: "Checkup" },
    { doctor_name: "Dr. Miller", appointment_date: "2025-11-07", appointment_time: "2:00 PM", reason: "Consultation" }
  ];

  document.getElementById("patientAppointments").innerHTML = appointments.map(a => `
    <div class="appt-card">
      <h4>👨‍⚕️ ${a.doctor_name}</h4>
      <p>📅 ${a.appointment_date} ⏰ ${a.appointment_time}</p>
      <p>📝 ${a.reason}</p>
      <button onclick="makePayment('${user.name}', '${a.doctor_name}', 500)">💳 Pay ₹500</button>
    </div>`).join("");
}

// -------------------------
// PAYMENT FUNCTION (Frontend Only)
// -------------------------
function makePayment(patientName, doctorName, amount) {
  alert(`✅ Payment successful!\nPatient: ${patientName}\nDoctor: ${doctorName}\nAmount: ₹${amount}`);
}

// -------------------------
// BOOK APPOINTMENT (Frontend Only)
// -------------------------
function bookAppointment() {
  const doctor_id = document.getElementById("doctorId")?.value.trim();
  const appointment_date = document.getElementById("appointmentDate")?.value;
  const appointment_time = document.getElementById("appointmentTime")?.value;
  const reason = document.getElementById("appointmentReason")?.value.trim();

  if (!doctor_id || !appointment_date || !appointment_time || !reason) {
    alert("⚠️ Please fill all fields!");
    return;
  }

  alert("✅ Appointment booked successfully! (demo mode)");
}
