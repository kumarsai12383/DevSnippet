import { Hash, Layers2, Star, X } from "lucide-react";

export default function Sidebar({ snippets, view, setView, language, setLanguage, tag, setTag, clearFilters, hasFilters, open, onClose }) {
  const languages = [...new Set(snippets.map((snippet) => snippet.language))].sort((a, b) => a.localeCompare(b));
  const tags = [...new Set(snippets.flatMap((snippet) => snippet.tags || []))].sort((a, b) => a.localeCompare(b));
  const favorites = snippets.filter((snippet) => snippet.isFavorite).length;

  function countForLanguage(value) {
    return snippets.filter((snippet) => snippet.language === value).length;
  }

  return (
    <>
      {open && <button className="drawer-scrim overflow" onClick={onClose} aria-label="Close navigation" />}
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="sidebar-mobile-head"><span className="sidebar-caption">YOUR WORKSPACE</span><button className="icon-button" onClick={onClose} aria-label="Close menu"><X size={17} /></button></div>
        <div className="sidebar-section">
          <div className="sidebar-label">VIEWS <span className="label-rule" /></div>
          <button className={`nav-item ${view === "all" ? "nav-item-active" : ""}`} onClick={() => { setView("all"); onClose(); }}>
            <Layers2 size={16} /><span>All snippets</span><span className="nav-count">{snippets.length}</span>
          </button>
          <button className={`nav-item ${view === "favorites" ? "nav-item-active" : ""}`} onClick={() => { setView("favorites"); onClose(); }}>
            <Star size={16} /><span>Favorites</span><span className="nav-count">{favorites}</span>
          </button>
        </div>
        <div className="sidebar-section">
          <div className="sidebar-label">LANGUAGES <span className="label-rule" /></div>
          {languages.length === 0 && <p className="sidebar-empty">Languages show up here</p>}
          {languages.map((item) => (
            <button key={item} className={`nav-item language-item ${language === item ? "nav-item-active" : ""}`} onClick={() => { setLanguage(language === item ? "" : item); setView("all"); onClose(); }}>
              <span className="language-dot" /><span>{item}</span><span className="nav-count">{countForLanguage(item)}</span>
            </button>
          ))}
        </div>
        <div className="sidebar-section tags-section">
          <div className="sidebar-label">TAGS <span className="label-rule" /></div>
          {tags.length === 0 ? <p className="sidebar-empty">Add tags to organize your vault</p> : (
            <div className="sidebar-tags">
              {tags.map((item) => <button key={item} className={`sidebar-tag ${tag === item ? "sidebar-tag-active" : ""}`} onClick={() => { setTag(tag === item ? "" : item); setView("all"); onClose(); }}><Hash size={12} />{item}</button>)}
            </div>
          )}
        </div>
        {hasFilters && <button className="clear-filters" onClick={clearFilters}><X size={14} /> Clear filters</button>}
        <div className="sidebar-footer">
          <span className="sidebar-shortcut"><kbd>Ctrl/⌘ K</kbd><span>Search</span></span>
          <span className="sidebar-shortcut"><kbd>N</kbd><span>New snippet</span></span>
        </div>
      </aside>
    </>
  );
}
