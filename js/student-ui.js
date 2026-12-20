var SU = (function () {
  var IC = {
    back: '<polyline points="15 18 9 12 15 6"/>',
    arrow: '<polyline points="9 18 15 12 9 6"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    check: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    award: '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>',
    chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>'
  };

  function icon(n, cls) {
    return '<svg class="' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || "") + "</svg>";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function rating(p) {
    if (p >= 90) return "Excellent";
    if (p >= 80) return "Very Good";
    if (p >= 65) return "Good";
    if (p >= 50) return "Fair";
    return "Needs Improvement";
  }
  function ratingColor(p) {
    if (p >= 90) return "#16a34a";
    if (p >= 80) return "#0d9488";
    if (p >= 65) return "#2563eb";
    if (p >= 50) return "#d97706";
    return "#dc2626";
  }
  function initials(n) {
    return String(n || "").split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0].toUpperCase(); }).join("");
  }
  function loadAvatar(el, p) {
    if (!el) return;
    el.textContent = initials(p.full_name);
    if (!p.avatar_path) return;
    db.storage.from("avatars").createSignedUrl(p.avatar_path, 3600).then(function (s) {
      if (s.error || !s.data) return;
      var img = new Image();
      img.alt = "";
      img.onload = function () { el.textContent = ""; el.appendChild(img); };
      img.src = s.data.signedUrl;
    });
  }
  // Circular student identity: photo in a progress ring, name, school, status and performance.
  function mountIdentity(box, p, pct, perfText, color) {
    var days = p.expires_at ? (new Date(p.expires_at) - Date.now()) / 86400000 : null;
    var soon = days !== null && days < 7;
    box.innerHTML =
      '<div class="ident" style="--rc:' + color + ';--pct:' + pct + '">' +
      '<div class="ringav"><div class="avatar" data-av></div><span class="dot' + (soon ? " warn" : "") + '"></span></div>' +
      '<div class="itxt"><div class="nm">' + esc(p.full_name) + '</div>' +
      '<div class="sc">' + esc(p.school) + ' - Grade ' + esc(p.grade) + (p.stream ? " (" + esc(p.stream) + ")" : "") + '</div>' +
      '<div class="badges"><span class="badge ' + (soon ? "warn" : "ok") + '">' + (soon ? "Access ends soon" : "Active") + '</span>' +
      '<span class="badge perf">' + esc(perfText) + '</span></div></div></div>';
    loadAvatar(box.querySelector("[data-av]"), p);
  }

  return { icon: icon, esc: esc, rating: rating, ratingColor: ratingColor, initials: initials, loadAvatar: loadAvatar, mountIdentity: mountIdentity };
})();
