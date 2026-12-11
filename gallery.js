const projects = [
  {
    title: "Point of Sale",
    category: "Retail associate experience",
    cover: "./assets/point-of-sale.webp",
    description: "A point-of-sale web app that helps store associates make personalized recommendations and manage checkout in the same workspace.",
    caseDetails: "point-of-sale",
    demoSource: "./assets/point-of-sale-demo.enc?v=3"
  },
  {
    title: "Clienteling Agent",
    category: "Retail Gen-AI clienteling experience",
    cover: "./assets/clienteling-agent.webp",
    description: "A workspace for retail associates to manage client lists and follow-up tasks. Its generative AI clienteling agent uses client context to help associates draft more relevant outreach in less time.",
    caseDetails: "clienteling-agent",
    demoSource: "./assets/clienteling-agent-demo.enc"
  },
  {
    title: "Self-Checkout",
    category: "Retail kiosk experience",
    cover: "./assets/self-checkout.webp",
    description: "An in-store checkout experience that guides shoppers from their first scan through payment and receipt selection.",
    caseDetails: "self-checkout",
    demoSource: "./assets/self-checkout-demo.enc"
  },
  {
    title: "Eat Well",
    category: "Nutrition & grocery shopping · iOS prototype",
    cover: "./assets/eat-well.avif",
    description: "An iOS concept that helps people with dietary restrictions look up nutrition information, scan grocery products, and build personalized shopping lists.",
    caseDetails: "eat-well"
  },
  {
    title: "Partner Portal",
    category: "Enterprise web experience",
    cover: "./assets/partner-portal.webp?v=2",
    detailImage: "./assets/partner-portal-full.webp?v=2",
    description: "A website redesign for Manhattan’s Partner Portal that brings tier performance, quick actions, program updates, and upcoming events into one dashboard."
  },
  {
    title: "Developer Hub",
    category: "Developer documentation & API discovery",
    cover: "./assets/developer-hub.webp",
    description: "A documentation hub for developers, with quick access to tutorials, integration guides, featured APIs, and AI Assist."
  }
];

const work = document.querySelector(".work");
const gallery = document.querySelector(".gallery");
const stage = document.querySelector(".gallery-stage");
const cardContainer = document.querySelector(".cards");
const featured = document.querySelector(".featured-project");
const caption = document.querySelector(".project-caption");
const count = document.querySelector(".project-count");
const title = document.querySelector(".project-name");
const meta = document.querySelector(".project-meta");
const pagination = document.querySelector(".project-pagination");
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");
const viewCase = document.querySelector(".view-case");
const projectList = document.querySelector(".project-list");
const dialog = document.querySelector(".case-dialog");
const caseDetails = dialog.querySelector(".case-details");
const caseStories = caseDetails.querySelectorAll("[data-case-details]");
const demoSection = dialog.querySelector(".private-demo");
const demoForm = demoSection.querySelector(".private-demo-form");
const demoPassword = demoForm.querySelector("input");
const demoButton = demoForm.querySelector("button");
const demoStatus = demoForm.querySelector("[role='status']");
const demoVideo = demoSection.querySelector("video");
let demoSource;
let demoRequest;
let demoUrl;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const projectCount = projects.length;
const anglePerProject = 2 * Math.PI / projectCount;
const orbitDepth = .375;
const thumbnailSizingDepth = .22;
const degrees = 180 / Math.PI;
const formatNumber = number => String(number).padStart(2, "0");
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const wrap = index => ((index % projectCount) + projectCount) % projectCount;
let position = 0;
let target = position;
let selected = -1;
let frame = 0;
let lastTime = 0;
let wheelTimer;
let drag;
let suppressClick = false;
let parallax = { x: 0, y: 0 };
let desiredParallax = { x: 0, y: 0 };
let layout;

function createCover(project) {
  const image = new Image();
  image.src = project.cover;
  image.alt = "";
  image.draggable = false;
  image.className = "project-artwork";
  return image;
}

