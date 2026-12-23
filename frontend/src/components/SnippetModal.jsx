import { useEffect, useRef, useState } from "react";
import { Sparkles, X } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const languages = [
  "JavaScript",
  "TypeScript",
  "Python",
  "SQL",
  "CSS",
  "Bash",
  "HTML",
  "Java",
  "C#",
  "C++",
  "C",
  "Go",
  "Rust",
  "Ruby",
  "PHP",
  "Swift",
  "Kotlin",
  "R",
  "Scala",
  "Perl",
  "Lua",
];

function fromSnippet(snippet) {
  return {
    title: snippet?.title || "",
    language: snippet?.language || "JavaScript",
    code: snippet?.code || "",
    bugFixNote: snippet?.bugFixNote || "",
    tags: (snippet?.tags || []).join(", "),
  };
}

export default function SnippetModal({ snippet, onClose, onSave }) {
  const { user, updateAiCredits } = useAuth();
  const [form, setForm] = useState(() => fromSnippet(snippet));
  const [error, setError] = useState("");
  const [generationError, setGenerationError] = useState("");
  const [aiSuggestions, setAiSuggestions] = useState({
    title: "",
    bugFixNote: "",
    tags: "",
  });
  console.log(aiSuggestions);
  const touched = useRef({
    title: false,
    language: false,
    bugFixNote: false,
    tags: false,
  });
  const [saving, setSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const editing = Boolean(snippet);
  const creditsRemaining = user?.aiCredits ?? 5;

  function markTouched(field) {
    touched.current[field] = true;
  }

  useEffect(() => {
    setAiSuggestions({ title: "", bugFixNote: "", tags: "" });
    setGenerationError("");
  }, [snippet]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape" && !saving) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, saving]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSave({
        ...form,
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim().replace(/^#/, ""))
          .filter(Boolean),
      });
    } catch (saveError) {
      setError(
        saveError.response?.data?.message ||
          "Could not save your snippet. Try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function generateMetadata() {
    setGenerationError("");
    setIsGenerating(true);
    try {
      const { data } = await api.post("/ai/generate-metadata", {
        code: form.code,
      });
      updateAiCredits(data.creditsRemaining);
      const suggestions = {
        title: data.title,
        bugFixNote: data.bugFixNote,
        tags: data.tags.join(", "),
      };
      setAiSuggestions(suggestions);
      setForm((current) => ({
        ...current,
        title:
          !touched.current.title && !current.title.trim()
            ? data.title
            : current.title,
        language: !touched.current.language ? data.language : current.language,
        bugFixNote:
          !touched.current.bugFixNote && !current.bugFixNote.trim()
            ? data.bugFixNote
            : current.bugFixNote,
        tags:
          !touched.current.tags && !current.tags.trim()
            ? suggestions.tags
            : current.tags,
      }));
    } catch (requestError) {
      if (requestError.response?.data?.creditsRemaining !== undefined) {
        updateAiCredits(requestError.response.data.creditsRemaining);
      }
      setGenerationError(
        requestError.response?.data?.message ||
          "Could not generate metadata. Try again.",
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        className="snippet-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal-head">
          <div>
            <span className="modal-eyebrow">
              {editing ? "UPDATE YOUR VAULT" : "ADD TO YOUR VAULT"}
            </span>
            <h2 id="modal-title">
              {editing ? "Edit snippet" : "New snippet"}
              <span>.</span>
            </h2>
          </div>
          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>
        <form className="snippet-form" onSubmit={submit}>
          <div className="form-grid">
            <div className="field-group field-wide">
              <label htmlFor="snippet-title">
                Title <span>*</span>
              </label>
              <input
                id="snippet-title"
                autoFocus
                maxLength={120}
                required
                value={form.title}
                placeholder={aiSuggestions.title || "e.g. Safe MongoDB search"}
                onChange={(event) => {
                  markTouched("title");
                  setForm({ ...form, title: event.target.value });
                }}
              />
            </div>
            <div className="field-group">
              <label htmlFor="snippet-language">
                Language <span>*</span>
              </label>
              <select
                id="snippet-language"
                value={form.language}
                onChange={(event) => {
                  markTouched("language");
                  setForm({ ...form, language: event.target.value });
                }}
              >
                {languages.map((language) => (
                  <option key={language}>{language}</option>
                ))}
              </select>
            </div>
            <div className="field-group field-wide">
              <label htmlFor="snippet-code">
                Code <span>*</span>
              </label>
              <textarea
                id="snippet-code"
                className="code-input"
                required
                maxLength={50000}
                rows={9}
                value={form.code}
                placeholder={"// Paste the reusable code here"}
                onChange={(event) =>
                  setForm({ ...form, code: event.target.value })
                }
              />
            </div>
            {!editing && (
              <div className="field-wide ai-action-row">
                <span
                  className={`ai-credit-count${creditsRemaining <= 0 ? " ai-credit-empty" : ""}`}
                >
                  {creditsRemaining} / 5 AI credits left
                  {creditsRemaining <= 0 ? " — limit reached" : ""}
                </span>
                <button
                  type="button"
                  className="ai-generate-button bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
                  onClick={generateMetadata}
                  disabled={
                    !form.code.trim() || isGenerating || creditsRemaining <= 0
                  }
                >
                  <Sparkles size={15} />
                  {isGenerating ? "Generating..." : "Generate"}
                </button>
              </div>
            )}
            {generationError && (
              <p
                className="form-error ai-generation-error field-wide"
                role="alert"
              >
                {generationError}
              </p>
            )}
            <div className="field-group field-wide">
              <label htmlFor="snippet-note">
                Bug-fix note <span className="optional-label">OPTIONAL</span>
              </label>
              <textarea
                id="snippet-note"
                rows={2}
                maxLength={1000}
                value={form.bugFixNote}
                placeholder={
                  aiSuggestions.bugFixNote || "What problem does this solve?"
                }
                onChange={(event) => {
                  markTouched("bugFixNote");
                  setForm({ ...form, bugFixNote: event.target.value });
                }}
              />
            </div>
            <div className="field-group field-wide">
              <label htmlFor="snippet-tags">
                Tags <span className="optional-label">COMMA SEPARATED</span>
              </label>
              <input
                id="snippet-tags"
                value={form.tags}
                placeholder={aiSuggestions.tags || "react, hooks, performance"}
                onChange={(event) => {
                  markTouched("tags");
                  setForm({ ...form, tags: event.target.value });
                }}
              />
            </div>
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="modal-actions">
            <span className="modal-required">* REQUIRED FIELDS</span>
            <button
              className="button button-quiet"
              type="button"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              className="button button-primary"
              type="submit"
              disabled={saving}
            >
              {saving ? "Saving…" : editing ? "Save changes" : "Add snippet"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
