function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

const toggleBtn = document.querySelector(".nav__toggle");
const menu = document.querySelector(".menu");

function setMenu(open) {
  document.body.classList.toggle("menu-open", open);
  toggleBtn?.setAttribute("aria-expanded", open ? "true" : "false");
  menu?.setAttribute("aria-hidden", open ? "false" : "true");
}

toggleBtn?.addEventListener("click", () => {
  const isOpen = document.body.classList.contains("menu-open");
  setMenu(!isOpen);
});

menu?.addEventListener("click", (e) => {
  if (e.target === menu) setMenu(false);
});

document.querySelectorAll("[data-close]").forEach((a) => {
  a.addEventListener("click", () => setMenu(false));
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") setMenu(false);
});

const hero3d = document.getElementById("hero3d");
if (hero3d) {
  const slides = [...hero3d.querySelectorAll(".slide")];
  let index = slides.findIndex((s) => s.classList.contains("is-active"));
  if (index < 0) index = 0;

  function paint(i) {
    slides.forEach((s) => s.classList.remove("is-prev", "is-active", "is-next"));
    const prev = (i - 1 + slides.length) % slides.length;
    const next = (i + 1) % slides.length;

    slides[prev].classList.add("is-prev");
    slides[i].classList.add("is-active");
    slides[next].classList.add("is-next");
  }

  paint(index);

  setInterval(() => {
    index = (index + 1) % slides.length;
    paint(index);
  }, 2600);
}

document.querySelectorAll(".faq-item").forEach((item) => {
  const btn = item.querySelector(".faq-question");
  btn?.addEventListener("click", () => {
    const open = item.classList.contains("open");
    document.querySelectorAll(".faq-item.open").forEach((x) => x.classList.remove("open"));
    if (!open) item.classList.add("open");
  });
});

const processSection = document.getElementById("process");
const steps = [...document.querySelectorAll(".step")];
const cards = [...document.querySelectorAll(".card")];
const TOTAL = steps.length;
const isProcessMobile = () => window.matchMedia && window.matchMedia("(max-width: 767px)").matches;

let current = 0;
let rafIdProcess = null;

function animateTo(next) {
  if (next === current) return;
  cards[current]?.classList.remove("is-active");
  cards[next]?.classList.add("is-active");
  steps.forEach((b, i) => b.classList.toggle("is-active", i === next));
  current = next;
}

function onProcessScroll() {
  if (!processSection) return;
  if (rafIdProcess) return;

  rafIdProcess = requestAnimationFrame(() => {
    rafIdProcess = null;

    const rect = processSection.getBoundingClientRect();
    const viewH = window.innerHeight;

    const rawMaxScroll = processSection.offsetHeight - viewH;
    const mobile = isProcessMobile();
    const maxScroll = mobile ? Math.min(rawMaxScroll, 680) : rawMaxScroll;
    const scrolled = clamp(-rect.top, 0, maxScroll);
    const progress = maxScroll === 0 ? 0 : scrolled / maxScroll;

    const index = clamp(Math.floor(progress * TOTAL), 0, TOTAL - 1);
    animateTo(index);
  });
}

steps.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!processSection) return;
    const idx = Number(btn.dataset.step);

    const viewH = window.innerHeight;
    const rawMaxScroll = processSection.offsetHeight - viewH;
    const maxScroll = isProcessMobile() ? Math.min(rawMaxScroll, 680) : rawMaxScroll;
    const target = (idx / (TOTAL - 1)) * maxScroll;
    const top = window.scrollY + processSection.getBoundingClientRect().top + target;
    window.scrollTo({ top, behavior: "smooth" });
  });
});

window.addEventListener("scroll", onProcessScroll, { passive: true });
window.addEventListener("resize", onProcessScroll);
onProcessScroll();

const heroPhones = document.getElementById("heroPhones");
const phoneImg = document.getElementById("phoneImg");
const phoneMock = document.getElementById("phoneMock");

let phoneIndex = 0;
let rafPhone = null;

function setPhone(i, urls) {
  if (!phoneImg) return;
  if (i === phoneIndex) return;
  phoneIndex = i;

  phoneImg.style.opacity = "0";
  setTimeout(() => {
    phoneImg.src = urls[i];
    phoneImg.style.opacity = "1";
  }, 120);
}

