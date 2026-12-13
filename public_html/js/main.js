/* ============================================================
   Nest & Posy — site interactions
   Vanilla JS, no dependencies
   ============================================================ */
(function () {
  "use strict";

  var EMAIL = "nestandposy@gmail.com";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----------------------------------------------------------
     Header shadow on scroll
     ---------------------------------------------------------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ----------------------------------------------------------
     Mobile navigation
     ---------------------------------------------------------- */
  var navToggle = document.querySelector(".nav-toggle");
  var mobileNav = document.querySelector(".mobile-nav");
  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", function () {
      var open = mobileNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mobileNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ----------------------------------------------------------
     Reveal on scroll
     ---------------------------------------------------------- */
  var revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) {
        el.classList.add("is-visible");
      });
    } else {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      revealEls.forEach(function (el) {
        io.observe(el);
      });
    }
  }

  /* ----------------------------------------------------------
     Generic modal helpers
     ---------------------------------------------------------- */
  var openModalEl = null;
  var lastFocus = null;

  function openModal(modal) {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    openModalEl = modal;
    var focusable = modal.querySelector(
      "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"
    );
    if (focusable) setTimeout(function () { focusable.focus(); }, 60);
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (openModalEl === modal) openModalEl = null;
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  document.querySelectorAll(".modal").forEach(function (modal) {
    modal.querySelectorAll("[data-close-modal]").forEach(function (btn) {
      btn.addEventListener("click", function () { closeModal(modal); });
    });
    modal.addEventListener("click", function (event) {
      if (event.target === modal) closeModal(modal);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (openModalEl) {
        closeModal(openModalEl);
      } else if (lightbox && lightbox.classList.contains("is-open")) {
        closeLightbox();
      }
    }
    if (event.key === "Tab" && openModalEl) {
      var items = openModalEl.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* ----------------------------------------------------------
     Gallery lightbox
     ---------------------------------------------------------- */
  var galleryItems = Array.prototype.slice.call(
    document.querySelectorAll("[data-lightbox]")
  );
  var lightbox = document.querySelector(".lightbox");
  var lightboxImg = lightbox ? lightbox.querySelector("img") : null;
  var lightboxCaption = lightbox ? lightbox.querySelector("figcaption") : null;
  var currentIndex = 0;

  function showLightbox(index) {
    if (!lightbox || !galleryItems.length) return;
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    var item = galleryItems[currentIndex];
    var img = item.querySelector("img");
    var titleEl = item.querySelector(".gallery-item__caption strong");
    var subEl = item.querySelector(".gallery-item__caption span");
    var full = item.getAttribute("data-full") || (img && img.src);
    lightboxImg.src = full;
    lightboxImg.alt = img ? img.alt : "";
    var caption = [];
    if (titleEl) caption.push(titleEl.textContent);
    if (subEl) caption.push(subEl.textContent);
    lightboxCaption.textContent = caption.join(" — ");
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    var closeBtn = lightbox.querySelector(".lightbox__close");
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  if (lightbox) {
    galleryItems.forEach(function (item, index) {
      item.setAttribute("tabindex", "0");
      item.setAttribute("role", "button");
      item.addEventListener("click", function () { showLightbox(index); });
      item.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          showLightbox(index);
        }
      });
    });
    var closeLightboxBtn = lightbox.querySelector(".lightbox__close");
    if (closeLightboxBtn) closeLightboxBtn.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });
    var prev = lightbox.querySelector(".lightbox__nav--prev");
    var next = lightbox.querySelector(".lightbox__nav--next");
    if (prev) prev.addEventListener("click", function () { showLightbox(currentIndex - 1); });
    if (next) next.addEventListener("click", function () { showLightbox(currentIndex + 1); });
    document.addEventListener("keydown", function (event) {
      if (!lightbox.classList.contains("is-open")) return;
      if (event.key === "ArrowLeft") showLightbox(currentIndex - 1);
      if (event.key === "ArrowRight") showLightbox(currentIndex + 1);
    });
  }

  /* ----------------------------------------------------------
     Event cards: expand + RSVP modal
     ---------------------------------------------------------- */
  document.querySelectorAll("[data-event-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var card = btn.closest(".event-card");
      var extra = card ? card.querySelector(".event-card__extra") : null;
      if (!extra) return;
      var isOpen = extra.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      btn.textContent = isOpen ? "Less info" : "More info";
    });
  });

  var eventModal = document.getElementById("event-modal");
  document.querySelectorAll("[data-event-rsvp]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!eventModal) return;
      var name = btn.getAttribute("data-event-name") || "Event";
      var location = btn.getAttribute("data-event-location") || "";
      var date = btn.getAttribute("data-event-date") || "Date and time TBD";
      var title = eventModal.querySelector("[data-event-title]");
      if (title) title.textContent = name;
      var meta = eventModal.querySelector("[data-event-meta]");
      if (meta) meta.textContent = date + (location ? " · " + location : "");
      var subject = eventModal.querySelector("[name='subject']");
      if (subject) subject.value = "Event enquiry: " + name;
      openModal(eventModal);
    });
  });

  /* ----------------------------------------------------------
     Forms
     ---------------------------------------------------------- */
  function readable(name) {
    return name
      .replace(/[_-]+/g, " ")
      .replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  function formToBody(form) {
    var lines = [];
    new FormData(form).forEach(function (value, key) {
      if (!value) return;
      if (key === "subject" || key === "_subject") return;
      lines.push(readable(key) + ": " + value);
    });
    lines.push("");
    lines.push("— Sent from the Nest & Posy website");
    return lines.join("\n");
  }

  function showStatus(form, message, isError) {
    var status = form.querySelector(".form-status");
    if (!status) return;
    status.textContent = message;
    status.classList.add("is-visible");
    status.classList.toggle("is-error", !!isError);
  }

  function sendViaEmail(form) {
    var subjectField = form.querySelector("[name='subject']");
    var subject = subjectField && subjectField.value
      ? subjectField.value
      : (form.getAttribute("data-subject") || "Website enquiry");
    var body = formToBody(form);
    var href =
      "mailto:" + EMAIL +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);
    window.location.href = href;
    showStatus(
      form,
      "Thanks — your email app should open with the details ready to send. If it doesn't, email us directly at " + EMAIL + ".",
      false
    );
  }

  document.querySelectorAll("form[data-enquiry-form]").forEach(function (form) {
    // Date fields cannot be in the past
    form.querySelectorAll('input[type="date"]').forEach(function (input) {
      if (!input.value) {
        var today = new Date();
        var iso = today.toISOString().split("T")[0];
        input.min = iso;
      }
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var endpoint = form.getAttribute("data-endpoint");
      var submitBtn = form.querySelector("[type='submit']");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.dataset.label = submitBtn.textContent;
        submitBtn.textContent = "Sending…";
      }
      var finish = function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = submitBtn.dataset.label || "Send";
        }
      };

      if (endpoint) {
        fetch(endpoint, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(form)
        })
          .then(function (response) {
            if (!response.ok) throw new Error("Request failed");
            showStatus(
              form,
              "Thank you — your enquiry has been sent. We'll be in touch shortly.",
              false
            );
            form.reset();
            finish();
          })
          .catch(function () {
            showStatus(
              form,
              "Sorry, the form could not be sent. Please email " + EMAIL + " directly.",
              true
            );
            finish();
          });
      } else {
        sendViaEmail(form);
        finish();
      }
    });
  });

  /* ----------------------------------------------------------
     Prefill a booking request from an Order Online product
     ---------------------------------------------------------- */
  var requestedItem = new URLSearchParams(window.location.search).get("item");
  if (requestedItem) {
    var messageField = document.querySelector("#b-message");
    if (messageField && !messageField.value) {
      messageField.value = "I'm interested in " + requestedItem + ". ";
    }
    var subjectField = document.querySelector(
      'form[data-enquiry-form] input[name="subject"]'
    );
    if (subjectField) {
      subjectField.value = "Order enquiry — " + requestedItem;
    }
  }

  /* ----------------------------------------------------------
     Copy email buttons
     ---------------------------------------------------------- */
  document.querySelectorAll("[data-copy-email]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var done = function () {
        var old = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(function () { btn.textContent = old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(EMAIL).then(done).catch(function () {
          window.prompt("Copy our email address:", EMAIL);
        });
      } else {
        window.prompt("Copy our email address:", EMAIL);
      }
    });
  });

  /* ----------------------------------------------------------
     Year
     ---------------------------------------------------------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
