(() => {
  "use strict";
  let token = sessionStorage.getItem("adminToken");
  let map = null;
  let markers = [];
  const el = id => document.getElementById(id);

  document.addEventListener("DOMContentLoaded", () => {
    const loginBtn = el("loginBtn");
    const logoutBtn = el("logout");
    const refreshBtn = el("refresh");
    const search = el("search");
    const statusFilter = el("statusFilter");

    if (loginBtn) loginBtn.addEventListener("click", doLogin);
    if (logoutBtn) logoutBtn.addEventListener("click", () => {
      sessionStorage.removeItem("adminToken");
      location.reload();
    });
    if (refreshBtn) refreshBtn.addEventListener("click", load);
    if (search) search.addEventListener("input", load);
    if (statusFilter) statusFilter.addEventListener("change", load);

    if (token) showApp();
  });

  async function doLogin() {
    const msg = el("loginMsg");
    const btn = el("loginBtn");
    if (msg) msg.textContent = "Signing in...";
    if (btn) btn.disabled = true;
    try {
      const r = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: el("u").value.trim(), password: el("p").value })
      });
      const d = await r.json();
      if (!r.ok || !d.token) throw new Error(d.error || "Login failed");
      sessionStorage.setItem("adminToken", d.token);
      token = d.token;
      if (msg) msg.textContent = "Login successful";
      showApp();
    } catch (e) {
      if (msg) msg.textContent = "Login error: " + (e.message || e);
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function showApp() {
    el("login").hidden = true;
    el("app").hidden = false;
    setTimeout(initMap, 100);
    load();
  }

  function initMap() {
    if (map || typeof window.L === "undefined") return;
    map = L.map("map").setView([19.047, 72.928], 15);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
  }

  async function load() {
    if (!token) return;
    try {
      const r = await fetch("/api/admin/complaints", { headers: { Authorization: "Bearer " + token } });
      if (r.status === 401) {
        sessionStorage.removeItem("adminToken");
        location.reload();
        return;
      }
      if (!r.ok) throw new Error("Could not load complaints");
      const rows = await r.json();
      el("total").textContent = rows.length;
      el("pending").textContent = rows.filter(x => x.status === "Pending").length;
      el("progress").textContent = rows.filter(x => x.status === "In Progress").length;
      el("resolved").textContent = rows.filter(x => x.status === "Resolved").length;
      const q = el("search").value.toLowerCase();
      const sf = el("statusFilter").value;
      const filtered = rows.filter(x => (sf === "All" || x.status === sf) && (`${x.id} ${x.category} ${x.description || ""}`).toLowerCase().includes(q));
      el("countLabel").textContent = filtered.length + " shown";
      el("list").innerHTML = filtered.map(x => {
        const cls = x.status === "Pending" ? "pending" : x.status === "Resolved" ? "resolved" : "inprogress";
        const lat = Number(x.latitude), lon = Number(x.longitude);
        const hasGps = validGps(x.latitude, x.longitude);
        return `<article class="item"><div class="itemtop"><div><h3>${esc(x.id)} · ${esc(x.category)}</h3><div class="meta">${new Date(x.created_at).toLocaleString()}<br>${hasGps ? `📍 ${lat.toFixed(5)}, ${lon.toFixed(5)}` : "📍 GPS not captured"}<br>${esc(x.description) || "No description"}<br>Expected: ${esc(x.expected_days)}</div></div><span class="status ${cls}">${esc(x.status)}</span></div>${x.photo_path ? `<img class="thumb" src="${esc(x.photo_path)}">` : ""}${x.audio_path ? `<audio class="audio" controls src="${esc(x.audio_path)}"></audio>` : ""}<div class="actions"><select class="statusSelect" data-id="${esc(x.id)}"><option ${x.status === "Pending" ? "selected" : ""}>Pending</option><option ${x.status === "In Progress" ? "selected" : ""}>In Progress</option><option ${x.status === "Resolved" ? "selected" : ""}>Resolved</option></select>${hasGps ? `<a target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}">Open location ↗</a>` : ""}</div></article>`;
      }).join("") || "<p class='meta'>No complaints found.</p>";
      document.querySelectorAll(".statusSelect").forEach(s => s.addEventListener("change", () => updateStatus(s.dataset.id, s.value)));
      drawMarkers(rows);
    } catch (e) {
      el("list").innerHTML = `<p class="meta">${esc(e.message || e)}</p>`;
    }
  }

  function drawMarkers(rows) {
    initMap();
    if (!map || typeof window.L === "undefined") return;
    markers.forEach(m => m.remove());
    markers = [];
    rows.forEach(x => {
      const lat = Number(x.latitude), lon = Number(x.longitude);
      if (!validGps(x.latitude, x.longitude)) return;
      const m = L.marker([lat, lon]).addTo(map).bindPopup(`<b>${esc(x.id)}</b><br>${esc(x.category)}<br>Status: ${esc(x.status)}`);
      markers.push(m);
    });
    setTimeout(() => map.invalidateSize(), 50);
    if (markers.length) {
      const group = L.featureGroup(markers);
      map.fitBounds(group.getBounds().pad(0.25), {maxZoom: 17});
    } else {
      map.setView([19.047, 72.928], 15);
    }
  }

  async function updateStatus(id, status) {
    await fetch("/api/admin/complaints/" + encodeURIComponent(id), {
      method: "PATCH",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    load();
  }

  function validGps(lat, lon) {
    if (lat === null || lon === null || lat === undefined || lon === undefined || lat === "" || lon === "") return false;
    const a = Number(lat), b = Number(lon);
    return Number.isFinite(a) && Number.isFinite(b) && a >= -90 && a <= 90 && b >= -180 && b <= 180 && !(a === 0 && b === 0);
  }

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[m]));
  }
})();