function updateHeroPhone() {
  if (!heroPhones || !phoneImg) return;
  if (rafPhone) return;

  rafPhone = requestAnimationFrame(() => {
    rafPhone = null;

    const urls = JSON.parse(heroPhones.getAttribute("data-phones") || "[]");
    if (!urls.length) return;

    const rect = heroPhones.getBoundingClientRect();
    const viewH = window.innerHeight;

    const maxScroll = heroPhones.offsetHeight - viewH;
    const scrolled = clamp(-rect.top, 0, maxScroll);
    const progress = maxScroll === 0 ? 0 : scrolled / maxScroll;

    const i = clamp(Math.floor(progress * urls.length), 0, urls.length - 1);
    setPhone(i, urls);

    if (phoneMock) {
      const tilt = (progress - 0.5) * 6;
      phoneMock.style.transform = `rotateY(${-14 + tilt}deg) rotateX(${6 - tilt}deg)`;
    }
  });
}

window.addEventListener("scroll", updateHeroPhone, { passive: true });
window.addEventListener("resize", updateHeroPhone);
updateHeroPhone();

const fabTop = document.getElementById("fabTop");

function onScrollFab() {
  if (!fabTop) return;
  if (window.scrollY > 420) fabTop.classList.add("is-visible");
  else fabTop.classList.remove("is-visible");
}

window.addEventListener("scroll", onScrollFab, { passive: true });
onScrollFab();

fabTop?.addEventListener("click", (e) => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || "").trim());
}

