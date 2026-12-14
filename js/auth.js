function applyDark(on) {
  var s = document.getElementById("darkStyle");
  if (on) {
    if (!s) {
      s = document.createElement("style");
      s.id = "darkStyle";
      s.textContent = "html{filter:invert(1) hue-rotate(180deg);background:#fff}@media print{html{filter:none!important}}";
      document.head.appendChild(s);
    }
  } else if (s) {
    s.remove();
  }
}

function toggleTheme() {
  var on = !document.getElementById("darkStyle");
  applyDark(on);
  try { localStorage.setItem("theme", on ? "dark" : "light"); } catch (e) {}
  return on;
}

(function () {
  try {
    if (location.pathname.indexOf("/student/") !== -1 && localStorage.getItem("theme") === "dark") {
      applyDark(true);
    }
  } catch (e) {}
})();

async function getMyProfile() {
  const { data: { session } } = await db.auth.getSession();
  if (!session) return null;
  const { data, error } = await db.from("profiles").select("*").eq("id", session.user.id).single();
  if (error) return null;
  return data;
}

function whereTo(p, base) {
  if (!p) return base + "login.html";
  if (p.role === "admin") return base + "admin/index.html";
  if (p.status !== "approved") return base + "waiting.html";
  if (p.expires_at && new Date(p.expires_at) < new Date()) return base + "waiting.html";
  return base + "student/dashboard.html";
}

// Call on protected pages. need = "admin" or "student". base = "../" or "".
async function guard(need, base) {
  const p = await getMyProfile();
  if (!p) { location.href = base + "login.html"; return null; }
  if (need === "admin" && p.role !== "admin") { location.href = whereTo(p, base); return null; }
  if (need === "student" && whereTo(p, base) !== base + "student/dashboard.html") {
    location.href = whereTo(p, base); return null;
  }
  return p;
}

async function logout() {
  await db.auth.signOut();
  location.href = location.pathname.includes("/admin/") || location.pathname.includes("/student/") ? "../login.html" : "login.html";
}
