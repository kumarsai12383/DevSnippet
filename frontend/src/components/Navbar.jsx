import { useEffect, useRef, useState } from "react";
import { LogOut, Menu, Moon, Plus, Search, Sun, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import logo from "../assests/logo.svg";

export default function Navbar({ user, search, onSearch, onNew, onLogout, onMenu, menuOpen, theme, onToggleTheme }) {
  const searchRef = useRef(null);
  const navigate = useNavigate();
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  useEffect(() => {
    function handleShortcuts(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
        return;
      }

      const target = event.target;
      const isEditing = target instanceof HTMLElement && (
        target.isContentEditable ||
        target.matches("input, textarea, select, [role='textbox']")
      );
      if (event.key.toLowerCase() === "n" && !event.metaKey && !event.ctrlKey && !event.altKey && !isEditing && !document.querySelector("[role='dialog']")) {
        event.preventDefault();
        onNew();
      }
    }

    window.addEventListener("keydown", handleShortcuts);
    return () => window.removeEventListener("keydown", handleShortcuts);
  }, [onNew]);

  useEffect(() => {
    if (!logoutConfirmOpen) return undefined;

    function handleEscape(event) {
      if (event.key === "Escape") setLogoutConfirmOpen(false);
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [logoutConfirmOpen]);

  return (
    <>
      <header className="topbar">
        <button className="icon-button mobile-menu" type="button" onClick={() => onMenu?.()} aria-label={menuOpen ? "Close menu" : "Open menu"}>
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
        <a className="brand topbar-brand" href="/" aria-label="DevSnippet home">
          <img className="logo-mark" src={logo} alt="" />
          <span className="brand-name">DevSnippet</span>
          <span className="version-tag">v1.0</span>
        </a>
        <label className="search-box">
          <Search size={17} aria-hidden="true" />
          <input ref={searchRef} value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search fixes, snippets, #tags..." aria-label="Search snippets" />
          <kbd>Ctrl/⌘ K</kbd>
        </label>
        <div className="topbar-actions">
          <button className="button button-primary new-snippet" type="button" onClick={onNew}><Plus size={17} strokeWidth={2.5} /><span>New snippet</span></button>
          <button className="profile-pill profile-pill-button" type="button" onClick={() => navigate("/profile")} aria-label="Open your profile">
            <span className="profile-avatar">{user.name.trim().charAt(0).toUpperCase()}</span>
            <span className="profile-name">{user.name}</span>
            <span className="profile-role">PROFILE</span>
          </button>
          <button className="icon-button theme-toggle" type="button" onClick={onToggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button className="icon-button logout-button" type="button" onClick={() => setLogoutConfirmOpen(true)} aria-label="Log out" title="Log out"><LogOut size={17} /></button>
        </div>
      </header>
      {logoutConfirmOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setLogoutConfirmOpen(false); }}>
          <section className="logout-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="logout-confirm-title" aria-describedby="logout-confirm-description">
            <h2 id="logout-confirm-title">Log out?</h2>
            <p id="logout-confirm-description">Are you sure you want to log out of DevSnippet?</p>
            <div className="logout-confirm-actions">
              <button className="button button-quiet" type="button" onClick={() => setLogoutConfirmOpen(false)} autoFocus>Cancel</button>
              <button className="button button-primary" type="button" onClick={onLogout}>Log out</button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
