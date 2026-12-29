/* CAOS Intelligence Engine - animated product-storytelling section (vanilla JS, no dependencies).
   Mount point: <section id="cie"> ... <div data-cie-mount></div>. Stage copy lives in STAGES;
   scene markup lives in SCENES. Every figure shown is an illustrative UI label, never product data. */
(function () {
  "use strict";
  var root = document.getElementById("cie");
  if (!root) return;

  /* ---------- configuration (content) ---------- */
  var DURATION = 7000;
  var STAGES = [
    { id: "connect", label: "Connect",
      headline: "Bring business and technology into one view.",
      desc: "Connect business functions, critical assets, data, applications, cloud environments and third-party dependencies.",
      outcome: "Understand what your organisation depends on.",
      pairs: [["What could affect our business?", "Asset and dependency mapping"]] },
    { id: "understand", label: "Understand",
      headline: "Discover what exists and where exposure lives.",
      desc: "Transform existing documents, CRQ responses and security information into structured intelligence.",
      outcome: "Replace fragmented information with a connected view of your environment.",
      pairs: [["What information is exposed?", "Data discovery and classification"], ["Which vendors create dependencies?", "Third-party inventory and relationship mapping"]] },
    { id: "quantify", label: "Quantify",
      headline: "Translate cyber exposure into business impact.",
      desc: "Connect risks to affected assets, data, processes and financial consequences using documented assumptions and risk scenarios.",
      outcome: "Understand the potential business and financial implications of cyber risk.",
      pairs: [["What could an incident cost?", "Cyber risk quantification and scenario analysis"]] },
    { id: "prioritise", label: "Prioritise",
      headline: "Focus on what matters most.",
      desc: "Identify material exposure, critical dependencies and remediation priorities.",
      outcome: "Know what needs attention first and why.",
      pairs: [["What should we fix first?", "Risk prioritisation and attack-path context"]] },
    { id: "act", label: "Act",
      headline: "Turn intelligence into accountable action.",
      desc: "Connect remediation recommendations, owners, target dates and security investment decisions.",
      outcome: "Move from identifying risks to managing meaningful action.",
      pairs: [["Who is accountable for the fix?", "Remediation recommendations, owners and target dates"]] },
    { id: "assure", label: "Assure",
      headline: "Maintain visibility as the organisation evolves.",
      desc: "Track risk changes, evidence, control status, remediation progress and management decisions.",
      outcome: "Give leadership an ongoing view of cyber risk and security progress.",
      pairs: [["Are our actions reducing exposure?", "Remediation tracking, evidence and control status"]] }
  ];

  /* ---------- scene markup ---------- */
  var ICON_CHECK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5"/></svg>';
  var ICON_HALF = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><path d="M8 2.5v11" fill="currentColor"/></svg>';
  var ICON_OPEN = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/></svg>';
  var ICON_ARROW = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg>';

  function d(n) { return ' style="--d:' + n + 's"'; }

  var SCENES = {
    connect: function () {
      var N = [ // x, y, label, colour, delay
        [23, 24, "Business functions", "#2f6fd6", 0.3], [50, 9, "Critical assets", "#0e9bb8", 0.5],
        [77, 24, "Applications", "#0e9bb8", 0.7], [23, 78, "Data stores", "#7c5cd6", 0.9],
        [77, 78, "Cloud infrastructure", "#2f6fd6", 1.1], [50, 92, "Third parties", "#d68a2f", 1.3]
      ];
      var core = [50, 50];
      var svg = "", i, html = "";
      for (i = 0; i < N.length; i++) {
        svg += '<line x1="' + core[0] + '" y1="' + core[1] + '" x2="' + N[i][0] + '" y2="' + N[i][1] + '"' + d(N[i][4] + 0.2) + ' class="' + (i === 2 || i === 3 ? "hi" : "") + '"/>';
      }
      svg += '<line x1="77" y1="24" x2="77" y2="78"' + d(1.9) + '/><line x1="23" y1="78" x2="50" y2="92"' + d(2.0) + '/><line x1="23" y1="24" x2="23" y2="78"' + d(2.1) + '/>';
      for (i = 0; i < N.length; i++) {
        html += '<span class="g-node cie-pop' + (i === 2 || i === 3 ? " hl" : "") + '" style="left:' + N[i][0] + '%;top:' + N[i][1] + '%;--c:' + N[i][2 + 1] + ';--d:' + N[i][4] + 's"><i></i>' + N[i][2] + '</span>';
      }
      html += '<span class="g-node core cie-pop" style="left:50%;top:50%;--d:0s"><i></i>CAOS&trade; intelligence layer</span>';
      return '<svg class="g-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + svg + '</svg><div class="g-box">' + html + '</div>';
    },
    understand: function () {
      var src = ["Documents", "CRQ workbook", "Asset inventory", "Data inventory", "Third-party inventory"], s = "", i;
      for (i = 0; i < src.length; i++) s += '<div class="cie-card src cie-slide"' + d(0.15 + i * 0.18) + '><i></i>' + src[i] + '</div>';
      return '<div class="s2"><div class="col"><p class="cie-cap">Example sources</p>' + s + '</div>' +
        '<div class="flow" aria-hidden="true"><span' + d(0) + '></span><span' + d(0.35) + '></span><span' + d(0.7) + '></span></div>' +
        '<div class="col out"><p class="cie-cap">Structured intelligence</p>' +
        '<div class="cie-card cie-pop"' + d(1.1) + '><b>Assets</b><div class="rec"><span>Customer portal</span><em>Application</em></div><div class="rec"><span>Payments service</span><em>Application</em></div></div>' +
        '<div class="cie-card cie-pop"' + d(1.6) + '><b>Data</b><div class="rec"><span>Customer records</span><em>Data store</em></div></div>' +
        '<div class="cie-card cie-pop"' + d(2.1) + '><b>Third parties</b><div class="rec"><span>Cloud hosting provider</span><em>Provider</em></div></div>' +
        '</div></div>';
    },
    quantify: function () {
      return '<div class="s3"><div class="cie-card scn cie-pop"' + d(0.2) + '><p class="cie-cap">Example risk scenario</p><b>Customer data exposed through a third-party outage or breach</b></div>' +
        '<div class="aff"><div class="cie-card cie-pop"' + d(0.8) + '><b>Application</b><span class="cie-sm">Customer portal</span></div>' +
        '<div class="cie-card cie-pop"' + d(1.0) + '><b>Data</b><span class="cie-sm">Customer records</span></div>' +
        '<div class="cie-card cie-pop"' + d(1.2) + '><b>Business service</b><span class="cie-sm">Onboarding</span></div></div>' +
        '<div class="cie-card fin cie-pop"' + d(1.7) + '><p class="cie-cap">Financial impact assessment &middot; sample values</p>' +
        '<div class="row"><span>Low case</span><div class="bar"><i style="--w:30%;--d:2s"></i></div><b>$0.4M</b></div>' +
        '<div class="row"><span>Expected</span><div class="bar"><i style="--w:55%;--d:2.2s"></i></div><b>$1.1M</b></div>' +
        '<div class="row"><span>High case</span><div class="bar"><i style="--w:85%;--d:2.4s"></i></div><b>$1.8M</b></div>' +
        '<p class="note">Example figures only. In practice each range is shown with its documented assumptions.</p></div></div>';
    },
    prioritise: function () {
      var R = [["Third-party access to customer data", "High impact"], ["Unpatched internet-facing service", "High impact"], ["Excess privileged accounts", "Medium impact"], ["Incomplete backup testing", "Medium impact"]], s = "", i;
      for (i = 0; i < R.length; i++) s += '<li class="' + (i === 0 ? "top" : "cie-pop") + '"' + d(0.2 + i * 0.2) + '><span class="r">' + (i + 1) + '</span>' + R[i][0] + '<span class="c">' + R[i][1] + '</span></li>';
      var F = [["Business impact", "92%", "High"], ["Asset criticality", "85%", "High"], ["Data sensitivity", "78%", "High"], ["Exposure path", "60%", "Medium"], ["Control gap", "55%", "Medium"]], f = "";
      for (i = 0; i < F.length; i++) f += '<div class="f"><span>' + F[i][0] + '</span><div class="bar"><i style="--w:' + F[i][1] + ';--d:' + (1.3 + i * 0.18) + 's"></i></div><b>' + F[i][2] + '</b></div>';
      return '<div class="s4"><div><p class="cie-cap">Ranked exposure &middot; example</p><ol>' + s + '</ol></div>' +
        '<div class="cie-card why cie-pop"' + d(1.1) + '><p class="cie-cap">Why the top risk ranks first</p>' + f + '</div>' +
        '<div class="act">' + ICON_ARROW + 'Recommended action: restrict and review third-party access</div></div>';
    },
    act: function () {
      var rows = [["Third-party data access", "Tighten access and review contract controls", "Head of Security", "30 days", "prog"],
        ["Exposed service", "Patch and retest", "Engineering lead", "14 days", "todo"],
        ["Privileged accounts", "Remove unused access", "IT operations", "45 days", "todo"]], s = "", i, ch;
      function chip(k) { return k === "done" ? '<span class="chip done">' + ICON_CHECK + 'Complete</span>' : k === "prog" ? '<span class="chip prog">' + ICON_HALF + 'In progress</span>' : '<span class="chip todo">' + ICON_OPEN + 'Not started</span>'; }
      for (i = 0; i < rows.length; i++) {
        ch = i === 0 ? '<span class="sw"><span class="from">' + chip("prog") + '</span><span class="to">' + chip("done") + '</span></span>' : chip(rows[i][4]);
        s += '<div class="cie-card tr cie-slide"' + d(0.3 + i * 0.35) + '><b>' + rows[i][0] + '</b><span class="a">' + rows[i][1] + '</span><span class="o">' + rows[i][2] + '</span><span class="d">' + rows[i][3] + '</span><span class="st">' + ch + '</span></div>';
      }
      return '<div class="s5"><div class="hd" aria-hidden="true"><span>Risk</span><span>Recommended action</span><span>Owner</span><span>Target</span><span>Status</span></div>' + s +
        '<div class="link cie-pop"' + d(1.6) + '>Linked to security investment decisions</div></div>';
    },
    assure: function () {
      return '<div class="s6">' +
        '<div class="cie-card cie-pop"' + d(0.2) + '><p class="cie-cap">Risk trend &middot; example</p><svg class="sp" viewBox="0 0 200 58" preserveAspectRatio="none" aria-hidden="true"><polyline pathLength="1" points="0,12 28,16 56,14 84,26 112,30 140,38 170,42 200,48"/></svg></div>' +
        '<div class="cie-card cie-pop"' + d(0.5) + '><p class="cie-cap">Evidence status</p><div class="seg"><i style="--w:55%;--d:.9s;background:#00b624"></i><i style="--w:30%;--d:1.1s;background:#2f6fd6"></i><i style="--w:15%;--d:1.3s;background:#d68a2f"></i></div>' +
        '<div class="lg"><span style="--c:#00b624">Collected</span><span style="--c:#2f6fd6">In review</span><span style="--c:#d68a2f">Outstanding</span></div></div>' +
        '<div class="cie-card cie-pop"' + d(0.8) + '><p class="cie-cap">Remediation progress</p>' +
        '<div class="pr"><span>Access controls</span><div class="bar"><i style="--w:80%;--d:1.2s"></i></div></div>' +
        '<div class="pr"><span>Third-party review</span><div class="bar"><i style="--w:55%;--d:1.4s"></i></div></div>' +
        '<div class="pr"><span>Backup testing</span><div class="bar"><i style="--w:30%;--d:1.6s"></i></div></div></div>' +
        '<div class="cie-card cie-pop"' + d(1.1) + '><p class="cie-cap">Management decisions</p>' +
        '<div class="dec"><b>Fund</b>Identity controls</div><div class="dec"><b>Accept</b>Legacy system, reviewed</div><div class="dec"><b>Defer</b>Vendor change</div></div>' +
        '<div class="fin wide"><i></i>Unified executive view: risk, evidence and decisions in one place</div></div>';
    }
  };

  /* ---------- build ---------- */
  var mount = root.querySelector("[data-cie-mount]");
  var tablist = root.querySelector(".cie-tabs");
  var tabs = [].slice.call(tablist.querySelectorAll(".cie-tab"));
  var ind = tablist.querySelector(".cie-ind");
  var frame = root.querySelector(".cie-frame");
  var copy = root.querySelector(".cie-copy");
  var els = {
    no: copy.querySelector("[data-no]"), h: copy.querySelector("[data-h]"), p: copy.querySelector("[data-p]"),
    out: copy.querySelector("[data-out]"), pairs: copy.querySelector("[data-pairs]"),
    count: copy.querySelector("[data-count]"), btn: copy.querySelector("[data-toggle]"), btnTxt: copy.querySelector("[data-toggle] span")
  };
  var scenes = {};
  STAGES.forEach(function (s) {
    var sc = document.createElement("div");
    sc.className = "cie-scene"; sc.setAttribute("data-stage", s.id);
    sc.innerHTML = SCENES[s.id]();
    frame.appendChild(sc); scenes[s.id] = sc;
  });
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var active = 0, timer = null, userPaused = false, hover = false, inView = true, started = false;

  function moveIndicator() {
    var t = tabs[active];
    if (!ind || !t || !ind.offsetParent && getComputedStyle(ind).display === "none") return;
    ind.style.width = t.offsetWidth + "px";
    ind.style.transform = "translateX(" + t.offsetLeft + "px)";
  }

  function show(i, fromUser) {
    active = (i + STAGES.length) % STAGES.length;
    var s = STAGES[active];
    tabs.forEach(function (t, k) {
      var on = k === active;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
    STAGES.forEach(function (st, k) { scenes[st.id].classList.remove("is-active"); });
    /* force restart of CSS animations when the scene is re-shown */
    void frame.offsetWidth;
    scenes[s.id].classList.add("is-active");
    els.no.textContent = "Stage " + (active + 1) + " of " + STAGES.length + " · " + s.label;
    els.h.textContent = s.headline; els.p.textContent = s.desc; els.out.textContent = s.outcome;
    els.pairs.innerHTML = s.pairs.map(function (p) {
      return '<div class="cie-pair"><div><span>Business question</span><p>' + p[0] + '</p></div><div><span>Technical capability</span><p>' + p[1] + '</p></div></div>';
    }).join("");
    els.count.textContent = (active + 1) + " / " + STAGES.length;
    mount.setAttribute("aria-labelledby", tabs[active].id);
    copy.classList.remove("cie-copy-in"); void copy.offsetWidth; copy.classList.add("cie-copy-in");
    moveIndicator();
    if (fromUser) { userPaused = true; }
    sync();
  }

  function shouldPlay() { return !(reduce && reduce.matches) && !userPaused && !hover && inView && !document.hidden; }

  function sync() {
    clearTimeout(timer); timer = null;
    var play = shouldPlay();
    root.classList.remove("is-playing");
    if (els.btn) {
      els.btn.setAttribute("aria-pressed", userPaused ? "true" : "false");
      els.btnTxt.textContent = (reduce && reduce.matches) ? "Autoplay off (reduced motion)" : userPaused ? "Play tour" : "Pause tour";
      els.btn.querySelector("svg").innerHTML = userPaused ? '<path d="M4 3l9 5-9 5z" fill="currentColor"/>' : '<path d="M4 3h3v10H4zM9 3h3v10H9z" fill="currentColor"/>';
    }
    if (!play) return;
    void root.offsetWidth; root.classList.add("is-playing");
    timer = setTimeout(function () { show(active + 1, false); }, DURATION);
  }

  tabs.forEach(function (t, k) {
    t.addEventListener("click", function () { show(k, true); });
    t.addEventListener("keydown", function (e) {
      var n = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") n = active + 1;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = active - 1;
      else if (e.key === "Home") n = 0; else if (e.key === "End") n = STAGES.length - 1;
      if (n === null) return;
      e.preventDefault(); show(n, true); tabs[active].focus();
    });
  });
  if (els.btn) els.btn.addEventListener("click", function () { userPaused = !userPaused; sync(); });

  var grid = root.querySelector(".cie-grid");
  grid.addEventListener("mouseenter", function () { hover = true; sync(); });
  grid.addEventListener("mouseleave", function () { hover = false; sync(); });
  grid.addEventListener("focusin", function () { hover = true; sync(); });
  grid.addEventListener("focusout", function () { hover = false; sync(); });
  document.addEventListener("visibilitychange", sync);
  if (reduce && reduce.addEventListener) reduce.addEventListener("change", sync);

  var io = null;
  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver(function (en) { inView = en[0].isIntersecting; sync(); }, { threshold: 0.25 });
    io.observe(root);
  }
  var rz = null;
  window.addEventListener("resize", rz = function () { moveIndicator(); });
  window.addEventListener("pagehide", function () {
    clearTimeout(timer); if (io) io.disconnect(); window.removeEventListener("resize", rz);
  });

  show(0, false);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveIndicator);
  root.classList.add("is-ready");
})();
