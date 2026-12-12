/* ==========================================================================
   KARTHIK GLASS & UPVC WINDOW — STOREFRONT & WHATSAPP ENGINE
   ========================================================================== */

(function () {
  "use strict";

  const state = {
    category: "All",
    search: "",
    activeProduct: null,
  };

  // DOM References
  const gridEl = document.getElementById("productGrid");
  const filtersEl = document.getElementById("categoryFilters");
  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const resultCountEl = document.getElementById("resultCount");
  const modalBackdrop = document.getElementById("productModal");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalImg = document.getElementById("modalImg");
  const modalCode = document.getElementById("modalCode");
  const modalCat = document.getElementById("modalCat");
  const modalTitle = document.getElementById("modalTitle");
  const modalSpecsBody = document.getElementById("modalSpecsBody");
  const modalCustomNote = document.getElementById("modalCustomNote");
  const modalWaBtn = document.getElementById("modalWaBtn");
  const quoteForm = document.getElementById("quoteForm");
  const copyAddressBtn = document.getElementById("copyAddressBtn");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2800);
  }

  // Build WhatsApp URL with pre-filled product details
  function buildProductWhatsAppUrl(product, extraNote) {
    const lines = [
      `Hello ${SHOP_CONFIG.name},`,
      "I am interested in buying / getting a quote for this product:",
      "",
      `• Design Code: ${product.id}`,
      `• Product: ${product.name}`,
      `• Category: ${product.category}`,
      `• Price: ${product.price}`,
    ];
    if (extraNote && extraNote.trim()) {
      lines.push(`• My Size / Requirement: ${extraNote.trim()}`);
    }
    lines.push("", "Please share price and availability.");
    return `https://wa.me/${SHOP_CONFIG.whatsappPrimary}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
  }

  function openWhatsApp(url, label) {
    window.open(url, "_blank", "noopener,noreferrer");
    showToast(`Opening WhatsApp for ${label}...`);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatSpecValue(val) {
    if (String(val).toLowerCase() === "update pending") {
      return '<span class="pending-badge">Update Pending</span>';
    }
    return escapeHtml(val);
  }

  // Category List with Dynamic Counts
  function getCategories() {
    const counts = { All: PRODUCTS.length };
    PRODUCTS.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return Object.entries(counts);
  }

  function renderCategoryPills() {
    const cats = getCategories();
    filtersEl.innerHTML = cats
      .map(
        ([cat, count]) => `
        <button
          type="button"
          class="cat-pill ${state.category === cat ? "active" : ""}"
          data-category="${escapeHtml(cat)}"
        >
          ${escapeHtml(cat)} (${count})
        </button>`
      )
      .join("");
  }

  function getFilteredProducts() {
    const q = state.search.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const catMatch = state.category === "All" || p.category === state.category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }

  function renderProducts() {
    const list = getFilteredProducts();
    resultCountEl.textContent = `Showing ${list.length} of ${PRODUCTS.length} designs`;

    if (list.length === 0) {
      gridEl.innerHTML = `
        <div class="empty-state">
          <h3>No matching designs found</h3>
          <p>Try a different keyword or switch back to all categories.</p>
          <button type="button" class="btn btn-primary btn-sm" id="resetFiltersBtn">
            Show All Designs
          </button>
        </div>
      `;
      const resetBtn = document.getElementById("resetFiltersBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          state.category = "All";
          state.search = "";
          searchInput.value = "";
          clearSearchBtn.classList.remove("visible");
          renderCategoryPills();
          renderProducts();
        });
      }
      return;
    }

    gridEl.innerHTML = list
      .map(
        (p) => `
      <article class="product-card" data-id="${escapeHtml(p.id)}">
        <div class="card-media" data-action="view" data-id="${escapeHtml(p.id)}">
          <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" />
          <span class="card-code">${escapeHtml(p.id)}</span>
        </div>
        <div class="card-body">
          <div class="card-category">${escapeHtml(p.category)}</div>
          <h3 class="card-title">${escapeHtml(p.name)}</h3>
          <div class="card-meta">
            <div class="meta-item">
              <span>Price</span>
              <strong class="pending-pill">${escapeHtml(p.price)}</strong>
            </div>
            <div class="meta-item">
              <span>Specs</span>
              <strong class="pending-pill">${escapeHtml(p.material)}</strong>
            </div>
          </div>
          <div class="card-actions">
            <button type="button" class="btn btn-outline btn-sm" data-action="view" data-id="${escapeHtml(p.id)}">
              Details
            </button>
            <button type="button" class="btn btn-whatsapp btn-sm" data-action="buy" data-id="${escapeHtml(p.id)}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.03 2C6.51 2 2.02 6.49 2.02 12c0 1.77.46 3.5 1.34 5.02L2 22l5.12-1.34A9.96 9.96 0 0 0 12.03 22C17.55 22 22 17.52 22 12S17.55 2 12.03 2zm5.82 14.12c-.25.7-1.45 1.33-2 1.41-.51.08-1.15.11-1.86-.12-.43-.14-.98-.32-1.68-.62-2.96-1.28-4.89-4.27-5.04-4.47-.15-.2-1.2-1.6-1.2-3.05s.76-2.16 1.03-2.46c.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.25.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.14 1.02 2.1 1.33 2.4 1.48.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.39-.25.67-.15.27.1 1.75.82 2.05.97.3.15.49.22.57.35.07.12.07.72-.18 1.42z"/></svg>
              Buy Now
            </button>
          </div>
        </div>
      </article>`
      )
      .join("");
  }

  // Modal Logic
  function openModal(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;
    state.activeProduct = product;

    modalImg.src = product.image;
    modalImg.alt = product.name;
    modalCode.textContent = product.id;
    modalCat.textContent = product.category;
    modalTitle.textContent = product.name;
    modalCustomNote.value = "";

    const rows = [
      ["Price", product.price],
      ["Material / Profile", product.material],
      ["Glass / Thickness", product.thickness],
      ["Finish & Color", product.finish],
      ["Custom Dimensions", product.dimensions],
      ["Details", product.description],
    ];

    modalSpecsBody.innerHTML = rows
      .map(
        ([label, val]) => `
        <tr>
          <th>${escapeHtml(label)}</th>
          <td>${formatSpecValue(val)}</td>
        </tr>`
      )
      .join("");

    modalBackdrop.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modalBackdrop.classList.remove("open");
    document.body.style.overflow = "";
    state.activeProduct = null;
  }

  // Event Listeners
  filtersEl.addEventListener("click", (e) => {
    const pill = e.target.closest(".cat-pill");
    if (!pill) return;
    state.category = pill.dataset.category;
    renderCategoryPills();
    renderProducts();
  });

  searchInput.addEventListener("input", () => {
    state.search = searchInput.value;
    clearSearchBtn.classList.toggle("visible", state.search.length > 0);
    renderProducts();
  });

  clearSearchBtn.addEventListener("click", () => {
    state.search = "";
    searchInput.value = "";
    clearSearchBtn.classList.remove("visible");
    searchInput.focus();
    renderProducts();
  });

  gridEl.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-action]");
    if (!trigger) return;
    const id = trigger.dataset.id;
    const action = trigger.dataset.action;
    if (action === "view") {
      openModal(id);
    } else if (action === "buy") {
      const prod = PRODUCTS.find((p) => p.id === id);
      if (prod) openWhatsApp(buildProductWhatsAppUrl(prod, ""), prod.id);
    }
  });

  modalCloseBtn.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalBackdrop.classList.contains("open")) {
      closeModal();
    }
  });

  modalWaBtn.addEventListener("click", () => {
    if (!state.activeProduct) return;
    const url = buildProductWhatsAppUrl(state.activeProduct, modalCustomNote.value);
    openWhatsApp(url, state.activeProduct.id);
  });

  // Quick Quote WhatsApp Form
  if (quoteForm) {
    quoteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("qName").value.trim();
      const area = document.getElementById("qArea").value.trim();
      const cat = document.getElementById("qCategory").value;
      const msg = document.getElementById("qMessage").value.trim();

      const lines = [
        `Hello ${SHOP_CONFIG.name},`,
        "I would like to request a quote / site measurement:",
        "",
        `• Name: ${name || "Not provided"}`,
        `• Location / Area: ${area || "Bengaluru"}`,
        `• Requirement: ${cat}`,
      ];
      if (msg) lines.push(`• Details: ${msg}`);

      const url = `https://wa.me/${SHOP_CONFIG.whatsappPrimary}?text=${encodeURIComponent(
        lines.join("\n")
      )}`;
      openWhatsApp(url, "your quote request");
    });
  }

  // Copy Workshop Address
  if (copyAddressBtn) {
    copyAddressBtn.addEventListener("click", () => {
      const text = SHOP_CONFIG.address;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => showToast("Workshop address copied!"))
          .catch(() => fallbackCopy(text));
      } else {
        fallbackCopy(text);
      }
    });
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("Workshop address copied!");
    } catch (_) {
      showToast("Copy failed — please select the address manually.");
    }
    document.body.removeChild(ta);
  }

  // Mobile Menu Toggle
  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", () => {
      const open = mobileDrawer.classList.toggle("open");
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
    });
    mobileDrawer.addEventListener("click", (e) => {
      if (e.target.tagName === "A") {
        mobileDrawer.classList.remove("open");
        mobileMenuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Hero "...more" / "Show less" Toggle
  const heroDesc = document.getElementById("heroDesc");
  const heroDescToggle = document.getElementById("heroDescToggle");
  if (heroDesc && heroDescToggle) {
    heroDescToggle.addEventListener("click", () => {
      const expanded = heroDesc.classList.toggle("expanded");
      heroDescToggle.textContent = expanded ? "Show less" : "more";
      heroDescToggle.setAttribute("aria-expanded", String(expanded));
    });
  }

  // Hero Auto-Scrolling Featured Products Showcase
  const showcaseTrack = document.getElementById("heroShowcaseTrack");
  const showcaseContainer = document.querySelector(".hero-showcase");
  const showcasePauseBtn = document.getElementById("showcasePauseBtn");

  function renderHeroShowcase() {
    if (!showcaseTrack) return;
    const featuredIds = ["KG-03", "KG-05", "KG-14", "KG-34", "KG-40", "KG-51", "KG-59", "KG-54", "KG-12", "KG-37"];
    const featured = featuredIds
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter(Boolean);
    // Duplicate list for seamless infinite CSS marquee loop
    const loopItems = [...featured, ...featured];
    showcaseTrack.innerHTML = loopItems
      .map(
        (p) => `
        <button type="button" class="showcase-card" data-showcase-id="${escapeHtml(p.id)}" aria-label="View ${escapeHtml(p.name)}">
          <div class="showcase-thumb">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" />
            <span class="showcase-code">${escapeHtml(p.id)}</span>
          </div>
          <div class="showcase-caption">
            <strong>${escapeHtml(p.name)}</strong>
          </div>
        </button>`
      )
      .join("");
  }

  if (showcaseTrack) {
    showcaseTrack.addEventListener("click", (e) => {
      const card = e.target.closest("[data-showcase-id]");
      if (!card) return;
      openModal(card.dataset.showcaseId);
    });
  }

  if (showcasePauseBtn && showcaseContainer) {
    showcasePauseBtn.addEventListener("click", () => {
      const paused = showcaseContainer.classList.toggle("paused");
      showcasePauseBtn.textContent = paused ? "Play" : "Pause";
      showcasePauseBtn.setAttribute("aria-pressed", String(paused));
      showcasePauseBtn.setAttribute("aria-label", paused ? "Resume auto-scroll" : "Pause auto-scroll");
    });
  }

  // Initial Render
  renderHeroShowcase();
  renderCategoryPills();
  renderProducts();
})();