const cards = projects.map((project, index) => {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "card";
  card.setAttribute("aria-label", "Show " + project.title);
  const cover = createCover(project);
  card.append(cover);
  card.addEventListener("click", () => selectProject(index));
  cardContainer.append(card);

  const preview = cover.cloneNode(true);
  featured.append(preview);

  const marker = document.createElement("button");
  marker.type = "button";
  marker.setAttribute("aria-label", "Select " + project.title);
  marker.addEventListener("click", () => selectProject(index));
  pagination.append(marker);

  const indexButton = document.createElement("button");
  indexButton.type = "button";
  const indexCover = createCover(project);
  indexCover.loading = "lazy";
  const indexName = document.createElement("span");
  indexName.className = "index-name";
  indexName.textContent = project.title;
  const indexMeta = document.createElement("span");
  indexMeta.className = "index-meta";
  indexMeta.textContent = project.category;
  indexButton.append(indexCover, indexName, indexMeta);
  indexButton.addEventListener("click", () => openCase(index));
  projectList.append(indexButton);

  return { card, marker, preview };
});

function measure() {
  const width = work.clientWidth;
  const height = gallery.clientHeight;
  if (!width || !height) return;
  const stageWidth = stage.clientWidth;
  const compact = width <= 720;
  const baseThumbnailWidth = clamp(width * (compact ? .14 : .105), 48, 142);
  const baseRadiusX = width * .395;
  const baseRadiusY = clamp(height * .255, 116, 215);
  const scale = compact ? 1 : stageWidth / (baseRadiusX * 2 + baseThumbnailWidth);
  const thumbnailWidth = baseThumbnailWidth * scale;
  const radiusX = baseRadiusX * scale;
  const rearHalfHeight = baseThumbnailWidth / (3.02 * (1 + thumbnailSizingDepth));
  const originalFeaturedWidth = Math.min(width * (compact ? .55 : .36), 520, (baseRadiusY - rearHalfHeight - 12) * 3.02) * scale;
  const captionSpace = 154;
  const topSpace = 16;
  const featuredWidth = Math.min(
    originalFeaturedWidth * 4,
    stageWidth - (compact ? 16 : 0),
    (height - captionSpace - topSpace) * 16 / 9
  ) * .9;
  const featuredHalfHeight = featuredWidth * 9 / 32;
  const centerY = Math.min(height / 2, height - featuredHalfHeight - captionSpace);
  layout = { centerX: stageWidth / 2, centerY, radiusX };
  gallery.style.setProperty("--thumbnail-width", thumbnailWidth + "px");
  gallery.style.setProperty("--featured-width", featuredWidth + "px");
  gallery.style.setProperty("--orbit-top", centerY + "px");
  work.style.setProperty("--caption-top", centerY + featuredHalfHeight + 26 + "px");
  draw();
}

function updateSelection(index) {
  if (selected === index) return;
  const project = projects[index];
  selected = index;
  count.textContent = formatNumber(index + 1) + " / " + formatNumber(projectCount);
  title.textContent = project.title;
  meta.textContent = project.category;
  const caseLabel = "View case for " + project.title;
  viewCase.setAttribute("aria-label", caseLabel);
  featured.setAttribute("aria-label", "Open " + project.title + " case study");
  cards.forEach(({ marker, card, preview }, cardIndex) => {
    const current = cardIndex === index;
    preview.classList.toggle("is-current", current);
    card.tabIndex = current ? -1 : 0;
    if (current) {
      marker.setAttribute("aria-current", "true");
      card.setAttribute("aria-current", "true");
    } else {
      marker.removeAttribute("aria-current");
      card.removeAttribute("aria-current");
    }
  });
}

function draw() {
  if (!layout) return;
  const { centerX, centerY, radiusX } = layout;
  const radius = radiusX * Math.sqrt(1 - orbitDepth ** 2);
  const yaw = parallax.x;
  const pitch = parallax.y;

  cards.forEach(({ card }, index) => {
    // Project a horizontal ring from a level camera, with a small pointer-driven tilt.
    const angle = (index - position) * anglePerProject + yaw;
    const forward = Math.cos(angle);
    const side = Math.sin(angle);
    const depth = forward * Math.cos(pitch);
    const distance = 1 - depth * orbitDepth;
    const scale = 1 / distance;
    const x = centerX + radius * side * scale;
    const y = centerY + radius * forward * Math.sin(pitch) * scale;
    const viewingAngle = Math.atan2(side * orbitDepth, distance);
    const facingAngle = (angle - viewingAngle) * degrees;
    card.style.transform = "translate3d(" + x + "px," + y + "px,0) perspective(600px) " +
      "rotateY(" + facingAngle + "deg) rotateX(" + (-pitch * forward * degrees) + "deg) scale(" + scale + ")";
    card.style.zIndex = Math.round(50 + depth * 26);
    card.style.setProperty("--thumbnail-light", .93 + depth * .07);
  });

  caption.style.opacity = 1 - Math.abs(position - Math.round(position)) * .45;
}

