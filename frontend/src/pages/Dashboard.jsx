import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDownWideNarrow,
  ChevronDown,
  FileCode2,
  Plus,
  SearchX,
  X,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import SnippetCard from "../components/SnippetCard";
import SnippetModal from "../components/SnippetModal";
import WelcomeModal from "../components/WelcomeModal";

export default function Dashboard({ theme, onToggleTheme }) {
  const { user, logout } = useAuth();
  const [snippets, setSnippets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("all");
  const [language, setLanguage] = useState("");
  const [tag, setTag] = useState("");
  const [sort, setSort] = useState("newest");
  const [modalSnippet, setModalSnippet] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const loadSnippets = useCallback(async () => {
    setError("");
    try {
      const { data } = await api.get("/snippets", {
        params: { sort: "newest" },
      });
      setSnippets(data.snippets);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Could not load your snippets.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSnippets();
  }, [loadSnippets]);
  useEffect(() => {
    if (!loading && !error && user?.id) {
      const welcomeKey = `devsnippet_welcome_seen_${user.id}`;
      if (!localStorage.getItem(welcomeKey)) setWelcomeOpen(true);
    }
  }, [loading, error, user?.id]);
  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput.trim()), 240);
    return () => window.clearTimeout(timer);
  }, [searchInput]);
  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(""), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const hasFilters = Boolean(search || language || tag || view === "favorites");
  const filteredSnippets = useMemo(() => {
    const needle = search.toLowerCase();
    const isTagSearch = needle.startsWith("#");
    const term = isTagSearch ? needle.slice(1) : needle;
    return snippets
      .filter((snippet) => view !== "favorites" || snippet.isFavorite)
      .filter((snippet) => !language || snippet.language === language)
      .filter((snippet) => !tag || snippet.tags.includes(tag))
      .filter(
        (snippet) =>
          !term ||
          (isTagSearch
            ? snippet.tags.some((item) => item.includes(term))
            : [snippet.title, snippet.bugFixNote, ...snippet.tags].some(
                (value) => value.toLowerCase().includes(term),
              )),
      )
      .sort((a, b) =>
        sort === "favorites"
          ? Number(b.isFavorite) - Number(a.isFavorite) ||
            new Date(b.updatedAt) - new Date(a.updatedAt)
          : new Date(b.createdAt) - new Date(a.createdAt),
      );
  }, [snippets, view, language, tag, search, sort]);

  const title =
    view === "favorites"
      ? "Favorites"
      : language
        ? language
        : tag
          ? `#${tag}`
          : search
            ? "Search results"
            : "All Snippets";

  function clearFilters() {
    setView("all");
    setLanguage("");
    setTag("");
    setSearchInput("");
    setSearch("");
  }

  function dismissWelcome() {
    localStorage.setItem(`devsnippet_welcome_seen_${user.id}`, "true");
    setWelcomeOpen(false);
  }

  async function saveSnippet(values) {
    const editing = Boolean(modalSnippet);
    if (editing) await api.put(`/snippets/${modalSnippet._id}`, values);
    else await api.post("/snippets", values);
    setModalOpen(false);
    setModalSnippet(null);
    setNotice(editing ? "Snippet updated." : "Snippet added to your vault.");
    await loadSnippets();
  }

  async function toggleFavorite(snippet) {
    try {
      const { data } = await api.patch(`/snippets/${snippet._id}/favorite`);
      setSnippets((current) =>
        current.map((item) => (item._id === snippet._id ? data.snippet : item)),
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Could not update favorite.",
      );
    }
  }

  async function deleteSnippet(snippet) {
    if (!window.confirm(`Delete “${snippet.title}”? This cannot be undone.`))
      return;
    try {
      await api.delete(`/snippets/${snippet._id}`);
      setSnippets((current) =>
        current.filter((item) => item._id !== snippet._id),
      );
      setNotice("Snippet deleted.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not delete this snippet.",
      );
    }
  }

  return (
    <div className="app-shell">
      <Navbar
        user={user}
        search={searchInput}
        onSearch={setSearchInput}
        onNew={() => {
          setModalSnippet(null);
          setModalOpen(true);
        }}
        onLogout={logout}
        onMenu={() => setDrawerOpen((open) => !open)}
        menuOpen={drawerOpen}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />
      <div className="workspace">
        <Sidebar
          snippets={snippets}
          view={view}
          setView={setView}
          language={language}
          setLanguage={setLanguage}
          tag={tag}
          setTag={setTag}
          clearFilters={clearFilters}
          hasFilters={hasFilters}
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
        />
        <main className="main-content">
          <div className="workspace-inner">
            <div className="collection-head">
              <h1>
                {title}{" "}
                <span className="heading-count">
                  ({filteredSnippets.length})
                </span>
              </h1>
              <label className="sort-control">
                <ArrowDownWideNarrow size={15} />
                <span>SORT</span>
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  aria-label="Sort snippets"
                >
                  <option value="newest">Newest first</option>
                  <option value="favorites">Favorites first</option>
                </select>
                <ChevronDown size={13} className="sort-chevron" />
              </label>
            </div>
            {error && (
              <div className="inline-error" role="alert">
                <span>{error}</span>
                <button onClick={loadSnippets}>Retry</button>
              </div>
            )}
            {loading ? (
              <div className="loading-grid">
                {[1, 2, 3, 4].map((item) => (
                  <div className="skeleton-card" key={item}>
                    <span />
                    <span />
                    <span />
                  </div>
                ))}
              </div>
            ) : filteredSnippets.length > 0 ? (
              <div className="snippet-grid">
                {filteredSnippets.map((snippet) => (
                  <SnippetCard
                    key={snippet._id}
                    snippet={snippet}
                    onFavorite={toggleFavorite}
                    onEdit={(item) => {
                      setModalSnippet(item);
                      setModalOpen(true);
                    }}
                    onDelete={deleteSnippet}
                    onTag={(item) => {
                      setTag(item);
                      setView("all");
                    }}
                  />
                ))}
              </div>
            ) : (
              <section className="empty-state">
                <div className="empty-icon">
                  {snippets.length === 0 ? (
                    <FileCode2 size={25} />
                  ) : (
                    <SearchX size={25} />
                  )}
                </div>
                <span className="empty-kicker">
                  {snippets.length === 0 ? "A FRESH PAGE" : "NO MATCHES FOUND"}
                </span>
                <h2>
                  {snippets.length === 0
                    ? "Your vault is ready."
                    : "Nothing in this view yet."}
                </h2>
                <p>
                  {snippets.length === 0
                    ? "Save the code you reach for again and again. Give your next hard-won fix a home."
                    : "Try another search or clear the active filters to see more of your collection."}
                </p>
                {snippets.length === 0 ? (
                  <button
                    className="button button-primary"
                    onClick={() => {
                      setModalSnippet(null);
                      setModalOpen(true);
                    }}
                  >
                    <Plus size={16} /> Add your first snippet
                  </button>
                ) : (
                  <button
                    className="button button-quiet"
                    onClick={clearFilters}
                  >
                    <X size={15} /> Clear filters
                  </button>
                )}
              </section>
            )}
          </div>
        </main>
      </div>
      {modalOpen && (
        <SnippetModal
          key={modalSnippet?._id || "new"}
          snippet={modalSnippet}
          onClose={() => {
            setModalOpen(false);
            setModalSnippet(null);
          }}
          onSave={saveSnippet}
        />
      )}
      {welcomeOpen && (
        <WelcomeModal name={user.name} onClose={dismissWelcome} />
      )}
      {notice && (
        <div className="toast">
          <span className="toast-tick">✓</span>
          {notice}
        </div>
      )}
    </div>
  );
}
