/* ============================================================
   Nest & Posy — basket and checkout
   ============================================================ */
(function () {
  "use strict";

  var KEY = "nestposy-basket-v1";
  var EMAIL = "nestandposy@gmail.com";
  var basket = [];

  var bagIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l1.2 12.2a1 1 0 0 1-1 1.1H5.8a1 1 0 0 1-1-1.1L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[char];
    });
  }

  function money(value) {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
    }).format(value);
  }

  function priceValue(price) {
    var match = String(price || "").match(/(\d+(?:\.\d{1,2})?)/);
    return match ? Number(match[1]) : null;
  }

  function readBasket() {
    try {
      var raw = localStorage.getItem(KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(function (item) {
          return item && item.slug && item.title && Number(item.qty) > 0;
        })
        .map(function (item) {
          return {
            slug: String(item.slug),
            title: String(item.title),
            price: String(item.price || "Price on request"),
            image: String(item.image || ""),
            category: String(item.category || ""),
            qty: Math.max(1, parseInt(item.qty, 10) || 1),
          };
        });
    } catch (error) {
      return [];
    }
  }

  function saveBasket(items) {
    basket = items;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch (error) {
      /* private mode: keep the in-memory basket */
    }
    updateCount();
  }

  function itemCount() {
    return basket.reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
  }

  function totals() {
    var subtotal = 0;
    var hasQuote = false;
    basket.forEach(function (item) {
      var value = priceValue(item.price);
      if (value === null) {
        hasQuote = true;
      } else {
        subtotal += value * item.qty;
      }
    });
    return {
      subtotal: subtotal,
      hasQuote: hasQuote,
      totalLabel: hasQuote ? "To be confirmed" : money(subtotal),
    };
  }

  function lineTotal(item) {
    var value = priceValue(item.price);
    return value === null ? "Price on request" : money(value * item.qty);
  }

  function updateCount() {
    var count = itemCount();
    document.querySelectorAll(".cart-count").forEach(function (element) {
      element.textContent = String(count);
    });
    document.querySelectorAll("[data-cart-label]").forEach(function (element) {
      element.textContent = "Shopping bag (" + count + ")";
    });
    document.querySelectorAll('a.icon-btn[href="cart.html"]').forEach(function (element) {
      element.setAttribute(
        "aria-label",
        "Shopping bag, " + count + " item" + (count === 1 ? "" : "s")
      );
    });
  }

  function addItem(item) {
    var existing = basket.filter(function (entry) {
      return entry.slug === item.slug;
    })[0];
    if (existing) {
      existing.qty += 1;
    } else {
      basket.push({
        slug: item.slug,
        title: item.title,
        price: item.price,
        image: item.image,
        category: item.category,
        qty: 1,
      });
    }
    saveBasket(basket);
  }

  function changeQty(slug, delta) {
    var item = basket.filter(function (entry) {
      return entry.slug === slug;
    })[0];
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      basket = basket.filter(function (entry) {
        return entry.slug !== slug;
      });
    }
    saveBasket(basket);
    renderCart();
  }

  function removeItem(slug) {
    basket = basket.filter(function (entry) {
      return entry.slug !== slug;
    });
    saveBasket(basket);
    renderCart();
  }

  function productHref(item) {
    return item.category ? "order-" + item.category + ".html" : "book-online.html";
  }

  function renderCart() {
    var main = document.getElementById("cart-main");
    var summary = document.getElementById("cart-summary");
    if (!main || !summary) return;

    if (!basket.length) {
      main.innerHTML =
        '<div class="cart-empty">' +
        bagIcon +
        '<h2 style="font-size:28px;margin-bottom:10px">Your basket is empty</h2>' +
        "<p>Browse our flowers and add a design to your basket.</p>" +
        '<a class="btn btn--lg" href="book-online.html" style="margin-top:20px">Browse flowers</a>' +
        "</div>";
      summary.innerHTML =
        "<h2>Order summary</h2>" +
        '<div class="cart-row"><span>Items</span><span>0</span></div>' +
        '<div class="cart-row cart-row--total"><span>Total</span><span>£0.00</span></div>' +
        '<a class="btn btn--block" href="book-online.html">Browse flowers</a>';
      return;
    }

    var total = totals();
    main.innerHTML =
      '<div class="cart-items">' +
      basket
        .map(function (item) {
          return (
            '<article class="cart-item">' +
            '<a class="cart-item__media" href="' +
            esc(productHref(item)) +
            '"><img src="' +
            esc(item.image) +
            '" alt="' +
            esc(item.title) +
            '" width="160" height="160" loading="lazy"></a>' +
            '<div class="cart-item__body">' +
            '<h2><a href="' +
            esc(productHref(item)) +
            '">' +
            esc(item.title) +
            "</a></h2>" +
            '<p class="cart-item__price">' +
            esc(item.price) +
            "</p>" +
            '<div class="cart-item__controls">' +
            '<div class="qty-control" aria-label="Quantity">' +
            '<button type="button" data-qty-action="decrease" data-slug="' +
            esc(item.slug) +
            '" aria-label="Decrease quantity">−</button>' +
            "<span>" +
            item.qty +
            "</span>" +
            '<button type="button" data-qty-action="increase" data-slug="' +
            esc(item.slug) +
            '" aria-label="Increase quantity">+</button>' +
            "</div>" +
            '<button class="text-link" type="button" data-remove-item data-slug="' +
            esc(item.slug) +
            '">Remove</button>' +
            "</div>" +
            "</div>" +
            '<div class="cart-item__line' +
            (priceValue(item.price) === null ? " is-quote" : "") +
            '">' +
            lineTotal(item) +
            "</div>" +
            "</article>"
          );
        })
        .join("") +
      "</div>";

    summary.innerHTML =
      "<h2>Order summary</h2>" +
      '<div class="cart-row"><span>Items</span><span>' +
      itemCount() +
      "</span></div>" +
      '<div class="cart-row"><span>Subtotal</span><span>' +
      money(total.subtotal) +
      "</span></div>" +
      (total.hasQuote
        ? '<p class="cart-summary__note">Some flowers are priced on request; the final total will be confirmed before payment.</p>'
        : "") +
      '<div class="cart-row cart-row--total"><span>Total</span><span>' +
      total.totalLabel +
      "</span></div>" +
      '<a class="btn btn--block" href="checkout.html">Continue to checkout</a>' +
      '<a class="text-link" href="book-online.html" style="margin-top:14px">Continue shopping</a>' +
      '<p class="cart-summary__fine">No card details are taken on this site. Payment is confirmed with your order.</p>';
  }

  function checkoutSummaryHtml() {
    var total = totals();
    return (
      "<h2>Your order</h2>" +
      '<div class="checkout-items">' +
      basket
        .map(function (item) {
          return (
            '<div class="checkout-item">' +
            '<img src="' +
            esc(item.image) +
            '" alt="" width="72" height="72" loading="lazy">' +
            "<div><strong>" +
            esc(item.title) +
            "</strong><span>" +
            item.qty +
            " × " +
            esc(item.price) +
            "</span></div>" +
            '<span class="' +
            (priceValue(item.price) === null ? "is-quote" : "") +
            '">' +
            lineTotal(item) +
            "</span>" +
            "</div>"
          );
        })
        .join("") +
      "</div>" +
      '<div class="cart-row"><span>Subtotal</span><span>' +
      money(total.subtotal) +
      "</span></div>" +
      (total.hasQuote
        ? '<p class="cart-summary__note">Some flowers are priced on request; we will confirm those prices before payment.</p>'
        : "") +
      '<div class="cart-row cart-row--total"><span>Total</span><span>' +
      total.totalLabel +
      "</span></div>" +
      '<p class="cart-summary__fine">Prices marked “From” are starting prices. We confirm the final total and availability before payment.</p>'
    );
  }

  function renderCheckout() {
    var layout = document.getElementById("checkout-layout");
    var summary = document.getElementById("checkout-summary");
    var empty = document.getElementById("checkout-empty");
    if (!layout || !summary || !empty) return;

    if (!basket.length) {
      layout.hidden = true;
      empty.hidden = false;
      return;
    }

    layout.hidden = false;
    empty.hidden = true;
    summary.innerHTML = checkoutSummaryHtml();
  }

  function orderBody(reference, data, items, total) {
    var lines = [
      "New order request — Nest & Posy",
      "Reference: " + reference,
      "",
      "Customer",
      "Name: " + (data.get("name") || ""),
      "Email: " + (data.get("email") || ""),
      "Phone: " + (data.get("phone") || ""),
      "",
      "Order details",
      "Delivery or collection: " + (data.get("fulfilment") || ""),
      "Preferred date: " + (data.get("preferred_date") || ""),
      "Address: " + (data.get("address") || ""),
      "Card message: " + (data.get("card_message") || ""),
      "Notes: " + (data.get("notes") || ""),
      "",
      "Items:",
    ];
    items.forEach(function (item) {
      lines.push("- " + item.qty + " × " + item.title + " — " + item.price + " (line: " + lineTotal(item) + ")");
    });
    lines.push("");
    lines.push("Subtotal (priced items): " + money(total.subtotal));
    lines.push("Total: " + total.totalLabel);
    lines.push("");
    lines.push("Payment: card or cash at the premises, or arranged by email.");
    lines.push("");
    lines.push("Sent from the Nest & Posy website checkout.");
    return lines.join("\n");
  }

  function showConfirmation(reference, items, total, mailto, message) {
    var form = document.getElementById("checkout-form");
    var confirmation = document.getElementById("checkout-confirmation");
    if (!form || !confirmation) return;
    form.hidden = true;
    confirmation.hidden = false;
    confirmation.innerHTML =
      '<div class="form-status is-visible">' +
      esc(message || "Thank you — your order request has been prepared.") +
      "</div>" +
      "<h2>Order reference " +
      esc(reference) +
      "</h2>" +
      '<p class="checkout-confirmation__intro">' +
      (mailto
        ? "Your email app should open with the order. Send the email to complete your order — we'll reply with confirmation and payment details."
        : "We've received your order and will email your confirmation shortly.") +
      "</p>" +
      '<div class="checkout-items">' +
      items
        .map(function (item) {
          return (
            '<div class="checkout-item">' +
            "<div><strong>" +
            esc(item.title) +
            "</strong><span>" +
            item.qty +
            " × " +
            esc(item.price) +
            "</span></div>" +
            '<span class="' +
            (priceValue(item.price) === null ? "is-quote" : "") +
            '">' +
            lineTotal(item) +
            "</span>" +
            "</div>"
          );
        })
        .join("") +
      "</div>" +
      '<div class="cart-row cart-row--total"><span>Total</span><span>' +
      total.totalLabel +
      "</span></div>" +
      (mailto
        ? '<p class="cart-summary__fine">If your email app didn\'t open, <a href="' +
          esc(mailto) +
          '">re-open the order email</a> or email <a href="mailto:' +
          esc(EMAIL) +
          '">' +
          esc(EMAIL) +
          "</a>.</p>"
        : '<p class="cart-summary__fine">We\'ll email your confirmation and payment details shortly.</p>');
  }

  function handleCheckoutSubmit(event) {
    event.preventDefault();
    var form = event.currentTarget;
    if (!basket.length) return;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    var snapshot = basket.slice();
    var total = totals();
    var reference = "NP-" + Date.now().toString(36).toUpperCase().slice(-6);
    var data = new FormData(form);
    var body = orderBody(reference, data, snapshot, total);
    var subject = "Order " + reference + " — Nest & Posy";
    var endpoint = form.getAttribute("data-endpoint");
    var submit = form.querySelector("[type='submit']");

    if (submit) {
      submit.disabled = true;
      submit.dataset.label = submit.textContent;
      submit.textContent = "Sending…";
    }

    function done() {
      if (submit) {
        submit.disabled = false;
        submit.textContent = submit.dataset.label || "Send order request";
      }
    }

    if (endpoint) {
      data.append("order_reference", reference);
      data.append("order_items", body);
      fetch(endpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
      })
        .then(function (response) {
          if (!response.ok) throw new Error("Request failed");
          saveBasket([]);
          showConfirmation(
            reference,
            snapshot,
            total,
            null,
            "Thank you — your order has been sent. We'll email your confirmation shortly."
          );
          done();
        })
        .catch(function () {
          var status = form.querySelector(".form-status");
          if (status) {
            status.textContent =
              "Sorry, the order could not be sent. Please email " + EMAIL + " directly.";
            status.className = "form-status is-visible is-error";
          }
          done();
        });
      return;
    }

    var mailto =
      "mailto:" +
      EMAIL +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body);

    saveBasket([]);
    showConfirmation(reference, snapshot, total, mailto);
    window.location.href = mailto;
    done();
  }

  function init() {
    basket = readBasket();
    updateCount();
    renderCart();
    renderCheckout();

    var checkoutForm = document.getElementById("checkout-form");
    if (checkoutForm) {
      checkoutForm.addEventListener("submit", handleCheckoutSubmit);
    }
    var date = document.getElementById("c-date");
    if (date && !date.value) {
      date.min = new Date().toISOString().split("T")[0];
    }

    document.addEventListener("click", function (event) {
      var add = event.target.closest("[data-add-to-basket]");
      if (add) {
        addItem({
          slug: add.getAttribute("data-slug"),
          title: add.getAttribute("data-title"),
          price: add.getAttribute("data-price"),
          image: add.getAttribute("data-image"),
          category: add.getAttribute("data-category"),
        });
        var label = add.textContent;
        add.textContent = "Added to basket";
        add.disabled = true;
        setTimeout(function () {
          add.textContent = label;
          add.disabled = false;
        }, 1400);
        return;
      }

      var qty = event.target.closest("[data-qty-action]");
      if (qty) {
        changeQty(
          qty.getAttribute("data-slug"),
          qty.getAttribute("data-qty-action") === "increase" ? 1 : -1
        );
        return;
      }

      var remove = event.target.closest("[data-remove-item]");
      if (remove) {
        removeItem(remove.getAttribute("data-slug"));
      }
    });

    window.addEventListener("storage", function (event) {
      if (event.key !== KEY) return;
      basket = readBasket();
      updateCount();
      renderCart();
      renderCheckout();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
