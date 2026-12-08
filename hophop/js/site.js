/* HopHop Education: navigation, the hopscotch board and its bean bag, and the enquiry form. */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var hasGsap = typeof window.gsap !== "undefined";
  var smoother = null;

  if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger, ScrollSmoother, MotionPathPlugin);
    // Smooth scrolling on desktop only: on phones native scrolling feels right.
    if (!reduce && finePointer) {
      smoother = ScrollSmoother.create({ wrapper: "#smooth-wrapper", content: "#smooth-content", smooth: 0.9, effects: false });
    }
  }

  /* ---------- Scrolling to sections ---------- */
  function scrollToEl(el) {
    if (smoother) smoother.scrollTo(el, true, el.id === "top" ? "top top" : "top 72px");
    else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href");
    var target = id.length > 1 && document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    closeDropdowns();
    closeMenu(false);
    scrollToEl(target);
    history.replaceState(null, "", id === "#top" ? location.pathname : id);
  });

  /* ---------- Dropdowns (desktop nav) ---------- */
  var dropdowns = Array.prototype.slice.call(document.querySelectorAll(".has-menu"));
  function closeDropdowns(except) {
    dropdowns.forEach(function (li) {
      if (li === except) return;
      li.classList.remove("is-open");
      li.querySelector("button").setAttribute("aria-expanded", "false");
    });
  }
  dropdowns.forEach(function (li) {
    var btn = li.querySelector("button");
    btn.addEventListener("click", function () {
      var open = !li.classList.contains("is-open");
      closeDropdowns(li);
      li.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
      if (open) li.querySelector(".dropdown a").focus();
    });
    li.addEventListener("focusout", function (e) {
      if (!li.contains(e.relatedTarget)) { li.classList.remove("is-open"); btn.setAttribute("aria-expanded", "false"); }
    });
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".has-menu")) closeDropdowns(); });

  /* ---------- Full menu ---------- */
  var menu = document.getElementById("menu");
  var lastOpener = null;
  function openMenu(opener) {
    lastOpener = opener;
    menu.hidden = false;
    document.documentElement.style.overflow = "hidden";
    if (smoother) smoother.paused(true);
    document.querySelectorAll("[data-menu-open]").forEach(function (b) { b.setAttribute("aria-expanded", "true"); });
    menu.querySelector("[data-menu-close]").focus();
  }
  function closeMenu(returnFocus) {
    if (menu.hidden) return;
    menu.hidden = true;
    document.documentElement.style.overflow = "";
    if (smoother) smoother.paused(false);
    document.querySelectorAll("[data-menu-open]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
    if (returnFocus !== false && lastOpener) lastOpener.focus();
  }
  document.querySelectorAll("[data-menu-open]").forEach(function (b) { b.addEventListener("click", function () { openMenu(b); }); });
  menu.querySelector("[data-menu-close]").addEventListener("click", function () { closeMenu(); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    closeDropdowns();
    closeMenu();
  });
  // keep Tab inside the open menu
  menu.addEventListener("keydown", function (e) {
    if (e.key !== "Tab") return;
    var f = menu.querySelectorAll("a, button");
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- Sticky bar and hopscotch board ---------- */
  var bar = document.getElementById("bar");
  var board = bar.querySelector(".board");
  var bag = bar.querySelector(".beanbag");
  var tiles = Array.prototype.slice.call(board.querySelectorAll(".tile"));
  var HOME = tiles.length - 1;
  var current = -1;   // tile the bag is on
  var hopTl = null;
  var homeReached = false;

  // Where the bag must be translated to so its centre sits on tile i. Measured from what is
  // rendered, so padding, breakpoints and fonts can change without breaking the hops.
  function tilePos(i) {
    var r = tiles[i].getBoundingClientRect(), g = bag.getBoundingClientRect();
    var tx = hasGsap ? gsap.getProperty(bag, "x") : 0, ty = hasGsap ? gsap.getProperty(bag, "y") : 0;
    // On Home the bag lands in the rounded end, so the word stays readable.
    var cx = i === HOME ? r.right - 16 : r.left + r.width / 2;
    return { x: cx - (g.left + g.width / 2 - tx), y: r.top + r.height / 2 - (g.top + g.height / 2 - ty) };
  }
  function paintTiles(i) {
    tiles.forEach(function (t, n) {
      t.classList.toggle("is-on", n === i);
      t.classList.toggle("is-visited", n < i);
      if (n === i) t.setAttribute("aria-current", "step"); else t.removeAttribute("aria-current");
    });
  }
  function place(i) {
    current = i;
    if (hasGsap) gsap.set(bag, { rotation: 0, scaleX: 1, scaleY: 1 });
    var p = tilePos(i);
    if (hasGsap) gsap.set(bag, { x: p.x, y: p.y, opacity: 1, rotation: 0, scaleX: 1, scaleY: 1 });
    else { bag.style.transform = "translate(" + p.x + "px," + p.y + "px)"; bag.style.opacity = 1; }
    paintTiles(i);
    if (i === HOME) landHome();
  }

  function hopTo(target) {
    if (target === current) return;
    if (current < 0 || reduce || !hasGsap) { place(target); return; }
    if (hopTl) hopTl.kill();
    gsap.set(bag, { scaleX: 1, scaleY: 1 });

    var dir = target > current ? 1 : -1;
    var seq = [];
    for (var i = current + dir; dir > 0 ? i <= target : i >= target; i += dir) seq.push(i);
    var dur = seq.length > 2 ? 0.24 : 0.36;   // long trips hop faster, like a child in a hurry
    var from = { x: gsap.getProperty(bag, "x"), y: gsap.getProperty(bag, "y") };

    var targets = seq.map(tilePos);
    hopTl = gsap.timeline();
    seq.forEach(function (t, n) {
      var a = from, b = targets[n];
      var apex = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - 20 };
      hopTl.to(bag, {
        duration: dur, ease: "power1.inOut",
        motionPath: { path: [a, apex, b], curviness: 1.25 },
        rotation: "+=" + (dir * 180), transformOrigin: "50% 50%",
        onComplete: function () { current = t; paintTiles(t); }
      });
      hopTl.to(bag, { duration: 0.08, scaleY: 0.68, scaleX: 1.28, ease: "power2.out" })
           .to(bag, { duration: 0.16, scaleY: 1, scaleX: 1, ease: "back.out(3)" });
      from = b;
    });
    if (target === HOME) hopTl.call(landHome);
  }

  // When the bag lands on Home, the enquiry heading does one small jump.
  function landHome() {
    if (homeReached) return;
    homeReached = true;
    if (!hasGsap || reduce) return;
    gsap.fromTo(".home__title", { y: 0 }, { y: -10, duration: 0.18, ease: "power2.out", yoyo: true, repeat: 1 });
    gsap.fromTo(".tile-mark--home", { rotation: 0 }, { rotation: -4, duration: 0.12, yoyo: true, repeat: 3, ease: "sine.inOut" });
  }

  function showBar(show) {
    bar.classList.toggle("is-shown", show);
    if (show) bar.removeAttribute("inert"); else bar.setAttribute("inert", "");
    if (show && current < 0) place(sectionTile(activeSection || sections[0], 1));
  }

  var sections = Array.prototype.slice.call(document.querySelectorAll("[data-tiles]"));
  var activeSection = null;
  var stacked = window.matchMedia("(max-width: 860px)");
  // Desktop shows a double square's two halves side by side, so the bag hops both at once.
  // On phones they are stacked, so it lands on the first half and hops on when you reach the second.
  function sectionTile(sec, dir) {
    var list = sec.dataset.tiles.split(",").map(Number);
    if (stacked.matches) return dir > 0 ? list[0] : list[list.length - 1];
    return dir > 0 ? list[list.length - 1] : list[0];
  }

  if (hasGsap) {
    ScrollTrigger.create({
      trigger: ".hero", start: "bottom 72px",
      onEnter: function () { showBar(true); },
      onLeaveBack: function () { showBar(false); }
    });

    sections.forEach(function (sec) {
      ScrollTrigger.create({
        trigger: sec,
        start: sec.id === "enquire" ? "top 70%" : "top 55%",
        end: "bottom 55%",
        onEnter: function () { activeSection = sec; if (bar.classList.contains("is-shown")) hopTo(sectionTile(sec, 1)); },
        onEnterBack: function () { activeSection = sec; hopTo(sectionTile(sec, -1)); }
      });
    });
    // Double squares: inside 3 | 4 and 6 | 7, hop from the first square to the second as you reach it.
    document.querySelectorAll("[data-tile]").forEach(function (el) {
      if (el.classList.contains("tile")) return;
      var t = Number(el.dataset.tile);
      ScrollTrigger.create({
        trigger: el, start: "top 55%",
        onEnter: function () { if (stacked.matches && bar.classList.contains("is-shown") && activeSection && activeSection.contains(el)) hopTo(t); },
        onLeaveBack: function () { if (stacked.matches && t % 2 === 1 && current === t) hopTo(t - 1); }
      });
    });

    window.addEventListener("resize", function () { if (current >= 0) { if (hopTl) hopTl.kill(); place(current); } });

    /* ---------- Gentle entrances ---------- */
    if (!reduce) {
      gsap.from(".hero__inner > *", { y: 22, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: 0.09, delay: 0.1 });
      // The hero bunny pops up over the bottom edge, like a head peeking over a wall.
      gsap.from(".hero__bunny", { yPercent: 40, autoAlpha: 0, duration: 0.9, ease: "back.out(1.6)", delay: 0.55 });
      // The bunny rides in from the right, the way it is facing, when you reach Home.
      gsap.from(".bunny", { x: 120, autoAlpha: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: ".bunny-wrap", start: "top 85%", once: true } });
    }
  } else {
    bar.classList.add("is-shown");
    bar.removeAttribute("inert");
  }

  /* ---------- Enquiry form ---------- */
  var form = document.getElementById("enquiry-form");

  function check(input, ok) {
    var field = input.closest(".field");
    var err = document.getElementById(input.id + "-err");
    field.classList.toggle("is-invalid", !ok);
    input.setAttribute("aria-invalid", String(!ok));
    if (err) {
      err.hidden = ok;
      var ids = (input.getAttribute("aria-describedby") || "").split(" ").filter(function (x) { return x && x !== err.id; });
      if (!ok) ids.push(err.id);
      if (ids.length) input.setAttribute("aria-describedby", ids.join(" ")); else input.removeAttribute("aria-describedby");
    }
    return ok;
  }
  var rules = {
    "f-name": function (v) { return v.trim().length > 1; },
    "f-phone": function (v) { return /^[689]\d{7}$/.test(v.replace(/\s/g, "")); },
    "f-level": function (v) { return v !== ""; }
  };
  Object.keys(rules).forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener("blur", function () { if (el.value) check(el, rules[id](el.value)); });
    el.addEventListener("input", function () { if (el.getAttribute("aria-invalid") === "true") check(el, rules[id](el.value)); });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(rules).forEach(function (id) {
      var el = document.getElementById(id);
      if (!check(el, rules[id](el.value)) && !firstBad) firstBad = el;
    });
    var status = form.querySelector(".form__status");
    if (firstBad) { firstBad.focus(); status.textContent = ""; return; }
    var endpoint = form.getAttribute("action");
    if (!endpoint || endpoint.charAt(0) === "[") {
      status.textContent = "Draft site: this form is not connected yet. Add the form endpoint before launch.";
      return;
    }
    var btn = form.querySelector(".form__submit");
    btn.disabled = true; btn.textContent = "Sending…";
    fetch(endpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
      .then(function (r) {
        if (!r.ok) throw new Error();
        form.reset();
        status.textContent = "Thank you. We’ll reply on WhatsApp soon.";
      })
      .catch(function () { status.textContent = "Sorry, that didn’t send. Please try again, or message us on WhatsApp."; })
      .then(function () { btn.disabled = false; btn.textContent = "Send enquiry"; });
  });
})();
