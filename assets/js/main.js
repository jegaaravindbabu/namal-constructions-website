/* NAMAL CONSTRUCTIONS — shared interactions */
(function () {
  "use strict";

  /* Sticky header */
  const header = document.querySelector(".site-header");
  const backTop = document.querySelector(".back-top");
  const onScroll = () => {
    if (window.scrollY > 40) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
    if (backTop) backTop.classList.toggle("show", window.scrollY > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile nav */
  const toggle = document.querySelector(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", () => document.body.classList.toggle("nav-open"));
    document.querySelectorAll(".nav a").forEach((a) =>
      a.addEventListener("click", () => document.body.classList.remove("nav-open"))
    );
  }

  /* Back to top */
  if (backTop) backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* Scroll reveal */
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } }),
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  /* Animated counters */
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.count);
        const dur = 1800, start = performance.now();
        const step = (now) => {
          const p = Math.min((now - start) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased).toLocaleString("en-IN");
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        cio.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach((c) => cio.observe(c));
  }

  /* Package accordions */
  document.querySelectorAll(".pkg-acc-head").forEach((btn) => {
    btn.addEventListener("click", () => {
      const acc = btn.parentElement;
      const body = acc.querySelector(".pkg-acc-body");
      const isOpen = acc.classList.contains("open");
      acc.parentElement.querySelectorAll(".pkg-acc.open").forEach((o) => {
        o.classList.remove("open");
        o.querySelector(".pkg-acc-body").style.maxHeight = null;
      });
      if (!isOpen) {
        acc.classList.add("open");
        body.style.maxHeight = body.scrollHeight + "px";
      }
    });
  });

  /* Project filters */
  const filterBtns = document.querySelectorAll(".filter-btn");
  if (filterBtns.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const f = btn.dataset.filter;
        document.querySelectorAll(".project-card").forEach((card) => {
          const show = f === "all" || card.dataset.cat === f;
          card.classList.toggle("hidden", !show);
        });
      });
    });
  }

  /* Testimonial slider */
  const slides = document.querySelector(".testi-slides");
  if (slides) {
    const count = slides.children.length;
    const dotsWrap = document.querySelector(".testi-dots");
    let idx = 0, timer;
    for (let i = 0; i < count; i++) {
      const d = document.createElement("button");
      d.setAttribute("aria-label", "Testimonial " + (i + 1));
      d.addEventListener("click", () => go(i, true));
      dotsWrap.appendChild(d);
    }
    const dots = dotsWrap.querySelectorAll("button");
    function go(i, manual) {
      idx = (i + count) % count;
      slides.style.transform = "translateX(-" + idx * 100 + "%)";
      dots.forEach((d, j) => d.classList.toggle("active", j === idx));
      if (manual) restart();
    }
    function restart() { clearInterval(timer); timer = setInterval(() => go(idx + 1), 6000); }
    go(0); restart();
  }

  /* ------- Contact form: validation + FormSubmit AJAX ------- */
  const form = document.getElementById("lead-form");
  if (form) {
    const status = document.getElementById("form-status");
    const setErr = (name, on, msg) => {
      const field = form.querySelector('[name="' + name + '"]').closest(".field");
      field.classList.toggle("error", on);
      if (msg) field.querySelector(".err-msg").textContent = msg;
    };
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let ok = true;
      const v = (n) => form.querySelector('[name="' + n + '"]').value.trim();

      if (v("name").length < 2) { setErr("name", true, "Please enter your name."); ok = false; } else setErr("name", false);
      if (!/^[6-9]\d{9}$/.test(v("phone").replace(/[\s-]/g, ""))) { setErr("phone", true, "Enter a valid 10-digit mobile number."); ok = false; } else setErr("phone", false);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) { setErr("email", true, "Enter a valid email address."); ok = false; } else setErr("email", false);
      if (!v("project_type")) { setErr("project_type", true, "Select a project type."); ok = false; } else setErr("project_type", false);

      status.className = "form-status";
      if (!ok) return;

      const btn = form.querySelector('button[type="submit"]');
      const label = btn.textContent;
      btn.disabled = true; btn.textContent = "Sending…";

      try {
        const data = Object.fromEntries(new FormData(form).entries());
        const res = await fetch("https://formsubmit.co/ajax/admin@namalconstructions.com", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            _subject: "New enquiry — Namal Constructions website",
            _template: "table",
            Name: data.name, Phone: data.phone, Email: data.email,
            "Project type": data.project_type, "Budget range": data.budget || "Not specified",
            "Project location": data.location || "Not specified", Message: data.message || "—",
          }),
        });
        if (!res.ok) throw new Error("send failed");
        status.className = "form-status ok";
        status.textContent = "Thank you! Your enquiry has been received. Our team will call you back within one working day.";
        form.reset();
      } catch (err) {
        status.className = "form-status fail";
        status.innerHTML = 'Something went wrong sending your enquiry. Please call us directly at <a href="tel:+916384163636" style="color:inherit;text-decoration:underline">63841 63636</a> or <a href="tel:+919884000646" style="color:inherit;text-decoration:underline">98840 00646</a>.';
      } finally {
        btn.disabled = false; btn.textContent = label;
        status.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }

  /* ------- Enquiry pop-up: opens after 30 s, at most 3 times per visit ------- */
  (function enquiryPopup() {
    if (document.getElementById("lead-form")) return; // contact page already shows the full form
    const DELAY = 30000, MAX_SHOWS = 3;
    let sent = false, shows = 0;
    try {
      sent = sessionStorage.getItem("ncEnquirySent") === "1";
      shows = parseInt(sessionStorage.getItem("ncEnquiryShows") || "0", 10) || 0;
    } catch (e) {}
    if (sent || shows >= MAX_SHOWS) return;

    const wrap = document.createElement("div");
    wrap.className = "enq-pop";
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML =
      '<div class="enq-box" role="dialog" aria-modal="true" aria-labelledby="enq-title">' +
        '<button type="button" class="enq-close" aria-label="Close enquiry form">&times;</button>' +
        '<span class="eyebrow">Free Consultation</span>' +
        '<h3 id="enq-title">Planning to build? <em>Talk to us.</em></h3>' +
        '<p class="enq-lead">Share your details and our team will call you back within one working day.</p>' +
        '<div class="form-status" id="enq-status"></div>' +
        '<form id="enq-form" novalidate>' +
          '<div class="field"><label for="enq-name">Name <span class="req">*</span></label><input id="enq-name" name="name" type="text" autocomplete="name" /><span class="err-msg"></span></div>' +
          '<div class="field"><label for="enq-phone">Mobile number <span class="req">*</span></label><input id="enq-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" /><span class="err-msg"></span></div>' +
          '<div class="field"><label for="enq-type">Project type</label><select id="enq-type" name="project_type"><option value="">Select</option><option>Residential</option><option>Commercial</option><option>Infrastructure</option><option>Interior Design</option><option>Renovation</option></select></div>' +
          '<div class="field"><label for="enq-msg">Message</label><textarea id="enq-msg" name="message" rows="2"></textarea></div>' +
          '<button type="submit" class="btn btn-gold btn-block">Request a Call Back</button>' +
        '</form>' +
        '<p class="enq-alt">Or call <a href="tel:+916384163636">63841 63636</a> / <a href="tel:+919884000646">98840 00646</a></p>' +
      '</div>';
    document.body.appendChild(wrap);

    const pf = wrap.querySelector("#enq-form");
    const pStatus = wrap.querySelector("#enq-status");
    let timer = null;
    const schedule = () => { clearTimeout(timer); if (!sent && shows < MAX_SHOWS) timer = setTimeout(open, DELAY); };
    function open() {
      if (sent || shows >= MAX_SHOWS) return;
      shows += 1;
      try { sessionStorage.setItem("ncEnquiryShows", String(shows)); } catch (e) {}
      wrap.classList.add("show"); wrap.setAttribute("aria-hidden", "false");
      document.body.classList.add("enq-lock");
    }
    function close() {
      wrap.classList.remove("show"); wrap.setAttribute("aria-hidden", "true");
      document.body.classList.remove("enq-lock");
      schedule();
    }
    wrap.querySelector(".enq-close").addEventListener("click", close);
    wrap.addEventListener("click", (e) => { if (e.target === wrap) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && wrap.classList.contains("show")) close(); });

    const pErr = (name, on, msg) => {
      const field = pf.querySelector('[name="' + name + '"]').closest(".field");
      field.classList.toggle("error", on);
      if (msg) field.querySelector(".err-msg").textContent = msg;
    };
    pf.addEventListener("submit", async (e) => {
      e.preventDefault();
      const v = (n) => pf.querySelector('[name="' + n + '"]').value.trim();
      let ok = true;
      if (v("name").length < 2) { pErr("name", true, "Please enter your name."); ok = false; } else pErr("name", false);
      if (!/^[6-9]\d{9}$/.test(v("phone").replace(/[\s-]/g, ""))) { pErr("phone", true, "Enter a valid 10-digit mobile number."); ok = false; } else pErr("phone", false);
      pStatus.className = "form-status";
      if (!ok) return;
      const btn = pf.querySelector('button[type="submit"]');
      const label = btn.textContent;
      btn.disabled = true; btn.textContent = "Sending…";
      try {
        const res = await fetch("https://formsubmit.co/ajax/admin@namalconstructions.com", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            _subject: "New enquiry (pop-up) — Namal Constructions website",
            _template: "table",
            Name: v("name"), Phone: v("phone"),
            "Project type": v("project_type") || "Not specified",
            Message: v("message") || "—", Page: location.pathname,
          }),
        });
        if (!res.ok) throw new Error("send failed");
        sent = true; clearTimeout(timer);
        try { sessionStorage.setItem("ncEnquirySent", "1"); } catch (err) {}
        pf.style.display = "none";
        pStatus.className = "form-status ok";
        pStatus.textContent = "Thank you! Your enquiry has been received. Our team will call you back within one working day.";
        setTimeout(() => { wrap.classList.remove("show"); document.body.classList.remove("enq-lock"); }, 3500);
      } catch (err) {
        pStatus.className = "form-status fail";
        pStatus.textContent = "Something went wrong sending your enquiry. Please call us on the numbers below.";
      } finally {
        btn.disabled = false; btn.textContent = label;
      }
    });

    schedule();
  })();

  /* Footer year */
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();