function animate(time) {
  frame = 0;
  const elapsed = lastTime ? Math.min(time - lastTime, 40) : 16;
  lastTime = time;
  const ease = reduceMotion.matches ? 1 : 1 - Math.exp(-elapsed / (drag?.active ? 37 : 77));
  position += (target - position) * ease;
  parallax.x += (desiredParallax.x - parallax.x) * ease;
  parallax.y += (desiredParallax.y - parallax.y) * ease;

  const moving = Math.abs(target - position) > .002 ||
    Math.abs(desiredParallax.x - parallax.x) > .001 ||
    Math.abs(desiredParallax.y - parallax.y) > .001;
  if (!moving) {
    position = target;
    parallax = { ...desiredParallax };
  }
  updateSelection(wrap(Math.round(position)));
  draw();
  if (moving) requestFrame();
  else lastTime = 0;
}

function requestFrame() {
  if (!frame) frame = requestAnimationFrame(animate);
}

function selectProject(index) {
  const current = Math.round(target);
  const forward = wrap(index - current);
  const distance = forward > projectCount / 2 ? forward - projectCount : forward;
  turnTo(current + distance);
}

function turnTo(destination) {
  clearTimeout(wheelTimer);
  target = destination;
  requestFrame();
}

function openCase(index) {
  const project = projects[index];
  dialog.querySelector(".case-category").textContent = project.category;
  dialog.querySelector("#case-title").textContent = project.title;
  dialog.querySelector(".case-description").textContent = project.description;
  caseDetails.hidden = !project.caseDetails;
  for (const story of caseStories) {
    story.hidden = story.dataset.caseDetails !== project.caseDetails;
  }
  demoSource = project.demoSource;
  demoSection.hidden = !demoSource;
  const image = dialog.querySelector(".case-image");
  image.src = project.detailImage ?? project.cover;
  image.hidden = false;
  image.alt = project.title + " interface";
  dialog.classList.remove("is-expanded");
  dialog.showModal();
  dialog.scrollTop = 0;
}

previous.addEventListener("click", () => turnTo(Math.round(target) - 1));
next.addEventListener("click", () => turnTo(Math.round(target) + 1));
featured.addEventListener("click", () => openCase(selected));
viewCase.addEventListener("click", () => openCase(selected));
dialog.addEventListener("scroll", () => {
  if (dialog.open && dialog.scrollTop > 0) {
    dialog.classList.add("is-expanded");
  }
}, { passive: true });
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => {
  for (const video of caseDetails.querySelectorAll(".case-study-media video")) video.pause();
  demoRequest?.abort();
  demoForm.reset();
  demoForm.hidden = false;
  demoButton.disabled = false;
  demoStatus.textContent = "";
  if (demoUrl) {
    demoVideo.pause();
    demoVideo.hidden = true;
    demoVideo.removeAttribute("src");
    demoVideo.load();
    URL.revokeObjectURL(demoUrl);
    demoUrl = undefined;
  }
});

demoForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (demoButton.disabled || !demoSource) return;
  const request = new AbortController();
  demoRequest = request;
  const password = demoPassword.value;
  demoButton.disabled = true;
  demoStatus.textContent = "Unlocking…";

  try {
    const response = await fetch(demoSource, { signal: request.signal });
    if (!response.ok) throw new Error("Could not load encrypted video");
    // The file stores a 16-byte salt and 12-byte IV before the authenticated ciphertext.
    const payload = await response.arrayBuffer();
    const material = await crypto.subtle.importKey(
      "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]
    );
    const key = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: payload.slice(0, 16), iterations: 600_000, hash: "SHA-256" },
      material, { name: "AES-GCM", length: 256 }, false, ["decrypt"]
    );
    const video = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: payload.slice(16, 28) }, key, payload.slice(28)
    );
    if (request.signal.aborted || !dialog.open) return;
    demoUrl = URL.createObjectURL(new Blob([video], { type: "video/mp4" }));
    demoVideo.src = demoUrl;
    demoVideo.hidden = false;
    demoForm.reset();
    demoStatus.textContent = "";
    demoForm.hidden = true;
    demoVideo.focus();
  } catch (error) {
    if (!request.signal.aborted) {
      demoStatus.textContent = error.name === "OperationError"
        ? "Incorrect password. Please try again."
        : "The video could not be loaded. Please try again.";
      demoPassword.focus();
    }
  } finally {
    if (demoRequest === request) {
      demoButton.disabled = false;
      demoRequest = undefined;
    }
  }
});

