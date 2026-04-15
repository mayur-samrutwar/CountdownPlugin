var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// main.ts
var main_exports = {};
__export(main_exports, {
  default: () => CountdownPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian = require("obsidian");
var CountdownPlugin = class extends import_obsidian.Plugin {
  async onload() {
    this.registerMarkdownPostProcessor((el) => {
      var _a;
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let node;
      const regex = /\{\{countdown:(.*?)\}\}/g;
      const textNodes = [];
      while (node = walk.nextNode()) {
        const text = (_a = node.nodeValue) != null ? _a : "";
        if (text.includes("{{countdown:")) {
          textNodes.push(node);
        }
      }
      textNodes.forEach((textNode) => {
        var _a2, _b;
        const raw = (_a2 = textNode.nodeValue) != null ? _a2 : "";
        regex.lastIndex = 0;
        const matches = [...raw.matchAll(regex)];
        if (matches.length === 0)
          return;
        const frag = document.createDocumentFragment();
        let lastIndex = 0;
        matches.forEach((match) => {
          var _a3;
          const fullMatch = match[0];
          const content = match[1];
          const start = (_a3 = match.index) != null ? _a3 : 0;
          const parts = content.split("|").map((x) => x.trim());
          const dateStr = parts[0];
          const format = parts[1] || "short";
          frag.appendChild(
            document.createTextNode(raw.substring(lastIndex, start))
          );
          const span = document.createElement("span");
          span.setAttribute("data-date", dateStr);
          span.setAttribute("data-format", format);
          span.classList.add("countdown-inline");
          frag.appendChild(span);
          this.render(span);
          lastIndex = start + fullMatch.length;
        });
        frag.appendChild(document.createTextNode(raw.substring(lastIndex)));
        (_b = textNode.parentNode) == null ? void 0 : _b.replaceChild(frag, textNode);
      });
    });
    this.intervalId = window.setInterval(() => {
      document.querySelectorAll(".countdown-inline").forEach(
        (el) => this.render(el)
      );
    }, 6e4);
  }
  render(el) {
    const dateStr = el.getAttribute("data-date");
    const format = el.getAttribute("data-format") || "short";
    if (!dateStr)
      return;
    const now = /* @__PURE__ */ new Date();
    const target = new Date(dateStr);
    if (Number.isNaN(target.getTime())) {
      el.textContent = "invalid date";
      return;
    }
    let diff = target.getTime() - now.getTime();
    if (diff <= 0) {
      el.textContent = "expired";
      el.style.color = "gray";
      el.removeAttribute("data-urgent");
      return;
    }
    const days = Math.floor(diff / 864e5);
    diff -= days * 864e5;
    const hours = Math.floor(diff / 36e5);
    diff -= hours * 36e5;
    const minutes = Math.floor(diff / 6e4);
    let text = "";
    if (format === "full") {
      if (days)
        text += `${days} days `;
      if (hours)
        text += `${hours} hours `;
      if (minutes)
        text += `${minutes} minutes`;
    } else {
      if (days)
        text += `${days}d `;
      if (hours)
        text += `${hours}h `;
      if (minutes)
        text += `${minutes}m`;
    }
    el.textContent = text + " left";
    const hoursRemaining = (target.getTime() - now.getTime()) / 36e5;
    if (hoursRemaining < 24) {
      el.style.color = "#ff4d4d";
      el.style.fontWeight = "600";
      el.setAttribute("data-urgent", "high");
    } else if (hoursRemaining < 72) {
      el.style.color = "#ff9900";
      el.style.fontWeight = "";
      el.setAttribute("data-urgent", "medium");
    } else {
      el.style.color = "";
      el.style.fontWeight = "";
      el.removeAttribute("data-urgent");
    }
  }
  onunload() {
    if (this.intervalId !== void 0) {
      clearInterval(this.intervalId);
    }
  }
};