function normalizeUrl(url) {
  const raw = String(url || "").trim();
  if (!raw) return "";
  if (!/^https?:\/\//i.test(raw)) return `https://${raw}`;
  return raw;
}

function isValidUrl(url) {
  const normalized = normalizeUrl(url);
  if (!normalized) return true;
  try {
    const u = new URL(normalized);
    return (u.protocol === "http:" || u.protocol === "https:") && /\./.test(u.hostname);
  } catch {
    return false;
  }
}

function onlyDigits(s) {
  return String(s || "").replace(/\D/g, "");
}

function formatBRPhone(digits11) {
  const d = onlyDigits(digits11).slice(0, 11);
  const ddd = d.slice(0, 2);
  const part1 = d.slice(2, 7);
  const part2 = d.slice(7, 11);

  if (!d.length) return "";
  if (d.length < 3) return `(${ddd}`;
  if (d.length < 8) return `(${ddd}) ${part1}`;
  return `(${ddd}) ${part1}-${part2}`;
}

function setupFormUX() {
  const form = document.getElementById("leadForm");
  if (!form) return;

  const emailInput = form.querySelector('input[name="email"]');
  const phoneInput = form.querySelector('input[name="whatsapp"]');
  const linkInput = form.querySelector('input[name="brandLink"]');

  const otherCheck = form.querySelector('input[name="need"][value="Outro"]');

  let otherWrap = form.querySelector(".field--other");
  if (!otherWrap) {
    otherWrap = document.createElement("div");
    otherWrap.className = "field field--other";
    otherWrap.innerHTML = `
      <span>Descreva o que você precisa</span>
      <input type="text" name="otherText" placeholder="Ex: IDV para cafeteria, site editorial, direção para redes..." />
    `;
    const btn = form.querySelector(".form__btn");
    form.insertBefore(otherWrap, btn);
  }

  function setInvalid(el, invalid) {
    if (!el) return;
    el.style.borderColor = invalid ? "#ff5c5c" : "rgba(255,255,255,.12)";
  }

  emailInput?.addEventListener("input", () => {
    const v = emailInput.value.trim();
    setInvalid(emailInput, v.length > 0 && !isValidEmail(v));
  });

  phoneInput?.addEventListener("input", (e) => {
    const digits = onlyDigits(e.target.value).slice(0, 11);
    e.target.value = formatBRPhone(digits);
    setInvalid(phoneInput, digits.length > 0 && digits.length !== 11);
  });

  linkInput?.addEventListener("input", () => {
    const v = linkInput.value.trim();
    setInvalid(linkInput, v.length > 0 && !isValidUrl(v));
  });

  function syncOther() {
    if (!otherCheck) return;
    const show = otherCheck.checked;
    otherWrap.classList.toggle("is-visible", show);

    if (!show) {
      const otherInput = otherWrap.querySelector('input[name="otherText"]');
      if (otherInput) otherInput.value = "";
    }
  }
  otherCheck?.addEventListener("change", syncOther);
  syncOther();
}

setupFormUX();

(function leadToWhatsApp(){
  const form = document.getElementById("leadForm");
  const direct = document.getElementById("directWa");

  const WHATSAPP_NUMBER = "5571982564207";

  function getNeeds() {
    const needs = [];
    if (!form) return needs;
    form.querySelectorAll('input[name="need"]:checked').forEach((c) => needs.push(c.value));
    return needs;
  }

  function buildMessage() {
    if (!form) return "";
    const fd = new FormData(form);

    const name = (fd.get("name") || "").toString().trim();
    const email = (fd.get("email") || "").toString().trim();
    const whatsapp = (fd.get("whatsapp") || "").toString().trim();
    const brandLinkRaw = (fd.get("brandLink") || "").toString().trim();
    const brandLink = brandLinkRaw ? normalizeUrl(brandLinkRaw) : "";
    const goal = (fd.get("goal") || "").toString().trim();
    const budget = (fd.get("budget") || "").toString().trim();

    const needs = getNeeds();
    const otherText = (fd.get("otherText") || "").toString().trim();

    const lines = [
      "Olá! Quero falar com a NAVA.",
      "",
      `Nome: ${name || "-"}`,
      `E-mail: ${email || "-"}`,
      `WhatsApp: ${whatsapp || "-"}`,
      `Link da marca: ${brandLink || "-"}`,
      `Objetivo: ${goal || "-"}`,
      `Faixa de investimento: ${budget || "-"}`,
      `O que preciso: ${needs.length ? needs.join(", ") : "-"}`,
    ];

    if (needs.includes("Outro")) {
      lines.push(`Outro: ${otherText || "-"}`);
    }

    return lines.join("\n");
  }

  function openWhatsAppFromForm() {
    const msg = encodeURIComponent(buildMessage());
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
    window.open(url, "_blank", "noopener");
  }

  function openWhatsAppDirect() {
    const msg = encodeURIComponent("Olá! Quero falar com a NAVA.");
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
    window.open(url, "_blank", "noopener");
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const fd = new FormData(form);

      const name = (fd.get("name") || "").toString().trim();
      const email = (fd.get("email") || "").toString().trim();
      const whatsappRaw = (fd.get("whatsapp") || "").toString().trim();
      const whatsappDigits = onlyDigits(whatsappRaw);

      const brandLinkRaw = (fd.get("brandLink") || "").toString().trim();
      const goal = (fd.get("goal") || "").toString().trim();
      const budget = (fd.get("budget") || "").toString().trim();

      const needs = getNeeds();
      const otherText = (fd.get("otherText") || "").toString().trim();

      if (!name) {
        alert("Preencha seu nome para continuar.");
        form.querySelector('input[name="name"]')?.focus();
        return;
      }

      if (!email) {
        alert("Preencha seu e-mail para continuar.");
        form.querySelector('input[name="email"]')?.focus();
        return;
      }
      if (!isValidEmail(email)) {
        alert("Digite um e-mail válido (ex: nome@dominio.com).");
        form.querySelector('input[name="email"]')?.focus();
        return;
      }

      if (!whatsappDigits) {
        alert("Preencha seu WhatsApp para continuar.");
        form.querySelector('input[name="whatsapp"]')?.focus();
        return;
      }
      if (whatsappDigits.length < 10) {
        alert("Digite um WhatsApp com DDD (ex: (11) 99999-9999).");
        form.querySelector('input[name="whatsapp"]')?.focus();
        return;
      }

      if (!brandLinkRaw) {
        alert("Cole o link da sua marca (Instagram ou site) para continuar.");
        form.querySelector('input[name="brandLink"]')?.focus();
        return;
      }

      if (!goal) {
        alert("Escreva seu objetivo em 1 frase para continuar.");
        form.querySelector('input[name="goal"]')?.focus();
        return;
      }

      if (!budget) {
        alert("Selecione uma faixa de investimento para continuar.");

        const budgetSelect = form.querySelector(".select[data-select]");
        if (budgetSelect) {
          budgetSelect.classList.add("is-open");
          const btn = budgetSelect.querySelector(".select__btn");
          btn?.setAttribute("aria-expanded", "true");
          btn?.focus();
        }
        return;
      }

      if (!needs.length) {
        alert("Selecione pelo menos uma opção em “O que você precisa?” para continuar.");
        form.querySelector('input[name="need"]')?.focus();
        return;
      }

      if (needs.includes("Outro") && !otherText) {
        alert("Você marcou “Outro”. Descreva o que você precisa para continuar.");
        form.querySelector('input[name="otherText"]')?.focus();
        return;
      }

 
      openWhatsAppFromForm();
    });
  }

  if (direct) {
    direct.addEventListener("click", (e) => {
      e.preventDefault();
      openWhatsAppDirect();
    });
  }
})();

