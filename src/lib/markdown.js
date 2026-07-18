import { marked } from "marked";
import hljs from "highlight.js";
import katex from "katex";

// Custom renderer to format code blocks with copy button markup
const renderer = {
  code({ text: code, lang, escaped }) {
    let highlightCode = code;
    try {
      if (lang && hljs.getLanguage(lang)) {
        highlightCode = hljs.highlight(code, { language: lang }).value;
      } else {
        highlightCode = hljs.highlightAuto(code).value;
      }
    } catch (e) {
      console.error("Syntax highlighting error:", e);
    }

    return `
      <div class="code-block my-4 rounded-lg overflow-hidden border border-border">
        <div class="flex items-center justify-between px-4 py-1.5 bg-muted text-xs text-muted-foreground font-mono border-b border-border select-none">
          <span>${lang || "plaintext"}</span>
          <button class="copy-btn hover:text-foreground flex items-center gap-1 cursor-pointer transition-colors" data-code="${encodeURIComponent(code)}">
            <svg class="size-3.5 copy-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
            </svg>
            <span class="btn-text">Copy code</span>
          </button>
        </div>
        <pre class="p-4 overflow-x-auto bg-black text-sm font-mono"><code class="hljs ${lang}">${highlightCode}</code></pre>
      </div>
    `;
  }
};

marked.use({ renderer });

// Simple helper to parse math (LaTeX) using regex before markdown processing
// We support both $$ block math $$ and $ inline math $
function parseMath(text) {
  let parsedText = text;

  // Block math: $$ ... $$
  parsedText = parsedText.replace(/\$\$([\s\S]+?)\$\$/g, (match, math) => {
    try {
      return `<div class="math-block my-2 overflow-x-auto py-2">${katex.renderToString(math.trim(), { displayMode: true })}</div>`;
    } catch (e) {
      return match;
    }
  });

  // Inline math: $ ... $
  parsedText = parsedText.replace(/\$([^\$\n]+?)\$/g, (match, math) => {
    try {
      return `<span class="math-inline">${katex.renderToString(math.trim(), { displayMode: false })}</span>`;
    } catch (e) {
      return match;
    }
  });

  return parsedText;
}

export function parseMarkdown(text) {
  if (!text) return "";
  try {
    const mathText = parseMath(text);
    return marked.parse(mathText);
  } catch (error) {
    console.error("Failed to parse markdown:", error);
    return text;
  }
}
