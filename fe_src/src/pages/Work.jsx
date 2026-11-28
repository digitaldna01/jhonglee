import { useState, useMemo, useEffect } from "react";
import { pad2 } from "../utils/format";
import PostCard, { PostRow } from "../components/PostCard";
import { ALL_POSTS as blogData } from "../posts";
import "../styles/work.css";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "blog", label: "Blog" },
  { key: "logical", label: "Logical" },
  { key: "visual", label: "Visual" },
  { key: "gallery", label: "Gallery" },
];

function filterPosts(posts, key) {
  if (key === "all") return posts;
  return posts.filter((p) => p.subcategory === key);
}

function Header({ counts }) {
  return (
    <header className="proj-header">
      <div className="proj-container">
        <div className="proj-header-grid">
          <div>
            <p className="proj-eyebrow">
              <span className="proj-eyebrow-rule" />
              WORKING ARCHIVE · 2023 — 2026
            </p>
            <h1 className="proj-title">
              <em>Ideas</em>, builds <br />
              <span className="ampersand">&amp;</span> visual logs.
            </h1>
            <p className="proj-lede">
              A working archive of ideas, builds, and observations — from
              engineering notes and project reflections to visual experiments,
              design references, and everyday logs.
            </p>
          </div>
          <div className="proj-stats">
            <div className="proj-stat">
              <span className="proj-stat-num">{pad2(counts.all)}</span>
              <span className="proj-stat-label">Total</span>
            </div>
            <div className="proj-stat">
              <span className="proj-stat-num">{pad2(counts.projects)}</span>
              <span className="proj-stat-label">Projects</span>
            </div>
            <div className="proj-stat">
              <span className="proj-stat-num">{pad2(counts.posts)}</span>
              <span className="proj-stat-label">Posts</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function Toolbar({ filter, sort, view, counts, onFilter, onSort, onView }) {
  return (
    <div className="proj-toolbar">
      <div className="proj-container">
        <div className="proj-toolbar-inner">
          <div
            className="proj-filters"
            role="tablist"
            aria-label="Filter posts"
          >
            {/* a filter with a count of 0 is a dead control leading to an empty page — hide it */}
            {FILTERS.filter(
              ({ key }) => key === "all" || (counts[key] ?? 0) > 0,
            ).map(({ key, label }) => {
              const count = counts[key] ?? 0;
              const isActive = filter === key;
              return (
                <button
                  key={key}
                  role="tab"
                  aria-selected={isActive}
                  className={`proj-filter ${isActive ? "is-active" : ""}`}
                  onClick={() => onFilter(key)}
                >
                  {label}
                  <span className="proj-filter-count">/ {pad2(count)}</span>
                </button>
              );
            })}
          </div>
          <label className="proj-filter-mobile">
            <select
              className="proj-filter-mobile-select"
              value={filter}
              onChange={(e) => onFilter(e.target.value)}
              aria-label="Filter posts"
            >
              {FILTERS.filter(
                ({ key }) => key === "all" || (counts[key] ?? 0) > 0,
              ).map(({ key, label }) => (
                <option key={key} value={key}>
                  {label} / {pad2(counts[key] ?? 0)}
                </option>
              ))}
            </select>
          </label>
          <div className="proj-tools">
            <label className="proj-sort">
              <span className="proj-sort-label">Sort</span>
              <select
                className="proj-sort-select"
                aria-label="Sort posts"
                value={sort}
                onChange={(e) => onSort(e.target.value)}
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="title">A–Z</option>
              </select>
            </label>
            <div
              className="proj-view-toggle"
              role="group"
              aria-label="View toggle"
            >
              <button
                className={`proj-view-btn ${view === "grid" ? "is-active" : ""}`}
                onClick={() => onView("grid")}
                aria-label="Grid view"
                title="Grid view"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <rect
                    x="0.5"
                    y="0.5"
                    width="5"
                    height="5"
                    stroke="currentColor"
                  />
                  <rect
                    x="8.5"
                    y="0.5"
                    width="5"
                    height="5"
                    stroke="currentColor"
                  />
                  <rect
                    x="0.5"
                    y="8.5"
                    width="5"
                    height="5"
                    stroke="currentColor"
                  />
                  <rect
                    x="8.5"
                    y="8.5"
                    width="5"
                    height="5"
                    stroke="currentColor"
                  />
                </svg>
              </button>
              <button
                className={`proj-view-btn ${view === "list" ? "is-active" : ""}`}
                onClick={() => onView("list")}
                aria-label="List view"
                title="List view"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <line x1="0" y1="2" x2="14" y2="2" stroke="currentColor" />
                  <line x1="0" y1="7" x2="14" y2="7" stroke="currentColor" />
                  <line x1="0" y1="12" x2="14" y2="12" stroke="currentColor" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Work() {
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [view, setView] = useState("grid");

  // the navbar reads --nav-bg from this class so it sits on the page ground (§4.1)
  useEffect(() => {
    document.documentElement.classList.add("route-work");
    return () => document.documentElement.classList.remove("route-work");
  }, []);

  const counts = useMemo(
    () => ({
      all: blogData.length,
      blog: blogData.filter((p) => p.subcategory === "blog").length,
      logical: blogData.filter((p) => p.subcategory === "logical").length,
      visual: blogData.filter((p) => p.subcategory === "visual").length,
      gallery: blogData.filter((p) => p.subcategory === "gallery").length,
      projects: blogData.filter((p) => p.category === "PROJECTS").length,
      posts: blogData.filter((p) => p.category === "POST").length,
    }),
    [],
  );

  const filtered = useMemo(() => {
    const list = filter === "all" ? blogData : filterPosts(blogData, filter);
    if (sort === "newest")
      return [...list].sort((a, b) => new Date(b.date) - new Date(a.date));
    if (sort === "oldest")
      return [...list].sort((a, b) => new Date(a.date) - new Date(b.date));
    if (sort === "title")
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [filter, sort]);

  return (
    <div className="proj-page">
      <Header counts={counts} />
      <Toolbar
        filter={filter}
        sort={sort}
        view={view}
        counts={counts}
        onFilter={setFilter}
        onSort={setSort}
        onView={setView}
      />
      <div className="proj-results">
        <div className="proj-container">
          {filtered.length === 0 ? (
            <div className="proj-empty">
              <h3 className="proj-empty-title">No posts found</h3>
              <p>Try selecting a different category.</p>
            </div>
          ) : view === "grid" ? (
            <div className="proj-grid">
              {filtered.map((post, i) => (
                <PostCard key={post.slug} post={post} number={i + 1} featured={i === 0} />
              ))}
            </div>
          ) : (
            <div className="proj-list">
              {filtered.map((post, i) => (
                <PostRow key={post.slug} post={post} number={i + 1} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