(function initMarquees(){
  const marquees = document.querySelectorAll(".js-marquee");
  if (!marquees.length) return;

  marquees.forEach((marquee) => {
    const track = marquee.querySelector(".img-marquee__track");
    const set = marquee.querySelector(".img-marquee__set");
    if (!track || !set) return;

    const clone = set.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    track.appendChild(clone);

    let setWidth = 0;
    let x = 0;
    let rafId = null;
    let lastT = 0;
    let running = true;

    const speedMultiplier = parseFloat(marquee.dataset.speed || "0.7");
    const baseSpeed = 0.08;
    const speed = baseSpeed * speedMultiplier;

    function measure() {
      setWidth = set.getBoundingClientRect().width;
      if (!setWidth) setWidth = set.scrollWidth;
    }

    const imgs = marquee.querySelectorAll("img");
    let pending = imgs.length;

    if (pending === 0) {
      measure();
      start();
    } else {
      imgs.forEach((img) => {
        if (img.complete) {
          pending--;
          if (pending === 0) { measure(); start(); }
        } else {
          img.addEventListener("load", () => {
            pending--;
            if (pending === 0) { measure(); start(); }
          });
          img.addEventListener("error", () => {
            pending--;
            if (pending === 0) { measure(); start(); }
          });
        }
      });
    }

    marquee.addEventListener("mouseenter", () => running = false);
    marquee.addEventListener("mouseleave", () => { running = true; lastT = performance.now(); });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) running = false;
      else { running = true; lastT = performance.now(); }
    });

    window.addEventListener("resize", () => {
      measure();
      x = x % (setWidth || 1);
      track.style.transform = `translate3d(${-x}px,0,0)`;
    });

    function tick(t) {
      rafId = requestAnimationFrame(tick);

      if (!running || !setWidth) {
        lastT = t;
        return;
      }

      const dt = t - lastT;
      lastT = t;

      x += dt * speed;
      if (x >= setWidth) x -= setWidth;

      track.style.transform = `translate3d(${-x}px,0,0)`;
    }

    function start() {
      if (!setWidth) measure();
      lastT = performance.now();
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(tick);
    }
  });
})();

