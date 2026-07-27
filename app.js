const navItems = document.querySelectorAll(".nav-item");
const pages = document.querySelectorAll(".page");
const toast = document.getElementById("toast");
let rxPreviewReturnPage = "rx-success";

if ("scrollRestoration" in history) history.scrollRestoration = "manual";

function hashTarget() {
  return decodeURIComponent(window.location.hash.replace(/^#/, ""));
}

function showPage(target, options = {}) {
  const page = document.getElementById(target);
  if (!page) return;
  if (!options.skipHashUpdate && hashTarget() !== target) {
    history.replaceState(null, "", `#${target}`);
  }
  pages.forEach((item) => item.classList.toggle("active", item.id === target));
  navItems.forEach((item) => item.classList.toggle("active", item.dataset.page === target));
  const chatBody = page.querySelector(".chat-body");
  if (chatBody && /^(rx-(consulting|audit|success|success-view-only|fail)|ai-(progress|success|fail))$/.test(target)) {
    window.setTimeout(() => {
      chatBody.scrollTop = chatBody.scrollHeight;
    }, 0);
  }
  resetScroll(options.instant);
}

function resetScroll(instant = false) {
  const behavior = instant ? "auto" : "smooth";
  window.scrollTo({ left: 0, top: 0, behavior });
  document.documentElement.scrollLeft = 0;
  document.body.scrollLeft = 0;
  window.setTimeout(() => {
    window.scrollTo({ left: 0, top: 0, behavior: "auto" });
    document.documentElement.scrollLeft = 0;
    document.body.scrollLeft = 0;
  }, 50);
}

function say(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(say.timer);
  say.timer = setTimeout(() => toast.classList.remove("show"), 1600);
}

document.addEventListener("click", (event) => {
  const nav = event.target.closest(".nav-item");
  if (nav) showPage(nav.dataset.page);

  const goto = event.target.closest("[data-goto]");
  if (goto) {
    if (goto.dataset.goto === "rx-preview") {
      rxPreviewReturnPage = document.querySelector(".page.active")?.id || "rx-success";
    }
    showPage(goto.dataset.goto);
  }

  const action = event.target.closest("[data-action]");
  if (action?.dataset.action === "toast") say(action.dataset.message || "演示动作");
  if (action?.dataset.action === "payBlocked") {
    say("处方状态已变化，需先回到医生开方中");
    setTimeout(() => showPage("order-detail-consulting"), 900);
  }
  if (action?.dataset.action === "rxPreviewBack") showPage(rxPreviewReturnPage);
});

document.addEventListener("click", (event) => {
  const chip = event.target.closest(".form-section .chips .chip");
  if (!chip) return;
  const chips = chip.closest(".chips");
  chips?.querySelectorAll(".chip").forEach((item) => item.classList.remove("active"));
  chip.classList.add("active");
  const tip = chip.closest(".form-section")?.querySelector(".diagnosis-tip");
  if (tip) tip.textContent = chip.dataset.diagMsg || "";
});

document.addEventListener("click", (event) => {
  const template = event.target.closest(".template");
  if (!template) return;
  const section = template.closest(".form-section");
  section?.querySelectorAll(".template").forEach((item) => item.classList.remove("active"));
  template.classList.add("active");
});

document.addEventListener("click", (event) => {
  const tab = event.target.closest(".status-tab");
  if (!tab) return;
  const panel = tab.closest(".panel-layout");
  panel?.querySelectorAll(".status-tab").forEach((item) => item.classList.remove("active"));
  tab.classList.add("active");
  const stateText = panel?.querySelector("#eduStateText");
  if (stateText) stateText.textContent = tab.dataset.state || tab.textContent.trim();
});

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-step-active]");
  if (!button) return;
  const active = Number(button.dataset.stepActive);
  const state = button.dataset.stepState || button.textContent.trim();
  button.parentElement?.querySelectorAll("button").forEach((item) => item.classList.remove("active"));
  button.classList.add("active");
  const stateText = document.getElementById("stepStateText");
  const steps = document.querySelectorAll("#interactiveStepper span");
  if (stateText) stateText.textContent = state;
  steps.forEach((step, index) => {
    step.classList.toggle("done", index < active);
    step.classList.toggle("current", index === active && active < steps.length);
  });
});

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-edu-state]");
  if (!button) return;
  const state = button.dataset.eduState;
  button.parentElement?.querySelectorAll("button").forEach((item) => item.classList.remove("active"));
  button.classList.add("active");
  const stateText = document.getElementById("eduStateText");
  const statuses = document.querySelectorAll("#edu-rx-panel .edu-status");
  if (stateText) stateText.textContent = state;
  statuses.forEach((status) => {
    status.textContent = state;
  });
});

window.addEventListener("hashchange", () => {
  const target = hashTarget();
  if (target) showPage(target, { skipHashUpdate: true });
});

window.addEventListener("load", () => {
  const target = hashTarget();
  const initial = document.getElementById(target) ? target : "flow-overview";
  showPage(initial, { skipHashUpdate: true, instant: true });
});
