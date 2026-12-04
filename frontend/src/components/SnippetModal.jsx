import { useEffect, useState } from "react";
import { X } from "lucide-react";

const languages = ["JavaScript", "TypeScript", "Python", "SQL", "CSS", "Bash"];

function fromSnippet(snippet) {
  return {
    title: snippet?.title || "",
    language: snippet?.language || "JavaScript",
    code: snippet?.code || "",
    bugFixNote: snippet?.bugFixNote || "",
    tags: (snippet?.tags || []).join(", ")
  };
}

export default function SnippetModal({ snippet, onClose, onSave }) {
  const [form, setForm] = useState(() => fromSnippet(snippet));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const editing = Boolean(snippet);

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
        tags: form.tags.split(",").map((tag) => tag.trim().replace(/^#/, "")).filter(Boolean)
      });
    } catch (saveError) {
      setError(saveError.response?.data?.message || "Could not save your snippet. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose(); }}>
      <section className="snippet-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-head">
          <div><span className="modal-eyebrow">{editing ? "UPDATE YOUR VAULT" : "ADD TO YOUR VAULT"}</span><h2 id="modal-title">{editing ? "Edit snippet" : "New snippet"}<span>.</span></h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Close modal"><X size={18} /></button>
        </div>
        <form className="snippet-form" onSubmit={submit}>
          <div className="form-grid">
            <div className="field-group field-wide"><label htmlFor="snippet-title">Title <span>*</span></label><input id="snippet-title" autoFocus maxLength={120} required value={form.title} placeholder="e.g. Safe MongoDB search" onChange={(event) => setForm({ ...form, title: event.target.value })} /></div>
            <div className="field-group"><label htmlFor="snippet-language">Language <span>*</span></label><select id="snippet-language" value={form.language} onChange={(event) => setForm({ ...form, language: event.target.value })}>{languages.map((language) => <option key={language}>{language}</option>)}</select></div>
            <div className="field-group field-wide"><label htmlFor="snippet-code">Code <span>*</span></label><textarea id="snippet-code" className="code-input" required maxLength={50000} rows={9} value={form.code} placeholder={"// Paste the reusable code here"} onChange={(event) => setForm({ ...form, code: event.target.value })} /></div>
            <div className="field-group field-wide"><label htmlFor="snippet-note">Bug-fix note <span className="optional-label">OPTIONAL</span></label><textarea id="snippet-note" rows={2} maxLength={1000} value={form.bugFixNote} placeholder="What problem does this solve?" onChange={(event) => setForm({ ...form, bugFixNote: event.target.value })} /></div>
            <div className="field-group field-wide"><label htmlFor="snippet-tags">Tags <span className="optional-label">COMMA SEPARATED</span></label><input id="snippet-tags" value={form.tags} placeholder="react, hooks, performance" onChange={(event) => setForm({ ...form, tags: event.target.value })} /></div>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions"><span className="modal-required">* REQUIRED FIELDS</span><button className="button button-quiet" type="button" onClick={onClose} disabled={saving}>Cancel</button><button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving…" : editing ? "Save changes" : "Add snippet"}</button></div>
        </form>
      </section>
    </div>
  );
}
