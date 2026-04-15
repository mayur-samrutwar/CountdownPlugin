import { Plugin } from "obsidian";

export default class CountdownPlugin extends Plugin {
  intervalId?: number;

  async onload() {
    this.registerMarkdownPostProcessor((el) => {
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);

      let node: Node | null;

      const regex = /\{\{countdown:(.*?)\}\}/g;

      const textNodes: Text[] = [];

      while ((node = walk.nextNode())) {
        const text = node.nodeValue ?? "";
        if (text.includes("{{countdown:")) {
          textNodes.push(node as Text);
        }
      }

      textNodes.forEach((textNode) => {
        const raw = textNode.nodeValue ?? "";
        regex.lastIndex = 0;
        const matches = [...raw.matchAll(regex)];

        if (matches.length === 0) return;

        const frag = document.createDocumentFragment();

        let lastIndex = 0;

        matches.forEach((match) => {
          const fullMatch = match[0];
          const content = match[1];
          const start = match.index ?? 0;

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

        textNode.parentNode?.replaceChild(frag, textNode);
      });
    });

    this.intervalId = window.setInterval(() => {
      document.querySelectorAll(".countdown-inline").forEach((el) =>
        this.render(el as HTMLElement)
      );
    }, 60000);
  }

  render(el: HTMLElement) {
    const dateStr = el.getAttribute("data-date");
    const format = el.getAttribute("data-format") || "short";

    if (!dateStr) return;

    const now = new Date();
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

    const days = Math.floor(diff / 86400000);

    diff -= days * 86400000;

    const hours = Math.floor(diff / 3600000);

    diff -= hours * 3600000;

    const minutes = Math.floor(diff / 60000);

    let text = "";

    if (format === "full") {
      if (days) text += `${days} days `;
      if (hours) text += `${hours} hours `;
      if (minutes) text += `${minutes} minutes`;
    } else {
      if (days) text += `${days}d `;
      if (hours) text += `${hours}h `;
      if (minutes) text += `${minutes}m`;
    }

    el.textContent = text + " left";

    const hoursRemaining = (target.getTime() - now.getTime()) / 3600000;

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
    if (this.intervalId !== undefined) {
      clearInterval(this.intervalId);
    }
  }
}