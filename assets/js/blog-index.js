(() => {
  const cards = [...document.querySelectorAll(".post-card")];
  const buttons = [...document.querySelectorAll("[data-filter]")];
  const search = document.querySelector("#post-search");
  const empty = document.querySelector(".empty-state");
  let active = "all";

  const update = () => {
    const q = (search?.value || "").trim().toLowerCase();
    let count = 0;
    cards.forEach(card => {
      const ok = (active === "all" || card.dataset.category === active) && (!q || (card.dataset.search || "").includes(q));
      card.hidden = !ok;
      if (ok) count++;
    });
    if (empty) empty.hidden = count > 0;
  };

  buttons.forEach(button => button.addEventListener("click", () => {
    active = button.dataset.filter || "all";
    buttons.forEach(b => {
      const selected = b === button;
      b.classList.toggle("is-active", selected);
      b.setAttribute("aria-pressed", String(selected));
    });
    update();
  }));

  search?.addEventListener("input", update);
  document.addEventListener("keydown", e => {
    if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) {
      e.preventDefault();
      search?.focus();
    }
    if (e.key === "Escape" && document.activeElement === search) {
      search.value = "";
      search.blur();
      update();
    }
  });

  // Modal reader for articles on index page
  let overlay = null;
  let readerPanel = null;
  let readerTitle = null;
  let readerKicker = null;
  let readerSource = null;
  let readerBody = null;
  let closeBtn = null;
  const postCache = new Map();

  const escapeHTML = str => String(str ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);

  const inlineMarkdown = (source) => {
    let html = escapeHTML(source);
    html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)(?:\s+&quot;[^&]*&quot;)?\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/__([^_]+)__/g, "<strong>$1</strong>")
      .replace(/~~([^~]+)~~/g, "<del>$1</del>")
      .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>")
      .replace(/(^|[^_])_([^_\n]+)_(?!_)/g, "$1<em>$2</em>");
    return html;
  };

  const renderMarkdown = (source, title) => {
    const lines = String(source ?? "").replace(/^\uFEFF/, "").split(/\r?\n/);
    const front = lines.join("\n").match(/^---\s*\n[\s\S]*?\n---\s*(?:\n|$)/);
    if (front) {
      const count = front[0].split("\n").length - 1;
      lines.splice(0, count);
    }
    const out = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim() || line.trim() === '#') { i += 1; continue; }

      if (/^\s{0,3}```/.test(line)) {
        i += 1;
        const code = [];
        while (i < lines.length && !/^\s{0,3}```/.test(lines[i])) code.push(lines[i++]);
        if (i < lines.length) i += 1;
        out.push(`<pre><code>${escapeHTML(code.join("\n"))}</code></pre>`);
        continue;
      }

      const heading = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
      if (heading) {
        i += 1;
        const level = heading[1].length;
        out.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`);
        continue;
      }

      if (/^\s{0,3}([-*_]\s*){3,}$/.test(line)) { out.push("<hr>"); i += 1; continue; }

      if (/^\s{0,3}>/.test(line)) {
        const quote = [];
        while (i < lines.length && /^\s{0,3}>/.test(lines[i])) quote.push(lines[i++].replace(/^\s{0,3}>\s?/, ""));
        out.push(`<blockquote>${quote.map(part => `<p>${inlineMarkdown(part)}</p>`).join("")}</blockquote>`);
        continue;
      }

      const listMatch = line.match(/^\s{0,3}([-*+]\s+|\d+\.\s+)/);
      if (listMatch) {
        const ordered = /^\s{0,3}\d+\./.test(line);
        const tag = ordered ? "ol" : "ul";
        const items = [];
        while (i < lines.length) {
          const item = lines[i].match(/^\s{0,3}(?:[-*+]\s+|\d+\.\s+)(.+)$/);
          if (!item || /^\s{0,3}\d+\./.test(lines[i]) !== ordered) break;
          items.push(`<li>${inlineMarkdown(item[1])}</li>`);
          i += 1;
        }
        out.push(`<${tag}>${items.join("")}</${tag}>`);
        continue;
      }

      const para = [];
      while (i < lines.length && lines[i].trim() && !/^(\s{0,3}#{1,6}\s|\s{0,3}```|\s{0,3}>\s?|\s{0,3}([-*_]\s*){3,}$|\s{0,3}[-*+]\s+|\s{0,3}\d+\.\s+)/.test(lines[i])) {
        para.push(lines[i++]);
      }
      if (para.length) out.push(`<p>${inlineMarkdown(para.join(" "))}</p>`);
    }
    return out.join("");
  };

  const ensureOverlay = () => {
    if (overlay) return;
    overlay = document.createElement("section");
    overlay.className = "blog-reader-overlay";
    overlay.id = "blog-reader-overlay";
    overlay.hidden = true;
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = `
      <div class="blog-reader-panel" role="dialog" aria-modal="true" aria-labelledby="blog-reader-title" tabindex="-1">
        <header class="blog-reader-header">
          <div class="blog-reader-title-block">
            <p class="blog-reader-kicker"><span class="blog-reader-live-dot" style="display:inline-block;width:6px;height:6px;border-radius:50%;background:#10b981;"></span><span data-reader-kicker>FIELD NOTE</span></p>
            <h2 id="blog-reader-title" data-reader-title>Field note</h2>
          </div>
          <div class="blog-reader-actions">
            <a class="blog-reader-source" data-reader-source href="#" target="_blank" rel="noopener">OPEN FULL PAGE ↗</a>
            <button class="blog-reader-close" type="button" aria-label="Close article" title="Close article"><svg viewBox="0 0 24 24" aria-hidden="true" style="width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2;"><path d="M6 6L18 18M18 6L6 18"/></svg></button>
          </div>
        </header>
        <div class="blog-reader-scroll"><article class="blog-reader-body readme-body" data-reader-body style="font-size:15px;line-height:1.85;"></article></div>
        <footer class="blog-reader-footer"><span>ORIGINAL WRITING / RAFIUL HASAN SHAFIN</span><span>ENGINEERING NOTES <b>↗</b></span></footer>
      </div>`;
    document.body.appendChild(overlay);

    readerPanel = overlay.querySelector(".blog-reader-panel");
    readerTitle = overlay.querySelector("[data-reader-title]");
    readerKicker = overlay.querySelector("[data-reader-kicker]");
    readerSource = overlay.querySelector("[data-reader-source]");
    readerBody = overlay.querySelector("[data-reader-body]");
    closeBtn = overlay.querySelector(".blog-reader-close");

    closeBtn.addEventListener("click", closeReader);
    overlay.addEventListener("click", e => { if (e.target === overlay) closeReader(); });
    document.addEventListener("keydown", e => {
      if (!overlay.hidden && e.key === "Escape") closeReader();
    });
  };

  const closeReader = () => {
    if (!overlay || overlay.hidden) return;
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("case-overlay-open");
    setTimeout(() => { overlay.hidden = true; }, 260);
  };

  const openArticleModal = async (id, title, category, date) => {
    ensureOverlay();
    readerTitle.textContent = title;
    readerKicker.textContent = `FIELD NOTE / 0${id} — ${category} — ${date}`;
    readerSource.href = `/blogs/${id}/`;
    readerBody.innerHTML = '<p style="color:var(--muted);">Loading article content...</p>';
    
    overlay.hidden = false;
    overlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("case-overlay-open");
    void overlay.offsetWidth;
    requestAnimationFrame(() => {
      overlay.classList.add("is-open");
      closeBtn.focus({ preventScroll: true });
    });

    try {
      let rawText = postCache.get(id);
      if (!rawText) {
        const res = await fetch(`/blogs/Blog_Content/BC${id}.txt`);
        if (!res.ok) throw new Error('Could not fetch article file');
        rawText = await res.text();
        postCache.set(id, rawText);
      }
      readerBody.innerHTML = renderMarkdown(rawText, title);
    } catch (err) {
      readerBody.innerHTML = `<p style="color:var(--accent);">Could not load article: ${escapeHTML(err.message)}</p><p><a href="/blogs/${id}/" style="color:var(--accent);text-decoration:underline;">Click here to open the permanent article page ↗</a></p>`;
    }
  };

  // Wire up article links to open modal
  document.addEventListener("click", e => {
    const link = e.target.closest('a[href*="/blogs/"]');
    if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const href = link.getAttribute('href');
    const match = href.match(/\/blogs\/(\d+)\/?/);
    if (!match) return;
    const id = Number(match[1]);
    const card = link.closest('.post-card');
    const title = card?.querySelector('h2')?.textContent || `Field note ${id}`;
    const category = card?.dataset.category || 'Engineering';
    const date = card?.querySelector('.post-meta span:last-child')?.textContent || '';
    e.preventDefault();
    openArticleModal(id, title, category, date);
  });
})();