(function initPathsSection(){
  const section = document.getElementById("paths");
  if (!section) return;

  const contact = document.getElementById("contact");
  const form = document.getElementById("leadForm");
  const note = document.getElementById("pathNote");

  const nav = document.getElementById("siteNav");
  const navOffset = () => (nav?.offsetHeight || 0) + 16;

  const MAP = {
    identidade: { label: "Identidade", checkboxValue: "Identidade Visual (sistema)" },
    site: { label: "Site", checkboxValue: "Site (autoral/editorial)" },
    social: { label: "Social", checkboxValue: "Social Media (direção + linguagem)" },
    trafego: { label: "Tráfego", checkboxValue: "Tráfego Pago (criativos + direção)" },
  };

  const track = section.querySelector(".paths-track");
  const btnPrev = section.querySelector(".paths-nav--prev");
  const btnNext = section.querySelector(".paths-nav--next");

  const pathCards = [...section.querySelectorAll(".js-path-card")];

  const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  function smoothScrollTo(el){
    if (!el) return;
    const top = window.scrollY + el.getBoundingClientRect().top - navOffset();
    window.scrollTo({ top, behavior: "smooth" });
  }

  function clearNeeds(){
    if (!form) return;

    form.querySelectorAll('input[name="need"]').forEach((c) => { c.checked = false; });

    const otherInput = form.querySelector('input[name="otherText"]');
    if (otherInput) otherInput.value = "";

    const otherCheck = form.querySelector('input[name="need"][value="Outro"]');
    otherCheck?.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function setNeed(value, checked){
    if (!form) return;
    const el = form.querySelector(`input[name="need"][value="${CSS.escape(value)}"]`);
    if (el) {
      el.checked = !!checked;
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  function setGoal(text){
    if (!form) return;
    const goal = form.querySelector('input[name="goal"]');
    if (goal) goal.value = text || "";
  }

  function setMicrocopy(kind, label){
    if (!note) return;

    if (kind === "personalizado") {
      note.textContent = "Me conta seu momento e o que você quer construir. Eu desenho o caminho com você.";
    } else if (kind === "recomendacao") {
      note.textContent = "Você selecionou: Recomendação. Agora me conta 3 coisas rápidas pra eu te orientar.";
    } else {
      note.textContent = `Você selecionou: ${label}. Agora me conta 3 coisas rápidas pra eu te orientar.`;
    }
    note.classList.add("is-visible");
  }

  function applySelection(kind){
    if (!contact || !form) return;

    if (kind === "personalizado") {
      clearNeeds();
      setMicrocopy("personalizado");
      smoothScrollTo(contact);
      return;
    }

    const cfg = MAP[kind];
    if (!cfg) return;

    clearNeeds();
    setNeed(cfg.checkboxValue, true);
    setMicrocopy("marcado", cfg.label);
    smoothScrollTo(contact);
  }

  function openCard(card){
    if (!card || card.classList.contains("is-flipped")) return;
    card.classList.add("is-flipped");
  }

  function closeCard(card){
    if (!card) return;
    card.classList.remove("is-flipped");
  }

let __lastPointerUp = 0;

pathCards.forEach((card) => {
  const asEl = (t) => (t && t.nodeType === 1 ? t : t?.parentElement);
  const closest = (t, sel) => {
    const el = asEl(t);
    return el ? el.closest(sel) : null;
  };

  const isInteractiveTarget = (t) =>
    !!closest(
      t,
      "button, a, input, textarea, select, label, [role='button'], .path-card__backBtn, [data-select], [data-reco-open]"
    );

  const closeFromEvent = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const el = asEl(e.target);
    el?.blur?.();
    closeCard(card);
  };

  card.addEventListener(
    "pointerup",
    (e) => {
      if (!isTouch) return;
      if (e.pointerType !== "touch") return;

      __lastPointerUp = Date.now();

      if (closest(e.target, ".path-card__backBtn")) return closeFromEvent(e);

      if (isInteractiveTarget(e.target)) return;

      if (!card.classList.contains("is-flipped")) openCard(card);
      else closeCard(card);
    },
    true
  );

  card.addEventListener(
    "click",
    (e) => {
      if (!isTouch) return;
      if (Date.now() - __lastPointerUp < 350) return;

      if (closest(e.target, ".path-card__backBtn")) return closeFromEvent(e);
      if (isInteractiveTarget(e.target)) return;

      e.preventDefault();
      e.stopPropagation();

      if (!card.classList.contains("is-flipped")) openCard(card);
      else closeCard(card);
    },
    true
  );

  card.querySelectorAll(".path-card__backBtn").forEach((btn) => {
    btn.addEventListener("pointerup", closeFromEvent, true);
    btn.addEventListener("click", closeFromEvent, true);
    btn.addEventListener("touchend", closeFromEvent, { passive: false });
  });
});

  section.addEventListener("click", (e) => {
    const btn = e.target?.closest?.(".path-card__backBtn");
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const card = btn.closest(".js-path-card");
    closeCard(card);
    btn.blur();
  }, true);

  
  section.querySelectorAll("[data-select]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      btn.blur();

      const kind = btn.getAttribute("data-select");
      applySelection(kind);

      const card = btn.closest(".js-path-card");
      openCard(card);
    }, true);
  });

  
  function updateNav(){
    if (!track || !btnPrev || !btnNext) return;
    const max = track.scrollWidth - track.clientWidth - 2;
    btnPrev.disabled = track.scrollLeft <= 2;
    btnNext.disabled = track.scrollLeft >= max;
  }

  function scrollByPage(dir){
    if (!track) return;
    const amount = Math.round(track.clientWidth * 0.92) * dir;
    track.scrollBy({ left: amount, behavior: "smooth" });
  }

  btnPrev?.addEventListener("click", () => scrollByPage(-1));
  btnNext?.addEventListener("click", () => scrollByPage(1));
  track?.addEventListener("scroll", updateNav, { passive: true });
  window.addEventListener("resize", updateNav);
  updateNav();

  
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-inview");
      io.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  const top = section.querySelector(".paths__top");
  if (top) io.observe(top);
  pathCards.forEach((c) => io.observe(c));

  
  const modal = document.getElementById("recoModal");
  const recoForm = document.getElementById("recoForm");
  const openBtns = section.querySelectorAll("[data-reco-open]");
  const closeBtns = modal ? modal.querySelectorAll("[data-reco-close]") : [];

  function openModal(){
    if (!modal) return;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("reco-open");
    const first = modal.querySelector('input[type="checkbox"]');
    first?.focus();
  }

  function closeModal(){
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("reco-open");
    if (document.activeElement && modal.contains(document.activeElement)) document.activeElement.blur();
  }

  openBtns.forEach((b) => b.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    b.blur();

    openModal();

    const card = b.closest(".js-path-card");
    openCard(card);
  }, true));

  closeBtns.forEach((b) => {
    const handler = (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeModal();
    };
    b.addEventListener("click", handler, true);
    b.addEventListener("pointerup", handler, true);
    b.addEventListener("touchend", handler, { passive:false, capture:true });
  });

  modal?.addEventListener("click", (e) => {
    if (e.target && e.target.matches("[data-reco-close], .paths-modal__overlay")) {
      e.preventDefault();
      e.stopPropagation();
      closeModal();
    }
  }, true);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  recoForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form) return;

    const obj = recoForm.querySelector('input[name="recoObjective"]:checked')?.value;
    const assets = [...recoForm.querySelectorAll('input[name="recoAssets"]:checked')]
      .map((i) => i.value);

    if (!obj || assets.length === 0) return;

    clearNeeds();

    const assetsText = assets.join(" + ");
    setGoal(`Quero recomendação: Objetivo: ${obj}. Tenho: ${assetsText}.`);

    setMicrocopy("recomendacao");

    closeModal();
    smoothScrollTo(contact);
  });

})();

