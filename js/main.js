(function () {
  "use strict";
  var cfg = window.CERES_CONFIG || {};
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var configured =
    cfg.GOOGLE_FORM_ACTION &&
    cfg.GOOGLE_FORM_ACTION.indexOf("FORM_ID") === -1 &&
    cfg.EMAIL_ENTRY_ID &&
    cfg.EMAIL_ENTRY_ID.indexOf("XXXX") === -1;

  /* ---------- Waitlist forms ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  document.querySelectorAll("form.waitlist").forEach(function (form) {
    var input = form.querySelector("input[type=email]");
    var button = form.querySelector("button");
    var status = form.querySelector(".waitlist__status");

    function setStatus(msg, kind) {
      status.textContent = msg;
      status.dataset.kind = kind || "";
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = input.value.trim();
      if (!EMAIL_RE.test(email)) {
        setStatus("Enter a valid email address.", "error");
        input.focus();
        return;
      }
      if (!configured) {
        setStatus("Waitlist isn't connected yet. Set the form URL in js/config.js.", "error");
        console.warn("[Ceres] Fill in GOOGLE_FORM_ACTION and EMAIL_ENTRY_ID in js/config.js");
        return;
      }

      var body = new FormData();
      body.append(cfg.EMAIL_ENTRY_ID, email);
      button.disabled = true;
      setStatus("Sending…");

      // Google Forms doesn't send CORS headers, so the response is opaque.
      // A resolved promise means the request reached Google.
      fetch(cfg.GOOGLE_FORM_ACTION, { method: "POST", mode: "no-cors", body: body })
        .then(function () {
          form.classList.add("is-done");
          input.disabled = true;
          button.textContent = "Joined";
          setStatus("You're on the list. We'll email you when Ceres 1H is ready.", "ok");
        })
        .catch(function () {
          button.disabled = false;
          setStatus("Couldn't reach the server. Check your connection and try again.", "error");
        });
    });
  });

  /* ---------- Sub-nav: highlight current section ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".subnav__links a"));
  var byId = {};
  links.forEach(function (a) {
    byId[a.getAttribute("href").slice(1)] = a;
  });

  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (a) {
            a.removeAttribute("aria-current");
          });
          var a = byId[entry.target.dataset.nav || entry.target.id];
          if (a) {
            a.setAttribute("aria-current", "true");
            // Keep the active link visible by scrolling only the link strip, never the page.
            var strip = a.parentNode;
            if (strip.scrollWidth > strip.clientWidth) {
              strip.scrollLeft = a.offsetLeft - (strip.clientWidth - a.offsetWidth) / 2;
            }
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
    document.querySelectorAll("[data-nav]").forEach(function (el) {
      spy.observe(el);
    });
  }

  /* ---------- Carousels (tabs + arrows drive a scroll-snap track) ---------- */
  document.querySelectorAll("[data-carousel]").forEach(function (root) {
    var track = root.querySelector(".carousel__track");
    // data-loop: endless carousel. Clone the cards before and after so there is always more to scroll to.
    var loop = root.hasAttribute("data-loop");
    var count = track.children.length;
    if (loop) {
      var originals = Array.prototype.slice.call(track.children);
      var before = document.createDocumentFragment();
      var after = document.createDocumentFragment();
      [before, after].forEach(function (frag) {
        originals.forEach(function (el) {
          var c = el.cloneNode(true);
          c.setAttribute("aria-hidden", "true");
          c.querySelectorAll("img").forEach(function (img) { img.alt = ""; });
          frag.appendChild(c);
        });
      });
      track.insertBefore(before, track.firstChild);
      track.appendChild(after);
    }
    var items = track.querySelectorAll(".carousel__item");
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    var prev = root.querySelector("[data-prev]");
    var next = root.querySelector("[data-next]");
    var current = -1;

    // Works for one item per view (slides) and several per view (card rows).
    function offsetOf(i) {
      return items[i].offsetLeft - items[0].offsetLeft;
    }
    function nearest() {
      var best = 0;
      for (var k = 1; k < items.length; k++) {
        if (Math.abs(offsetOf(k) - track.scrollLeft) < Math.abs(offsetOf(best) - track.scrollLeft)) best = k;
      }
      return best;
    }
    function updateArrows() {
      if (loop) return;
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    }
    function render(i) {
      updateArrows();
      if (i === current) return;
      current = i;
      tabs.forEach(function (t, k) {
        t.setAttribute("aria-selected", k === i ? "true" : "false");
        t.tabIndex = k === i ? 0 : -1;
      });
    }
    function go(i) {
      i = Math.max(0, Math.min(items.length - 1, i));
      // Scrolls the track sideways only; the page itself never moves.
      track.scrollTo({ left: offsetOf(i), behavior: reduceMotion ? "auto" : "smooth" });
      render(i);
    }

    tabs.forEach(function (t, k) {
      t.addEventListener("click", function () {
        go(k);
      });
    });
    var tablist = root.querySelector('[role="tablist"]');
    if (tablist) {
      tablist.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        var k = current + (e.key === "ArrowRight" ? 1 : -1);
        go(k);
        if (tabs[current]) tabs[current].focus();
      });
    }
    // Step from where the track actually is, so clamped end positions don't need extra clicks.
    function step(dir) {
      if (loop) recenter(); // invisible jump back to the middle copy, so there is always room to move
      go(nearest() + dir);
    }
    if (prev) prev.addEventListener("click", function () { step(-1); });
    if (next) next.addEventListener("click", function () { step(1); });

    // After scrolling settles, jump by exactly one set of cards so we stay in the middle copy (invisible to the eye).
    var idle;
    function recenter() {
      var w = offsetOf(count);
      if (track.scrollLeft < w) track.scrollLeft += w;
      else if (track.scrollLeft >= 2 * w) track.scrollLeft -= w;
    }
    var ticking = false;
    track.addEventListener("scroll", function () {
      if (loop) {
        clearTimeout(idle);
        idle = setTimeout(recenter, 140);
      }
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        render(nearest());
      });
    }, { passive: true });

    // Keep the current item aligned when the window is resized.
    window.addEventListener("resize", function () {
      track.scrollLeft = offsetOf(current);
      updateArrows();
    });

    if (loop) track.scrollLeft = offsetOf(count);
    render(loop ? count : 0);
  });

  /* ---------- Hex fields (decorative) ---------- */
  document.querySelectorAll("[data-hex]").forEach(function (el) {
    var cols = +el.dataset.cols || 12;
    var rows = +el.dataset.rows || 2;
    var filled = (el.dataset.hex || "").split(",").map(Number);
    var r = 10;
    var w = Math.sqrt(3) * r;
    var parts = [];
    var i = 0;
    for (var row = 0; row < rows; row++) {
      for (var col = 0; col < cols; col++, i++) {
        var cx = w / 2 + col * w + (row % 2 ? w / 2 : 0) + 1;
        var cy = r + row * r * 1.5 + 1;
        var pts = [];
        for (var k = 0; k < 6; k++) {
          var ang = (Math.PI / 3) * k - Math.PI / 2;
          pts.push((cx + r * Math.cos(ang)).toFixed(2) + "," + (cy + r * Math.sin(ang)).toFixed(2));
        }
        parts.push(
          '<polygon points="' + pts.join(" ") + '"' + (filled.indexOf(i) > -1 ? ' class="on"' : "") + "/>"
        );
      }
    }
    var vw = (cols + 0.5) * w + 2;
    var vh = r * 2 + (rows - 1) * r * 1.5 + 2;
    el.innerHTML =
      '<svg viewBox="0 0 ' + vw.toFixed(1) + " " + vh.toFixed(1) + '" aria-hidden="true">' + parts.join("") + "</svg>";
  });
})();
