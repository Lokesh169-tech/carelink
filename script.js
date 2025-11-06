/* script.js — CareLink Hospital
   Handles universal login, registration, dashboards, appointments, and payments
*/

const go = (url) => (window.location.href = url);

// -------------------------
// LOGIN
// -------------------------
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const email = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value.trim();
      const msg = document.getElementById("loginMsg");

      if (!email || !password) {
        msg.textContent = "⚠️ Please fill all fields!";
        msg.style.color = "red";
        return;
      }

      try {
        const res = await fetch("http://localhost:5000/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        const data = await res.json();

        if (data.success) {
          sessionStorage.setItem("carelink_user", JSON.stringify(data.user));
          msg.textContent = "✅ Login successful!";
          msg.style.color = "green";

          setTimeout(() => {
            if (data.user.role === "admin") go("admin-dashboard.html");
            else if (data.user.role === "doctor") go("doctor-dashboard.html");
            else go("patient-dashboard.html");
          }, 800);
        } else {
          msg.textContent = "❌ Invalid credentials.";
          msg.style.color = "red";
        }
      } catch (err) {
        console.error(err);
        msg.textContent = "⚠️ Server error!";
        msg.style.color = "red";
      }
    });
  }

  // -------------------------
  // REGISTER
  // -------------------------
  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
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

      try {
        const res = await fetch("http://localhost:5000/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, role }),
        });

        const data = await res.json();

        if (data.success) {
          msg.textContent = "✅ Registered successfully!";
          msg.style.color = "green";
          setTimeout(() => go("index.html"), 1000);
        } else {
          msg.textContent = "❌ " + data.message;
          msg.style.color = "red";
        }
      } catch (err) {
        console.error(err);
        msg.textContent = "⚠️ Server error!";
        msg.style.color = "red";
      }
    });
  }

  // -------------------------
  // DASHBOARD INITIALIZATION
  // -------------------------
  if (document.body.classList.contains("dashboard-page")) {
    dashboardInit();
  }
});

function dashboardInit() {
  const userData = JSON.parse(sessionStorage.getItem("carelink_user") || "{}");
  if (!userData || !userData.role) {
    alert("Please login first!");
    go("index.html");
    return;
  }

  const { name, role } = userData;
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
// ADMIN DASHBOARD
// -------------------------
async function loadAdminDashboard() {
  try {
    const apptRes = await fetch("http://localhost:5000/appointments");
    const paymentsRes = await fetch("http://localhost:5000/payments");
    const appointments = await apptRes.json();
    const payments = await paymentsRes.json();

    document.getElementById("adminAppointments").innerHTML = appointments
      .map(
        (a) => `
      <div class="appt-card">
        <h4>👤 Patient: ${a.patient_name}</h4>
        <p>👨‍⚕️ Doctor: ${a.doctor_name}</p>
        <p>📅 ${a.appointment_date} ⏰ ${a.appointment_time}</p>
        <p>📝 ${a.reason}</p>
      </div>`
      )
      .join("");

    document.getElementById("adminPayments").innerHTML = payments
      .map(
        (p) => `
      <div class="payment-card">
        <p>👤 Patient: ${p.patient_name}</p>
        <p>👨‍⚕️ Doctor: ${p.doctor_name}</p>
        <p>💰 Amount: ₹${p.amount}</p>
        <p>📅 ${p.date}</p>
      </div>`
      )
      .join("");
  } catch (err) {
    console.error("Error loading admin dashboard:", err);
  }
}

// -------------------------
// DOCTOR DASHBOARD
// -------------------------
async function loadDoctorDashboard(doctorName) {
  try {
    const res = await fetch(`http://localhost:5000/doctor-appointments/${doctorName}`);
    const appointments = await res.json();

    document.getElementById("doctorAppointments").innerHTML = appointments
      .map(
        (a) => `
      <div class="appt-card">
        <h4>👤 ${a.patient_name}</h4>
        <p>📅 ${a.appointment_date} ⏰ ${a.appointment_time}</p>
        <p>📝 ${a.reason}</p>
      </div>`
      )
      .join("");
  } catch (err) {
    console.error("Error loading doctor dashboard:", err);
  }
}

// -------------------------
// PATIENT DASHBOARD
// -------------------------
async function loadPatientDashboard(user) {
  try {
    const res = await fetch(`http://localhost:5000/patient-appointments/${user.id}`);
    const appointments = await res.json();

    document.getElementById("patientAppointments").innerHTML = appointments
      .map(
        (a) => `
      <div class="appt-card">
        <h4>👨‍⚕️ ${a.doctor_name}</h4>
        <p>📅 ${a.appointment_date} ⏰ ${a.appointment_time}</p>
        <p>📝 ${a.reason}</p>
        <button onclick="makePayment('${user.name}', '${a.doctor_name}', 500)">💳 Pay ₹500</button>
      </div>`
      )
      .join("");
  } catch (err) {
    console.error("Error loading patient dashboard:", err);
  }
}

// -------------------------
// PAYMENT FUNCTION
// -------------------------
async function makePayment(patientName, doctorName, amount) {
  try {
    const res = await fetch("http://localhost:5000/payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patient_name: patientName,
        doctor_name: doctorName,
        amount,
      }),
    });

    const data = await res.json();
    if (data.success) {
      alert("✅ Payment successful!");
    } else {
      alert("❌ Payment failed: " + data.message);
    }
  } catch (err) {
    alert("⚠️ Server error!");
    console.error(err);
  }
}

// -------------------------
// BOOK APPOINTMENT
// -------------------------
async function bookAppointment() {
  const patient = JSON.parse(sessionStorage.getItem("carelink_user"));
  const doctor_id = document.getElementById("doctorId").value.trim();
  const appointment_date = document.getElementById("appointmentDate").value;
  const appointment_time = document.getElementById("appointmentTime").value;
  const reason = document.getElementById("appointmentReason").value.trim();

  if (!doctor_id || !appointment_date || !appointment_time || !reason) {
    alert("⚠️ Please fill all fields!");
    return;
  }

  const res = await fetch("http://localhost:5000/appointments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      patient_id: patient.id,
      doctor_id,
      appointment_date,
      appointment_time,
      reason,
    }),
  });

  const data = await res.json();
  if (data.success) {
    alert("✅ Appointment booked successfully!");
  } else {
    alert("❌ " + data.message);
  }
}