(function () {
  const selects = document.querySelectorAll(".select[data-select]");

  selects.forEach((select) => {
    const btn = select.querySelector(".select__btn");
    const valueEl = select.querySelector("[data-select-value]");
    const options = select.querySelectorAll(".select__option");
    const hidden = document.getElementById("budgetHidden");

    if (!btn || !valueEl || !options.length) return;

    function close() {
      select.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
    }

    btn.addEventListener("click", () => {
      const isOpen = select.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    options.forEach((opt) => {
      opt.addEventListener("click", () => {
        options.forEach(o => o.classList.remove("is-selected"));
        opt.classList.add("is-selected");

        const v = opt.getAttribute("data-value") || opt.textContent.trim();
        valueEl.textContent = v;
        if (hidden) hidden.value = v;

        close();
      });
    });

    document.addEventListener("click", (e) => {
      if (!select.contains(e.target)) close();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
  });
})();

(function forceClosePathCards(){
  function findCloseButton(event){
    const path = event.composedPath ? event.composedPath() : [];
    for (const item of path) {
      if (item && item.classList && item.classList.contains('path-card__backBtn')) return item;
    }
    const target = event.target && event.target.nodeType === 1 ? event.target : event.target?.parentElement;
    return target?.closest?.('.path-card__backBtn') || null;
  }
  function close(btn, event){
    const card = btn && btn.closest && btn.closest('.js-path-card');
    if (!card) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.stopImmediatePropagation) event.stopImmediatePropagation();
    card.classList.remove('is-flipped');
    btn.blur && btn.blur();
    if (document.activeElement && card.contains(document.activeElement)) {
      document.activeElement.blur && document.activeElement.blur();
    }
  }
  ['touchstart','touchend','pointerdown','pointerup','click'].forEach(function(type){
    document.addEventListener(type, function(event){
      const btn = findCloseButton(event);
      if (btn) close(btn, event);
    }, {capture:true, passive:false});
  });
})();