gallery.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0) return;
  clearTimeout(wheelTimer);
  drag = { id: event.pointerId, x: event.clientX, position: target, active: false, time: event.timeStamp };
});

gallery.addEventListener("pointermove", event => {
  if (drag?.id === event.pointerId) {
    const distance = event.clientX - drag.x;
    if (!drag.active && Math.abs(distance) > 5) {
      drag.active = true;
      gallery.setPointerCapture(event.pointerId);
      gallery.classList.add("dragging");
      desiredParallax = { x: 0, y: 0 };
    }
    if (drag.active) {
      const travel = clamp(gallery.clientWidth * .76, 285, 900);
      target = drag.position - distance * projectCount / travel;
      requestFrame();
    }
    return;
  }
  if (event.pointerType !== "mouse" || reduceMotion.matches) return;
  const bounds = gallery.getBoundingClientRect();
  desiredParallax = {
    x: (event.clientX / bounds.width - .5) * .12,
    y: ((event.clientY - bounds.top) / bounds.height - .5) * .24
  };
  requestFrame();
});

function endDrag(event) {
  if (drag?.id !== event.pointerId) return;
  if (drag.active) {
    const elapsed = Math.max(1, event.timeStamp - drag.time);
    const momentum = event.type === "pointerup" && !reduceMotion.matches
      ? clamp((target - drag.position) / elapsed * 85, -.32, .32)
      : 0;
    turnTo(Math.round(target + momentum));
    gallery.classList.remove("dragging");
    suppressClick = true;
    setTimeout(() => { suppressClick = false; }, 0);
  }
  drag = null;
}

window.addEventListener("pointerup", endDrag);
window.addEventListener("pointercancel", endDrag);
gallery.addEventListener("lostpointercapture", event => {
  if (event.target === gallery) endDrag(event);
});
gallery.addEventListener("pointerleave", () => {
  desiredParallax = { x: 0, y: 0 };
  requestFrame();
});
gallery.addEventListener("click", event => {
  if (!suppressClick) return;
  event.preventDefault();
  event.stopPropagation();
}, true);

work.addEventListener("wheel", event => {
  if (event.ctrlKey || drag?.active) return;
  const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
  if (!delta) return;
  event.preventDefault();
  const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 120 : 1;
  target += clamp(delta * units / 112, -1, 1);
  requestFrame();
  clearTimeout(wheelTimer);
  wheelTimer = setTimeout(() => turnTo(Math.round(target)), 165);
}, { passive: false });

work.addEventListener("keydown", event => {
  const directions = { ArrowLeft: -1, ArrowRight: 1 };
  if (event.key in directions) {
    event.preventDefault();
    turnTo(Math.round(target) + directions[event.key]);
  } else if (event.key === "Home" || event.key === "End") {
    event.preventDefault();
    selectProject(event.key === "Home" ? 0 : projectCount - 1);
  }
});

const pages = [work, document.querySelector("#index"), document.querySelector("#information")];
const header = document.querySelector(".site-header");
const navigation = document.querySelectorAll(".navigation a");
function updateHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 0);
}

function showPage() {
  const page = pages.find(section => "#" + section.id === location.hash) ?? work;
  pages.forEach(section => { section.hidden = section !== page; });
  navigation.forEach(link => {
    if (link.hash === "#" + page.id) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  if (page === work) measure();
  window.scrollTo(0, 0);
  updateHeader();
}

window.addEventListener("hashchange", showPage);
window.addEventListener("scroll", updateHeader, { passive: true });
new ResizeObserver(measure).observe(gallery);
updateSelection(Math.round(position));
showPage();
