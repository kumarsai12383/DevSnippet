import { useEffect, useState } from "react";
import { Check, Copy, Pencil, Star, Trash2 } from "lucide-react";
import Prism from "prismjs";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-python";
import "prismjs/components/prism-sql";
import "prismjs/components/prism-css";
import "prismjs/components/prism-bash";
import "prismjs/components/prism-java";
import "prismjs/components/prism-csharp";
import "prismjs/components/prism-c";
import "prismjs/components/prism-cpp";
import "prismjs/components/prism-go";
import "prismjs/components/prism-rust";

const grammarByLanguage = {
  javascript: "javascript",
  typescript: "typescript",
  python: "python",
  sql: "sql",
  css: "css",
  bash: "bash",
  html: "markup",
  java: "java",
  "c#": "csharp",
  "c++": "cpp",
  c: "c",
  go: "go",
  rust: "rust",
};

function relativeTime(value) {
  const elapsed = Math.max(0, Date.now() - new Date(value).getTime());
  const minutes = Math.floor(elapsed / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

export default function SnippetCard({
  snippet,
  onFavorite,
  onEdit,
  onDelete,
  onTag,
}) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const grammar =
    Prism.languages[grammarByLanguage[snippet.language.toLowerCase()]];
  const highlighted = grammar
    ? Prism.highlight(
        snippet.code,
        grammar,
        grammarByLanguage[snippet.language.toLowerCase()],
      )
    : Prism.util.encode(snippet.code);
  const lineCount = snippet.code.split("\n").length;

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopied(true);
    } catch (error) {
      console.error("Could not copy snippet:", error);
    }
  }

  return (
    <article className="snippet-card">
      <div className="card-heading">
        <div className="font-bold">
          <h2>{snippet.title}</h2>
        </div>
        <div className="card-controls">
          <span className="language-chip">{snippet.language}</span>
          <button
            className={`card-icon ${snippet.isFavorite ? "favorite-active" : ""}`}
            onClick={() => onFavorite(snippet)}
            aria-label={
              snippet.isFavorite ? "Remove from favorites" : "Add to favorites"
            }
            title={snippet.isFavorite ? "Remove favorite" : "Add favorite"}
          >
            <Star
              size={17}
              fill={snippet.isFavorite ? "currentColor" : "none"}
            />
          </button>
          <button
            className="card-icon"
            onClick={() => onEdit(snippet)}
            aria-label={`Edit ${snippet.title}`}
            title="Edit"
          >
            <Pencil size={16} />
          </button>
          <button
            className="card-icon delete-icon"
            onClick={() => onDelete(snippet)}
            aria-label={`Delete ${snippet.title}`}
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      {snippet.bugFixNote && <p className="bug-note">{snippet.bugFixNote}</p>}
      <div className="code-frame">
        <div className="code-toolbar">
          <span>
            <i />
            {snippet.language.toUpperCase()}
          </span>
          <button
            className={`copy-button ${copied ? "copy-success" : ""}`}
            onClick={copyCode}
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
        <pre className="code-content">
          <span className="line-numbers" aria-hidden="true">
            {Array.from({ length: lineCount }, (_, index) => (
              <span key={index}>{index + 1}</span>
            ))}
          </span>
          <code
            className="language-code"
            dangerouslySetInnerHTML={{ __html: highlighted }}
          />
        </pre>
      </div>
      <div className="card-footer">
        <div className="card-tags">
          {(snippet.tags || []).map((item) => (
            <button key={item} className="tag-pill" onClick={() => onTag(item)}>
              #{item}
            </button>
          ))}
        </div>
        <time className="card-time" dateTime={snippet.updatedAt}>
          {relativeTime(snippet.updatedAt || snippet.createdAt)}
        </time>
      </div>
    </article>
  );
}
