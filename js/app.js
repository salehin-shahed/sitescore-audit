/* SiteScore — audit engine. Pure vanilla JS, no network calls. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var ANSWERS = ["yes", "partly", "no", "na"];
  var LABELS = { yes: "Yes", partly: "Partly", no: "No", na: "N/A" };
  var STORE_KEY = "sitescore-audits-v1";

  var state = {
    profile: { name: "", website: "", industry: INDUSTRIES[0], goal: "bookings",
               visitors: 1000, avgSale: 150, conversion: 1.5 },
    answers: {}
  };
  CHECKS.forEach(function (c) { state.answers[c.id] = "no"; });

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }
  function money(n) {
    return "$" + Math.round(n).toLocaleString("en-US");
  }
  function num(v, fallback) {
    var n = parseFloat(v);
    return isFinite(n) && n >= 0 ? n : fallback;
  }

  /* ---------- scoring ---------- */
  function earned(check, answer) {
    if (answer === "yes") return check.weight;
    if (answer === "partly") return check.weight / 2;
    return 0;
  }
  function scoreAll() {
    var cats = {};
    CATEGORIES.forEach(function (c) { cats[c.id] = { earned: 0, possible: 0, pct: 0 }; });
    var totalEarned = 0, totalPossible = 0, answered = 0;
    CHECKS.forEach(function (check) {
      var a = state.answers[check.id] || "no";
      if (a !== "na") {
        cats[check.cat].earned += earned(check, a);
        cats[check.cat].possible += check.weight;
        totalEarned += earned(check, a);
        totalPossible += check.weight;
        answered += 1;
      }
    });
    CATEGORIES.forEach(function (c) {
      var s = cats[c.id];
      s.pct = s.possible ? Math.round((s.earned / s.possible) * 100) : 100;
    });
    var overall = totalPossible ? Math.round((totalEarned / totalPossible) * 100) : 100;
    return { cats: cats, overall: overall, earned: totalEarned,
             possible: totalPossible, answered: answered };
  }
  function gradeFor(score) {
    if (score >= 90) return { grade: "A · Excellent", colour: "#34d399",
      verdict: "A strong, trustworthy website. Fine-tune conversion and keep content fresh." };
    if (score >= 75) return { grade: "B · Good", colour: "#38bdf8",
      verdict: "A solid website with a few leaks. Fixing the top gaps should lift enquiries noticeably." };
    if (score >= 60) return { grade: "C · Fair", colour: "#fbbf24",
      verdict: "Visitors arrive, but too many leave without enquiring. The priority fixes below matter." };
    if (score >= 40) return { grade: "D · Weak", colour: "#fb923c",
      verdict: "The website is costing real enquiries every week. A focused rebuild would pay for itself." };
    return { grade: "F · Critical", colour: "#f87171",
      verdict: "Customers likely struggle to find, trust or contact this business online. Start with the fixes below." };
  }
  function priorityFixes(limit) {
    return CHECKS
      .filter(function (c) { return state.answers[c.id] !== "yes" && state.answers[c.id] !== "na"; })
      .map(function (c) {
        var lost = c.weight - earned(c, state.answers[c.id]);
        var cat = CATEGORIES.filter(function (x) { return x.id === c.cat; })[0];
        return { check: c, lost: lost, catName: cat.name };
      })
      .sort(function (a, b) { return b.lost - a.lost || b.check.weight - a.check.weight; })
      .slice(0, limit);
  }

  /* Conservative planning estimate: closing the score gap can lift conversion,
     capped so the numbers stay believable for a small business. */
  function opportunity(score) {
    var p = state.profile;
    var visitors = num(p.visitors, 0);
    var currentRate = Math.min(num(p.conversion, 0), 100) / 100;
    var gap = Math.max(0, 90 - score) / 100;              // room to improve
    /* Relative lift, deliberately conservative: +15% to +75% on the current
       rate, never more than +2.5 percentage points. */
    var relative = score >= 90 ? 0.10 : Math.min(0.15 + gap * 0.9, 0.75);
    var targetRate = currentRate > 0
      ? Math.min(currentRate * (1 + relative), currentRate + 0.025, 0.25)
      : Math.min(0.005 + gap * 0.01, 0.02);
    var nowLeads = visitors * currentRate;
    var targetLeads = visitors * targetRate;
    var extraLeads = Math.max(0, targetLeads - nowLeads);
    var extraMonthly = extraLeads * num(p.avgSale, 0);
    return { visitors: visitors, currentRate: currentRate * 100, targetRate: targetRate * 100,
             nowLeads: nowLeads, targetLeads: targetLeads, extraLeads: extraLeads,
             extraMonthly: extraMonthly, extraYearly: extraMonthly * 12 };
  }

  function recommend(score) {
    var p = state.profile;
    if (p.industry === "E-commerce / Retail" || p.goal === "sales") {
      return { pkg: PACKAGES.ecommerce,
        why: "The goal is online sales, so the store itself — product pages, checkout and follow-up — is where the money is won or lost." };
    }
    if (score >= 75) {
      return { pkg: PACKAGES.care,
        why: "The foundations are already good. Steady monthly improvements, fresh content and review requests will compound faster than a rebuild." };
    }
    if (score >= 55) {
      return { pkg: PACKAGES.business,
        why: "The business has a real presence but leaks enquiries. A complete website with a proper booking/quote flow fixes the leaks in one project." };
    }
    return { pkg: PACKAGES.business,
      why: "Too many foundations are missing for small patches to work. A complete, mobile-first website with local SEO and a clear enquiry path is the fastest route to more customers." };
  }
  function goalLabel() {
    var g = GOALS.filter(function (x) { return x.id === state.profile.goal; })[0];
    return g ? g.label.toLowerCase() : "more enquiries";
  }

  /* ---------- rendering ---------- */
  function buildControls() {
    $("f-industry").innerHTML = INDUSTRIES.map(function (i) {
      return '<option value="' + esc(i) + '">' + esc(i) + "</option>";
    }).join("");
    $("f-goal").innerHTML = GOALS.map(function (g) {
      return '<option value="' + g.id + '">' + esc(g.label) + "</option>";
    }).join("");
    $("samples").innerHTML = '<span class="lbl">Try a sample:</span>' + SAMPLES.map(function (s, i) {
      return '<button type="button" class="btn ghost small" data-sample="' + i + '">' + esc(s.label) + "</button>";
    }).join("");

    var html = "";
    CATEGORIES.forEach(function (cat) {
      html += '<div class="cat"><div class="cat-head"><div><h3>' + cat.icon + " " + esc(cat.name) +
        "</h3><p>" + esc(cat.blurb) + '</p></div><span class="cat-score" id="cat-score-' + cat.id + '"></span></div>';
      CHECKS.filter(function (c) { return c.cat === cat.id; }).forEach(function (check) {
        html += '<div class="check"><div><h4>' + esc(check.title) +
          ' <span class="pts">' + check.weight + ' pts</span></h4><p>' + esc(check.help) + "</p></div>" +
          '<div class="seg" role="group" aria-label="' + esc(check.title) + '">' +
          ANSWERS.map(function (a) {
            return '<button type="button" data-check="' + check.id + '" data-answer="' + a + '">' + LABELS[a] + "</button>";
          }).join("") + "</div></div>";
      });
      html += "</div>";
    });
    $("checks").innerHTML = html;
  }

  function syncProfileInputs() {
    var p = state.profile;
    $("f-name").value = p.name; $("f-website").value = p.website;
    $("f-industry").value = p.industry; $("f-goal").value = p.goal;
    $("f-visitors").value = p.visitors; $("f-avgsale").value = p.avgSale;
    $("f-conversion").value = p.conversion;
  }
  function readProfile() {
    state.profile = {
      name: $("f-name").value.trim(),
      website: $("f-website").value.trim(),
      industry: $("f-industry").value,
      goal: $("f-goal").value,
      visitors: num($("f-visitors").value, 0),
      avgSale: num($("f-avgsale").value, 0),
      conversion: Math.min(num($("f-conversion").value, 0), 100)
    };
  }

  function drawChart(cats) {
    var canvas = $("cat-chart"), ctx = canvas.getContext("2d");
    var W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    var padL = 8, padR = 8, top = 26, bottom = 34;
    var chartH = H - top - bottom;
    var slot = (W - padL - padR) / CATEGORIES.length;
    var barW = Math.min(58, slot * 0.58);
    ctx.strokeStyle = "rgba(159,176,208,.25)"; ctx.lineWidth = 1;
    [0, 50, 100].forEach(function (v) {
      var y = top + chartH - (v / 100) * chartH;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.fillStyle = "#9fb0d0"; ctx.font = "11px system-ui"; ctx.textAlign = "left";
      ctx.fillText(String(v), padL, y - 4);
    });
    CATEGORIES.forEach(function (cat, i) {
      var pct = cats[cat.id].pct;
      var x = padL + slot * i + (slot - barW) / 2;
      var h = Math.max(3, (pct / 100) * chartH);
      var y = top + chartH - h;
      ctx.fillStyle = "rgba(159,176,208,.16)";
      ctx.fillRect(x, top, barW, chartH);
      ctx.fillStyle = cat.colour;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, barW, h, 6); else ctx.rect(x, y, barW, h);
      ctx.fill();
      ctx.fillStyle = "#e8eefb"; ctx.font = "bold 14px system-ui"; ctx.textAlign = "center";
      ctx.fillText(pct + "%", x + barW / 2, y - 7);
      ctx.fillStyle = "#9fb0d0"; ctx.font = "11.5px system-ui";
      ctx.fillText(cat.name.split(" ")[0], x + barW / 2, H - 14);
    });
  }

  function render() {
    var result = scoreAll();
    var g = gradeFor(result.overall);
    $("score-num").textContent = result.overall;
    $("score-grade").textContent = g.grade;
    $("score-grade").style.color = g.colour;
    $("score-verdict").textContent = g.verdict;
    $("score-answered").textContent = result.earned + " of " + result.possible +
      " applicable points · " + result.answered + " of " + CHECKS.length + " checks counted";
    var ring = $("ring-fg");
    ring.style.stroke = g.colour;
    ring.style.strokeDashoffset = String(326.7 * (1 - result.overall / 100));

    document.querySelectorAll("[data-check]").forEach(function (btn) {
      var on = state.answers[btn.getAttribute("data-check")] === btn.getAttribute("data-answer");
      btn.className = on ? "on-" + btn.getAttribute("data-answer") : "";
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });

    $("cat-bars").innerHTML = CATEGORIES.map(function (cat) {
      var s = result.cats[cat.id];
      $("cat-score-" + cat.id).textContent = s.earned + " / " + s.possible;
      return '<div class="bar-row"><span>' + cat.icon + " " + esc(cat.name.split(" &")[0]) + "</span>" +
        '<div class="bar-track"><div class="bar-fill" style="width:' + s.pct + "%;background:" + cat.colour + '"></div></div>' +
        "<b>" + s.pct + "%</b></div>";
    }).join("");
    drawChart(result.cats);

    var fixes = priorityFixes(6);
    $("fixes").innerHTML = fixes.length ? fixes.map(function (f) {
      var impact = f.lost >= 4 ? '<span class="tag impact">High impact</span>'
        : f.lost >= 2 ? '<span class="tag impact med">Medium impact</span>'
        : '<span class="tag">Small win</span>';
      return "<li><h4>" + esc(f.check.title) + "</h4><p>" + esc(f.check.fix) + "</p>" +
        '<div class="tags">' + impact + '<span class="tag">' + esc(f.catName) + "</span>" +
        '<span class="tag">Effort: ' + esc(f.check.effort) + "</span>" +
        '<span class="tag">+' + f.lost + " pts</span></div></li>";
    }).join("") : '<p class="all-good">Every applicable check is in place. Keep content fresh and reviews flowing.</p>';

    var opp = opportunity(result.overall);
    $("opportunity").innerHTML =
      '<div class="stats">' +
      '<div class="stat"><strong>' + opp.nowLeads.toFixed(1) + '</strong><span>enquiries / month now (' +
        opp.currentRate.toFixed(1) + "% of " + opp.visitors.toLocaleString("en-US") + " visitors)</span></div>" +
      '<div class="stat"><strong>' + opp.targetLeads.toFixed(1) + '</strong><span>possible at ' +
        opp.targetRate.toFixed(1) + "% conversion after fixes</span></div>" +
      '<div class="stat"><strong>+' + opp.extraLeads.toFixed(1) + '</strong><span>extra enquiries / month</span></div>' +
      '<div class="stat"><strong>' + money(opp.extraMonthly) + '</strong><span>extra revenue / month · ' +
        money(opp.extraYearly) + " / year</span></div></div>" +
      '<p class="hint">Planning estimate only: it assumes the priority fixes lift conversion from ' +
        opp.currentRate.toFixed(1) + "% to " + opp.targetRate.toFixed(1) +
        "% at the average sale value entered. Real results depend on traffic quality and follow-up speed.</p>";

    var rec = recommend(result.overall);
    var priceLine = rec.pkg.price > 0
      ? money(rec.pkg.price) + " one-time · then " + money(rec.pkg.monthly) + "/month care"
      : money(rec.pkg.monthly) + "/month";
    $("package").innerHTML = '<p class="pkg-name">' + esc(rec.pkg.name) + "</p>" +
      '<p class="pkg-price">' + priceLine + "</p><p>" + esc(rec.pkg.includes) + "</p>" +
      '<p class="pkg-why"><strong>Why this fits:</strong> ' + esc(rec.why) + "</p>";

    $("proposal").value = buildProposal(result, fixes, opp, rec);
  }

  function buildProposal(result, fixes, opp, rec) {
    var p = state.profile;
    var name = p.name || "your business";
    var site = p.website ? " (" + p.website + ")" : "";
    var lines = [];
    lines.push("Hi " + name + " team,");
    lines.push("");
    lines.push("I reviewed your website" + site + " with our 25-point SiteScore audit " +
      "(SEO, speed & mobile, trust, conversion and content). It scored " + result.overall +
      "/100 — " + gradeFor(result.overall).grade.split(" · ")[1].toLowerCase() + ".");
    lines.push("");
    if (fixes.length) {
      lines.push("The biggest opportunities I found:");
      fixes.slice(0, 3).forEach(function (f, i) {
        lines.push((i + 1) + ". " + f.check.title + " — " + f.check.fix);
      });
      lines.push("");
    }
    if (opp.extraLeads > 0.05) {
      lines.push("With roughly " + opp.visitors.toLocaleString("en-US") + " visitors a month, lifting " +
        "conversion from " + opp.currentRate.toFixed(1) + "% to " + opp.targetRate.toFixed(1) +
        "% could mean about " + opp.extraLeads.toFixed(1) + " extra enquiries a month — around " +
        money(opp.extraMonthly) + " in additional revenue at your average sale value. " +
        "That is a planning estimate, not a guarantee, but it shows what the current gaps may be costing.");
      lines.push("");
    }
    lines.push("My recommendation: our " + rec.pkg.name + " — " + rec.pkg.includes);
    lines.push("Investment: " + (rec.pkg.price > 0
      ? money(rec.pkg.price) + " one-time, then " + money(rec.pkg.monthly) + "/month for care and growth."
      : money(rec.pkg.monthly) + "/month, no large upfront cost."));
    lines.push("");
    lines.push("The goal is simple: " + goalLabel() + " from the traffic you already have. " +
      "Would you like a short call this week so I can walk you through the full audit?");
    lines.push("");
    lines.push("Best regards,");
    lines.push("Salehin Shahed");
    lines.push("Founder & CEO, FlowCraft Agency");
    lines.push("flowcraftagency.webflow.io");
    return lines.join("\n");
  }

  /* ---------- saved audits ---------- */
  function loadSaved() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }
  function renderSaved() {
    var list = loadSaved();
    if (!list.length) {
      $("saved-list").innerHTML = '<p class="empty">No saved audits yet. Run an audit and press “Save this audit”.</p>';
      return;
    }
    $("saved-list").innerHTML = list.map(function (item, i) {
      return '<div class="saved"><div><b>' + esc(item.profile.name || "Untitled business") + "</b>" +
        "<small>" + esc(item.profile.industry) + " · " + esc(item.date) + "</small></div>" +
        '<span class="score-pill">' + item.score + '/100</span>' +
        '<span class="row"><button type="button" class="btn ghost small" data-load="' + i + '">Load</button>' +
        '<button type="button" class="btn ghost small danger" data-delete="' + i + '">Delete</button></span></div>';
    }).join("");
  }
  function applyAudit(profile, answers) {
    state.profile = {
      name: profile.name || "", website: profile.website || "",
      industry: INDUSTRIES.indexOf(profile.industry) >= 0 ? profile.industry : INDUSTRIES[0],
      goal: GOALS.some(function (g) { return g.id === profile.goal; }) ? profile.goal : "bookings",
      visitors: num(profile.visitors, 0), avgSale: num(profile.avgSale, 0),
      conversion: Math.min(num(profile.conversion, 0), 100)
    };
    CHECKS.forEach(function (c) {
      state.answers[c.id] = ANSWERS.indexOf(answers[c.id]) >= 0 ? answers[c.id] : "no";
    });
    syncProfileInputs();
    render();
  }

  /* ---------- events ---------- */
  function bind() {
    ["f-name", "f-website", "f-industry", "f-goal", "f-visitors", "f-avgsale", "f-conversion"]
      .forEach(function (id) {
        $(id).addEventListener("input", function () { readProfile(); render(); });
        $(id).addEventListener("change", function () { readProfile(); render(); });
      });
    $("checks").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-check]");
      if (!btn) return;
      state.answers[btn.getAttribute("data-check")] = btn.getAttribute("data-answer");
      render();
    });
    $("samples").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-sample]");
      if (!btn) return;
      var s = SAMPLES[Number(btn.getAttribute("data-sample"))];
      applyAudit(s.profile, s.answers);
    });
    $("btn-all-yes").addEventListener("click", function () {
      CHECKS.forEach(function (c) { state.answers[c.id] = "yes"; }); render();
    });
    $("btn-all-no").addEventListener("click", function () {
      CHECKS.forEach(function (c) { state.answers[c.id] = "no"; }); render();
    });
    $("btn-reset").addEventListener("click", function () {
      applyAudit({ name: "", website: "", industry: INDUSTRIES[0], goal: "bookings",
                   visitors: 1000, avgSale: 150, conversion: 1.5 }, {});
    });
    $("btn-save").addEventListener("click", function () {
      readProfile();
      var list = loadSaved();
      list.unshift({
        date: new Date().toLocaleDateString("en-GB"),
        score: scoreAll().overall,
        profile: JSON.parse(JSON.stringify(state.profile)),
        answers: JSON.parse(JSON.stringify(state.answers))
      });
      try { localStorage.setItem(STORE_KEY, JSON.stringify(list.slice(0, 30))); } catch (e) { /* storage full/blocked */ }
      renderSaved();
    });
    $("saved-list").addEventListener("click", function (e) {
      var load = e.target.closest("[data-load]");
      var del = e.target.closest("[data-delete]");
      var list = loadSaved();
      if (load) {
        var item = list[Number(load.getAttribute("data-load"))];
        if (item) applyAudit(item.profile, item.answers);
      } else if (del) {
        list.splice(Number(del.getAttribute("data-delete")), 1);
        try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (err) { /* ignore */ }
        renderSaved();
      }
    });
    $("btn-print").addEventListener("click", function () { window.print(); });
    $("btn-copy").addEventListener("click", function () {
      var text = $("proposal").value;
      function done() {
        $("copy-note").textContent = "Copied ✓";
        setTimeout(function () { $("copy-note").textContent = ""; }, 2500);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {
          $("proposal").select(); document.execCommand("copy"); done();
        });
      } else {
        $("proposal").select(); document.execCommand("copy"); done();
      }
    });
  }

  buildControls();
  bind();
  applyAudit(SAMPLES[0].profile, SAMPLES[0].answers);
  renderSaved();
})();
