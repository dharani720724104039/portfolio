(() => {
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const RESUME_CONFIG = {
    available: true,
    url: "/assets/Dharani_S_Resume.pdf",
    fileName: "Dharani_S_Resume.pdf"
  };

  // Footer copyright year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Mobile hamburger navigation
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const header = document.getElementById("siteHeader");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
      });
    });
  }

  // Sticky navbar scroll polish
  if (header) {
    const onScroll = () => {
      header.classList.toggle("scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Active section highlighting
  const sectionIds = ["home", "about", "projects", "skills", "experience", "contact"];
  const navMap = new Map();
  sectionIds.forEach((id) => {
    const link = document.querySelector(`.nav-links a[data-nav="${id}"]`);
    if (link) navMap.set(id, link);
  });

  function setActiveNav(id) {
    navMap.forEach((link, key) => {
      link.classList.toggle("active", key === id);
    });
  }

  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      { rootMargin: "-38% 0px -52% 0px", threshold: 0.01 }
    );

    sectionIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section) navObserver.observe(section);
    });
  }

  // Smooth scroll reveal
  const revealEls = document.querySelectorAll(".reveal");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // Subtle 3D tilt on project cards (desktop pointer only)
  const canHover = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!reducedMotion && canHover) {
    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 4.5).toFixed(2)}deg) rotateY(${(x * 4.5).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  // Certificate Preview Modal with Zoom In / Zoom Out / Reset / Download / Close
  const certModal = document.getElementById("certModal");
  const certModalImg = document.getElementById("certModalImg");
  const certModalTitle = document.getElementById("certModalTitle");
  const certModalOrg = document.getElementById("certModalOrg");
  const certModalDate = document.getElementById("certModalDate");
  const certDownload = document.getElementById("certDownload");
  const certZoomIn = document.getElementById("certZoomIn");
  const certZoomOut = document.getElementById("certZoomOut");
  const certZoomReset = document.getElementById("certZoomReset");
  const certZoomLevel = document.getElementById("certZoomLevel");
  const certClose = document.getElementById("certClose");
  const certViewport = document.getElementById("certViewport");

  let zoom = 1;
  let lastTrigger = null;

  function applyZoom() {
    if (!certModalImg || !certZoomLevel) return;
    certModalImg.style.transform = `scale(${zoom})`;
    certZoomLevel.textContent = `${Math.round(zoom * 100)}%`;
  }

  function openCertModal(trigger) {
    if (!certModal || !certModalImg) return;
    lastTrigger = trigger;
    const src = trigger.getAttribute("data-cert-src") || "";
    const title = trigger.getAttribute("data-cert-title") || "Certificate";
    const org = trigger.getAttribute("data-cert-org") || "";
    const date = trigger.getAttribute("data-cert-date") || "";
    const file = trigger.getAttribute("data-cert-file") || "certificate.jpg";

    certModalImg.src = src;
    certModalImg.alt = `${title} — ${org}`;
    if (certModalTitle) certModalTitle.textContent = title;
    if (certModalOrg) certModalOrg.textContent = org;
    if (certModalDate) certModalDate.textContent = date;
    if (certDownload) {
      certDownload.href = src;
      certDownload.download = file;
    }

    zoom = 1;
    applyZoom();
    if (certViewport) {
      certViewport.scrollTop = 0;
      certViewport.scrollLeft = 0;
    }

    certModal.hidden = false;
    document.body.classList.add("modal-open");
    if (certClose) certClose.focus();
  }

  function closeCertModal() {
    if (!certModal || certModal.hidden) return;
    certModal.hidden = true;
    document.body.classList.remove("modal-open");
    if (certModalImg) certModalImg.src = "";
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  document.querySelectorAll("[data-cert-preview]").forEach((btn) => {
    btn.addEventListener("click", () => openCertModal(btn));
  });

  if (certClose) certClose.addEventListener("click", closeCertModal);
  document.querySelectorAll("[data-cert-close]").forEach((el) => {
    el.addEventListener("click", closeCertModal);
  });

  if (certZoomIn) {
    certZoomIn.addEventListener("click", () => {
      zoom = Math.min(3, Number((zoom + 0.25).toFixed(2)));
      applyZoom();
    });
  }

  if (certZoomOut) {
    certZoomOut.addEventListener("click", () => {
      zoom = Math.max(0.75, Number((zoom - 0.25).toFixed(2)));
      applyZoom();
    });
  }

  if (certZoomReset) {
    certZoomReset.addEventListener("click", () => {
      zoom = 1;
      applyZoom();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (!certModal || certModal.hidden) return;
    if (event.key === "Escape") {
      closeCertModal();
    } else if (event.key === "+" || event.key === "=") {
      zoom = Math.min(3, Number((zoom + 0.25).toFixed(2)));
      applyZoom();
    } else if (event.key === "-") {
      zoom = Math.max(0.75, Number((zoom - 0.25).toFixed(2)));
      applyZoom();
    } else if (event.key === "0") {
      zoom = 1;
      applyZoom();
    }
  });

  // Resume download & view status feedback
  const resumeStatus = document.getElementById("resumeStatus");
  document.querySelectorAll("[data-resume-btn]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      if (RESUME_CONFIG.available) {
        if (btn.tagName !== "A") {
          const link = document.createElement("a");
          link.href = RESUME_CONFIG.url;
          link.download = RESUME_CONFIG.fileName;
          document.body.appendChild(link);
          link.click();
          link.remove();
        }
        if (resumeStatus) {
          resumeStatus.textContent = "Downloading resume PDF…";
        }
        return;
      }

      event.preventDefault();
      if (resumeStatus) {
        resumeStatus.textContent = "Resume PDF is currently unavailable. Please email dharu252007@gmail.com.";
      }
    });
  });

  // Contact form submission (preserves /api/contact + MySQL storage)
  const form = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");
  const submitBtn = document.getElementById("submitBtn");
  let isSubmitting = false;

  if (form && formStatus) {
    const submitLabel = submitBtn ? submitBtn.querySelector("span") : null;
    const defaultBtnText = submitLabel ? submitLabel.textContent : "Send Message";

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (isSubmitting) return;

      const raw = Object.fromEntries(new FormData(form).entries());
      const payload = {
        name: String(raw.name || "").trim(),
        email: String(raw.email || "").trim(),
        subject: String(raw.subject || "").trim(),
        message: String(raw.message || "").trim()
      };

      formStatus.classList.remove("is-error");
      if (payload.name.length < 2 || payload.name.length > 80) {
        formStatus.classList.add("is-error");
        formStatus.textContent = "Name must be 2–80 characters.";
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email) || payload.email.length > 254) {
        formStatus.classList.add("is-error");
        formStatus.textContent = "Enter a valid email address.";
        return;
      }
      if (payload.subject.length < 3 || payload.subject.length > 120) {
        formStatus.classList.add("is-error");
        formStatus.textContent = "Subject must be 3–120 characters.";
        return;
      }
      if (payload.message.length < 10 || payload.message.length > 3000) {
        formStatus.classList.add("is-error");
        formStatus.textContent = "Message must be 10–3000 characters.";
        return;
      }

      isSubmitting = true;
      formStatus.textContent = "Sending your message…";
      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = "Sending…";

      try {
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const contentType = response.headers.get("content-type") || "";
        const result = contentType.includes("application/json")
          ? await response.json()
          : { message: "Server returned an unexpected response." };

        if (!response.ok) {
          const firstError = result.errors ? Object.values(result.errors)[0] : result.message;
          throw new Error(firstError || "Unable to send your message.");
        }
        formStatus.textContent = result.message;
        form.reset();
      } catch (error) {
        formStatus.classList.add("is-error");
        const msg = error && error.message ? error.message : "Network error.";
        formStatus.textContent = `${msg} You can also email dharu252007@gmail.com directly.`;
      } finally {
        isSubmitting = false;
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = defaultBtnText;
      }
    });
  }
})();
