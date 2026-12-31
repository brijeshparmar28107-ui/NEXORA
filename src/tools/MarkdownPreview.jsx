import React, { useState, useCallback, useMemo, useRef, useEffect } from "react";
import {
    FileText,
    Copy,
    Check,
    Trash2,
    Download,
    Eye,
    Code2,
    Columns2,
    Sparkles,
    AlertCircle,
    CheckCircle2,
    Wand2,
    Hash,
    Type,
} from "lucide-react";
import { marked } from "marked";
import DOMPurify from "dompurify";

/* ------------------------------------------------------------------ */
/*  MARKDOWN CONFIG                                                    */
/* ------------------------------------------------------------------ */

marked.setOptions({
    gfm: true,
    breaks: true,
    headerIds: false,
    mangle: false,
});

/* ------------------------------------------------------------------ */
/*  SAMPLE MARKDOWN                                                    */
/* ------------------------------------------------------------------ */

const SAMPLE_MARKDOWN = `# Welcome to NEXORA Markdown Preview

This is a **live preview** of your Markdown. Edit on the left, see the result on the right.

## Features

- **Bold text** and *italic text*
- ~~Strikethrough~~ support
- [Links](https://example.com) and images
- Ordered and unordered lists
- Inline \`code\` and code blocks
- Blockquotes
- Tables
- Horizontal rules

### Code Block

\`\`\`javascript
function greet(name) {
  return \`Hello, \${name}!\`;
}
console.log(greet("NEXORA"));
\`\`\`

### Table

| Feature | Status |
|---------|--------|
| Headings | ✅ |
| Lists | ✅ |
| Tables | ✅ |
| Code Blocks | ✅ |

### Blockquote

> "The best way to predict the future is to invent it."
> — Alan Kay

---

### Ordered List

1. Write Markdown
2. Preview instantly
3. Copy or download

### Unordered List

- First item
- Second item
  - Nested item
  - Another nested item
- Third item

### Image

![NEXORA Logo](https://via.placeholder.com/150x50/7657F6/FFFFFF?text=NEXORA)

### Link

Visit [NEXORA](https://example.com) for more tools.
`;

/* ------------------------------------------------------------------ */
/*  HELPERS                                                            */
/* ------------------------------------------------------------------ */

function countWords(text) {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).filter(Boolean).length;
}

function renderMarkdownToSafeHtml(markdown) {
    if (!markdown.trim()) return "";

    try {
        const rawHtml = marked.parse(markdown);
        const cleanHtml = DOMPurify.sanitize(rawHtml, {
            USE_PROFILES: { html: true },
            ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
        });
        return cleanHtml;
    } catch (err) {
        console.error("Markdown render error:", err);
        return "<p>Error rendering Markdown.</p>";
    }
}

/* ------------------------------------------------------------------ */
/*  MAIN COMPONENT                                                     */
/* ------------------------------------------------------------------ */

