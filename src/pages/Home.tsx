import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Search, ArrowUpDown, ChevronDown, X } from "lucide-react";
import Post from "../components/Post.js";
import { usePosts } from "../context/Posts.Context.js";
import { useUser } from "../context/User.Context.js";
import { useFilteredPosts, type FilterTab, type SortOption } from "../hooks/useFilteredPosts.js";

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: "all", label: "Все" },
  { id: "liked", label: "Понравившиеся" },
  { id: "reposted", label: "Репосты" },
  { id: "bookmarked", label: "Закладки" },
  { id: "mine", label: "Мои" },
];

export default function Home(): React.JSX.Element {
  const { posts, updatePost, deletePost, toggleLike, toggleRepost, toggleBookmark } = usePosts();
  const { userId, avatar } = useUser();

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [activeTab, setActiveTab] = useState<FilterTab>("all");

  const tabsContainerRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [tabPill, setTabPill] = useState<{ left: number; top: number; width: number; height: number; ready: boolean }>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false,
  });

  const updateTabPill = useCallback(() => {
    const idx = FILTER_TABS.findIndex((t) => t.id === activeTab);
    const el = tabRefs.current[idx];
    if (el) {
      setTabPill({
        left: el.offsetLeft,
        top: el.offsetTop,
        width: el.offsetWidth,
        height: el.offsetHeight,
        ready: true,
      });
    }
  }, [activeTab]);

  useEffect(() => {
    updateTabPill();
    window.addEventListener("resize", updateTabPill);
    return () => window.removeEventListener("resize", updateTabPill);
  }, [updateTabPill]);

  const visiblePosts = useFilteredPosts({
    posts,
    currentUserId: userId,
    searchQuery,
    sortBy,
    activeTab,
  });

  return (
    <section className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-baseline justify-between">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Main Page
        </h1>
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
          Публикаций: {visiblePosts.length}
        </span>
      </div>

      {/* Стеклянная панель поиска, сортировки и вкладок */}
      <div className="liquid-glass mb-6 space-y-4 rounded-3xl p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск по заголовку, тексту или автору..."
              className="w-full rounded-xl border border-slate-300 bg-slate-100/85 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-500 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15 dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:placeholder:text-slate-400 dark:focus:border-blue-500 dark:focus:bg-slate-950"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Сбросить поиск"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="relative sm:w-56">
            <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
            <select
              aria-label="Сортировка постов"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full cursor-pointer appearance-none rounded-xl border border-slate-300 bg-slate-100/85 py-2.5 pl-10 pr-9 text-sm font-semibold text-slate-800 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15 dark:border-white/15 dark:bg-slate-950/75 dark:text-slate-200 dark:focus:border-blue-500 dark:focus:bg-slate-950"
            >
              <option
                value="newest"
                className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
              >
                Сначала новые
              </option>
              <option
                value="oldest"
                className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
              >
                Сначала старые
              </option>
              <option
                value="popular"
                className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
              >
                По популярности
              </option>
              <option
                value="most_reposted"
                className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
              >
                По репостам
              </option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
          </div>
        </div>

        {/* Вкладки с плавным скользящим выделением */}
        <div
          ref={tabsContainerRef}
          className="relative inline-flex flex-wrap gap-1.5 rounded-2xl border border-slate-300/80 bg-slate-200/75 p-1.5 dark:border-white/12 dark:bg-slate-950/70"
        >
          {tabPill.ready && (
            <span
              aria-hidden="true"
              style={{
                transform: `translate(${tabPill.left}px, ${tabPill.top}px)`,
                width: `${tabPill.width}px`,
                height: `${tabPill.height}px`,
              }}
              className="pointer-events-none absolute left-0 top-0 rounded-xl bg-blue-600 shadow-[0_4px_12px_rgba(37,99,235,0.4),inset_0_1px_0_0_rgba(255,255,255,0.35)] transition-[transform,width,height] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
            />
          )}

          {FILTER_TABS.map((tab, idx) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative z-10 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200 ${isActive
                    ? "text-white"
                    : "text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                  }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Лента */}
      <div className="space-y-4">
        {visiblePosts.length > 0 ? (
          visiblePosts.map((post) => (
            <Post
              key={post.id}
              post={post}
              currentUserId={userId}
              authorAvatar={post.authorId === userId ? avatar : undefined}
              onToggleLike={(id) => toggleLike(id, userId)}
              onToggleRepost={(id) => toggleRepost(id, userId)}
              onToggleBookmark={(id) => toggleBookmark(id, userId)}
              onUpdate={updatePost}
              onDelete={deletePost}
            />
          ))
        ) : (
          <div className="liquid-glass rounded-3xl border-dashed p-12 text-center">
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
              {posts.length === 0 ? "Publish your first post!" : "По выбранному фильтру постов нет"}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