export default function MarkdownPreview() {
    const [markdown, setMarkdown] = useState(SAMPLE_MARKDOWN);
    const [viewMode, setViewMode] = useState("split"); // "editor" | "preview" | "split"
    const [copiedMd, setCopiedMd] = useState(false);
    const [copiedHtml, setCopiedHtml] = useState(false);
    const [message, setMessage] = useState(null);

    const messageTimeoutRef = useRef(null);
    const previewRef = useRef(null);

    const showMessage = useCallback((type, text) => {
        if (messageTimeoutRef.current) clearTimeout(messageTimeoutRef.current);
        setMessage({ type, text });
        messageTimeoutRef.current = setTimeout(() => {
            setMessage(null);
            messageTimeoutRef.current = null;
        }, 2500);
    }, []);

    /* ---------------- Stats ---------------- */
    const stats = useMemo(() => {
        const words = countWords(markdown);
        const chars = markdown.length;
        const lines = markdown ? markdown.split("\n").length : 0;
        return { words, chars, lines };
    }, [markdown]);

    /* ---------------- Safe HTML ---------------- */
    const safeHtml = useMemo(() => renderMarkdownToSafeHtml(markdown), [markdown]);

    /* ---------------- Copy Markdown ---------------- */
    const handleCopyMarkdown = useCallback(async () => {
        if (!markdown.trim()) {
            showMessage("error", "Nothing to copy. Write some Markdown first.");
            return;
        }

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(markdown);
            } else {
                const textarea = document.createElement("textarea");
                textarea.value = markdown;
                textarea.style.position = "fixed";
                textarea.style.opacity = "0";
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand("copy");
                document.body.removeChild(textarea);
            }
            setCopiedMd(true);
            showMessage("success", "Markdown copied to clipboard!");
            setTimeout(() => setCopiedMd(false), 1800);
        } catch (err) {
            console.error(err);
            showMessage("error", "Failed to copy. Please try manually.");
        }
    }, [markdown, showMessage]);

    /* ---------------- Copy HTML ---------------- */
    const handleCopyHtml = useCallback(async () => {
        if (!safeHtml.trim()) {
            showMessage("error", "No HTML to copy. Write some Markdown first.");
            return;
        }

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(safeHtml);
            } else {
                const textarea = document.createElement("textarea");
                textarea.value = safeHtml;
                textarea.style.position = "fixed";
                textarea.style.opacity = "0";
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand("copy");
                document.body.removeChild(textarea);
            }
            setCopiedHtml(true);
            showMessage("success", "HTML copied to clipboard!");
            setTimeout(() => setCopiedHtml(false), 1800);
        } catch (err) {
            console.error(err);
            showMessage("error", "Failed to copy HTML. Please try manually.");
        }
    }, [safeHtml, showMessage]);

    /* ---------------- Download .md ---------------- */
    const handleDownloadMd = useCallback(() => {
        if (!markdown.trim()) {
            showMessage("error", "Nothing to download. Write some Markdown first.");
            return;
        }

        try {
            const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `nexora-markdown-${Date.now()}.md`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            showMessage("success", "Downloaded as .md file");
        } catch (err) {
            console.error(err);
            showMessage("error", "Failed to download. Please try again.");
        }
    }, [markdown, showMessage]);

    /* ---------------- Clear ---------------- */
    const handleClear = useCallback(() => {
        setMarkdown("");
        setCopiedMd(false);
        setCopiedHtml(false);
        showMessage("success", "Editor cleared");
    }, [showMessage]);

    /* ---------------- Load Sample ---------------- */
    const handleLoadSample = useCallback(() => {
        setMarkdown(SAMPLE_MARKDOWN);
        setCopiedMd(false);
        setCopiedHtml(false);
        showMessage("success", "Sample Markdown loaded");
    }, [showMessage]);

    /* ---------------- View mode buttons ---------------- */
    const viewModes = [
        { id: "editor", label: "Editor", icon: Code2 },
        { id: "split", label: "Split", icon: Columns2 },
        { id: "preview", label: "Preview", icon: Eye },
    ];

    return (
        <div className="w-full">
            {/* Header */}
            <div className="text-center mb-8 lg:mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#7657F6]/8 border border-[#7657F6]/15 mb-4">
                    <FileText className="w-3.5 h-3.5 text-[#7657F6]" />
                    <span className="text-xs font-semibold text-[#7657F6] uppercase tracking-wider">
                        Markdown Preview
                    </span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#20213A] mb-3">
                    Write Markdown,{" "}
                    <span className="bg-gradient-to-r from-[#7657F6] to-[#A78BFA] bg-clip-text text-transparent">
                        see it live
                    </span>
                </h1>
                <p className="text-base sm:text-lg text-[#20213A]/55 max-w-2xl mx-auto">
                    A safe, fast Markdown editor with live preview. Supports headings,
                    lists, tables, code blocks, and more.
                </p>
            </div>

            {/* Toolbar */}
            <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                {/* View mode tabs */}
                <div className="inline-flex bg-white rounded-xl p-1 border border-[#7657F6]/10 shadow-sm">
                    {viewModes.map((mode) => {
                        const Icon = mode.icon;
                        const active = viewMode === mode.id;
                        return (
                            <button
                                key={mode.id}
                                type="button"
                                onClick={() => setViewMode(mode.id)}
                                className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${active
                                        ? "bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white shadow-lg shadow-[#7657F6]/30"
                                        : "text-[#20213A]/60 hover:text-[#7657F6] hover:bg-[#7657F6]/5"
                                    }`}
                            >
                                <Icon className="w-4 h-4" />
                                <span className="hidden sm:inline">{mode.label}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={handleLoadSample}
                        className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-white text-[#20213A] text-xs sm:text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors"
                    >
                        <Wand2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Sample</span>
                    </button>

                    <button
                        type="button"
                        onClick={handleClear}
                        className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-white text-[#20213A] text-xs sm:text-sm font-semibold border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF] transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Clear</span>
                    </button>

                    <button
                        type="button"
                        onClick={handleCopyMarkdown}
                        disabled={!markdown.trim()}
                        className={`inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed ${copiedMd
                                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                                : "bg-white text-[#20213A] border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF]"
                            }`}
                    >
                        {copiedMd ? (
                            <>
                                <Check className="w-4 h-4" />
                                <span className="hidden sm:inline">Copied!</span>
                            </>
                        ) : (
                            <>
                                <Copy className="w-4 h-4" />
                                <span className="hidden sm:inline">Copy MD</span>
                            </>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={handleCopyHtml}
                        disabled={!safeHtml.trim()}
                        className={`inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed ${copiedHtml
                                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                                : "bg-white text-[#20213A] border border-[#7657F6]/15 hover:border-[#7657F6]/30 hover:bg-[#F8F7FF]"
                            }`}
                    >
                        {copiedHtml ? (
                            <>
                                <Check className="w-4 h-4" />
                                <span className="hidden sm:inline">Copied!</span>
                            </>
                        ) : (
                            <>
                                <Code2 className="w-4 h-4" />
                                <span className="hidden sm:inline">Copy HTML</span>
                            </>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={handleDownloadMd}
                        disabled={!markdown.trim()}
                        className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-[#7657F6] to-[#A78BFA] text-white text-xs sm:text-sm font-semibold shadow-lg shadow-[#7657F6]/30 hover:shadow-[#7657F6]/50 transition-shadow disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <Download className="w-4 h-4" />
                        <span className="hidden sm:inline">Download .md</span>
                    </button>
                </div>
            </div>

            {/* Editor / Preview Grid */}
            <div
                className={`grid gap-4 lg:gap-6 ${viewMode === "split"
                        ? "grid-cols-1 lg:grid-cols-2"
                        : "grid-cols-1"
                    }`}
            >
                {/* Editor Panel */}
                {(viewMode === "editor" || viewMode === "split") && (
                    <div className="bg-white rounded-2xl border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)] overflow-hidden">
                        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-[#7657F6]/8 bg-[#F8F7FF]">
                            <div className="flex items-center gap-2">
                                <Code2 className="w-4 h-4 text-[#7657F6]" />
                                <span className="text-sm font-bold text-[#20213A]">
                                    Markdown Editor
                                </span>
                            </div>
                            <div className="flex items-center gap-3 text-[10px] font-semibold text-[#20213A]/45 uppercase tracking-wider">
                                <span>{stats.words} words</span>
                                <span>{stats.chars} chars</span>
                                <span>{stats.lines} lines</span>
                            </div>
                        </div>
                        <textarea
                            value={markdown}
                            onChange={(e) => setMarkdown(e.target.value)}
                            placeholder="Write your Markdown here..."
                            spellCheck={false}
                            className="w-full min-h-[400px] lg:min-h-[520px] resize-y bg-white px-4 sm:px-5 py-4 text-sm font-mono text-[#20213A] placeholder:text-[#20213A]/30 outline-none"
                            aria-label="Markdown editor"
                        />
                    </div>
                )}

                {/* Preview Panel */}
                {(viewMode === "preview" || viewMode === "split") && (
                    <div className="bg-white rounded-2xl border border-[#7657F6]/8 shadow-[0_4px_24px_-8px_rgba(118,87,246,0.12)] overflow-hidden flex flex-col">
                        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-[#7657F6]/8 bg-[#F8F7FF]">
                            <div className="flex items-center gap-2">
                                <Eye className="w-4 h-4 text-[#7657F6]" />
                                <span className="text-sm font-bold text-[#20213A]">
                                    Live Preview
                                </span>
                            </div>
                            {safeHtml && (
                                <span className="text-[10px] font-semibold text-emerald-600 inline-flex items-center gap-1">
                                    <CheckCircle2 className="w-3 h-3" />
                                    Sanitized
                                </span>
                            )}
                        </div>
                        <div
                            ref={previewRef}
                            className="flex-1 min-h-[400px] lg:min-h-[520px] overflow-auto px-4 sm:px-6 py-4 prose-preview"
                            dangerouslySetInnerHTML={{ __html: safeHtml }}
                        />
                    </div>
                )}
            </div>

            {/* Empty preview hint */}
            {viewMode === "preview" && !markdown.trim() && (
                <div className="mt-4 text-center py-12 bg-white rounded-2xl border border-[#7657F6]/8">
                    <FileText className="w-10 h-10 text-[#7657F6]/30 mx-auto mb-3" />
                    <p className="text-sm font-semibold text-[#20213A]/50">
                        Nothing to preview
                    </p>
                    <p className="text-xs text-[#20213A]/35 mt-1">
                        Switch to Editor or Split mode and write some Markdown
                    </p>
                </div>
            )}

            {/* Custom preview typography styles */}
            <style>{`
        .prose-preview h1 {
          font-size: 1.75rem;
          font-weight: 700;
          color: #20213A;
          margin: 1.25rem 0 0.75rem;
          padding-bottom: 0.5rem;
          border-bottom: 2px solid #7657F6;
        }
        .prose-preview h2 {
          font-size: 1.4rem;
          font-weight: 700;
          color: #20213A;
          margin: 1.25rem 0 0.5rem;
        }
        .prose-preview h3 {
          font-size: 1.15rem;
          font-weight: 600;
          color: #20213A;
          margin: 1rem 0 0.5rem;
        }
        .prose-preview h4, .prose-preview h5, .prose-preview h6 {
          font-size: 1rem;
          font-weight: 600;
          color: #20213A;
          margin: 0.75rem 0 0.5rem;
        }
        .prose-preview p {
          color: #20213A;
          line-height: 1.7;
          margin: 0.75rem 0;
        }
        .prose-preview a {
          color: #7657F6;
          text-decoration: underline;
          text-underline-offset: 2px;
        }
        .prose-preview a:hover {
          color: #A78BFA;
        }
        .prose-preview strong {
          color: #20213A;
          font-weight: 700;
        }
        .prose-preview em {
          font-style: italic;
        }
        .prose-preview del {
          text-decoration: line-through;
          color: #20213A/50;
        }
        .prose-preview ul, .prose-preview ol {
          margin: 0.75rem 0;
          padding-left: 1.5rem;
          color: #20213A;
        }
        .prose-preview ul {
          list-style-type: disc;
        }
        .prose-preview ol {
          list-style-type: decimal;
        }
        .prose-preview li {
          margin: 0.35rem 0;
          line-height: 1.6;
        }
        .prose-preview li > ul, .prose-preview li > ol {
          margin: 0.25rem 0;
        }
        .prose-preview blockquote {
          border-left: 4px solid #7657F6;
          background: #F8F7FF;
          padding: 0.75rem 1rem;
          margin: 1rem 0;
          border-radius: 0 0.5rem 0.5rem 0;
          color: #20213A/80;
          font-style: italic;
        }
        .prose-preview blockquote p {
          margin: 0.25rem 0;
        }
        .prose-preview code {
          background: #F8F7FF;
          color: #7657F6;
          padding: 0.15rem 0.4rem;
          border-radius: 0.35rem;
          font-size: 0.875em;
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        }
        .prose-preview pre {
          background: #20213A;
          color: #F8F7FF;
          padding: 1rem;
          border-radius: 0.75rem;
          overflow-x: auto;
          margin: 1rem 0;
        }
        .prose-preview pre code {
          background: transparent;
          color: inherit;
          padding: 0;
          font-size: 0.85em;
          line-height: 1.6;
        }
        .prose-preview table {
          width: 100%;
          border-collapse: collapse;
          margin: 1rem 0;
          font-size: 0.9rem;
        }
        .prose-preview th, .prose-preview td {
          border: 1px solid #7657F6/15;
          padding: 0.6rem 0.75rem;
          text-align: left;
          color: #20213A;
        }
        .prose-preview th {
          background: #F8F7FF;
          font-weight: 700;
          color: #7657F6;
        }
        .prose-preview tr:nth-child(even) td {
          background: #F8F7FF/50;
        }
        .prose-preview hr {
          border: none;
          border-top: 2px solid #7657F6/20;
          margin: 1.5rem 0;
        }
        .prose-preview img {
          max-width: 100%;
          height: auto;
          border-radius: 0.75rem;
          margin: 1rem 0;
          border: 1px solid #7657F6/10;
        }
      `}</style>

            {/* Toast */}
            {message && (
                <div
                    role="status"
                    aria-live="polite"
                    className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl text-sm font-semibold shadow-2xl flex items-center gap-2 ${message.type === "success"
                            ? "bg-[#20213A] text-white shadow-black/20"
                            : "bg-red-500 text-white shadow-red-500/30"
                        }`}
                >
                    {message.type === "success" ? (
                        <Sparkles className="w-4 h-4 text-[#A78BFA]" />
                    ) : (
                        <AlertCircle className="w-4 h-4" />
                    )}
                    {message.text}
                </div>
            )}
        </div>
    );
}