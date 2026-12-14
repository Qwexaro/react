import React, { useState } from "react";
import { Pencil, Trash2, Check, X, Repeat2 } from "lucide-react";
import Actions from "./Actions.js";
import type { PostCardProps } from "./structures/Post.Card.Props.js";

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(timestamp);
}

export default function Post({
  post,
  currentUserId,
  authorAvatar,
  onToggleLike,
  onToggleRepost,
  onToggleBookmark,
  onUpdate,
  onDelete,
}: PostCardProps): React.JSX.Element {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(post.title);
  const [editText, setEditText] = useState(post.text);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isAuthor = post.authorId === currentUserId;
  const isLiked = post.likedBy.includes(currentUserId);
  const isReposted = post.repostedBy.includes(currentUserId);
  const isBookmarked = post.bookmarkedBy.includes(currentUserId);

  const handleSaveEdit = () => {
    if (!editTitle.trim() || !editText.trim()) return;
    onUpdate(post.id, { title: editTitle, text: editText });
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditTitle(post.title);
    setEditText(post.text);
    setIsEditing(false);
  };

  return (
    <article className="liquid-glass rounded-3xl p-6 transition hover:-translate-y-0.5 hover:shadow-[0_14px_40px_rgba(15,23,42,0.1)] dark:hover:shadow-[0_14px_40px_rgba(0,0,0,0.55)]">
      {isReposted && (
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-700 backdrop-blur-md dark:text-emerald-400">
          <Repeat2 className="h-3.5 w-3.5" />
          <span>Вы репостнули эту запись</span>
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {authorAvatar ? (
            <img
              src={authorAvatar}
              alt={post.author}
              className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-slate-300/80 dark:ring-white/15"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600/90 text-sm font-bold text-white shadow-[0_4px_12px_rgba(37,99,235,0.35),inset_0_1px_0_0_rgba(255,255,255,0.35)]">
              {post.author.charAt(0).toUpperCase() || "?"}
            </div>
          )}
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">{post.author}</p>
            <time className="text-xs text-slate-500 dark:text-slate-400">
              {formatDate(post.createdAt)}
            </time>
          </div>
        </div>

        {isAuthor && !isEditing && (
          <div className="flex items-center gap-1.5">
            {confirmDelete ? (
              <>
                <button
                  type="button"
                  onClick={() => onDelete(post.id)}
                  className="rounded-lg bg-rose-600/90 px-2.5 py-1 text-xs font-semibold text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.25)] backdrop-blur-md transition hover:bg-rose-600"
                >
                  Удалить
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-lg border border-slate-300/80 bg-white/75 px-2.5 py-1 text-xs font-semibold text-slate-700 backdrop-blur-md transition hover:bg-white dark:border-white/10 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/15"
                >
                  Отмена
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  aria-label="Редактировать пост"
                  className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-200"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  aria-label="Удалить пост"
                  className="rounded-xl p-2 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {isEditing ? (
        <div className="mt-4 space-y-3">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-100/85 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:focus:bg-slate-950"
          />
          <textarea
            rows={3}
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-100/85 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:focus:bg-slate-950"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:border-white/10 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/15"
            >
              <X className="h-3.5 w-3.5" /> Отмена
            </button>
            <button
              type="button"
              onClick={handleSaveEdit}
              className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-[0_4px_12px_rgba(37,99,235,0.35),inset_0_1px_0_0_rgba(255,255,255,0.3)] hover:bg-blue-500"
            >
              <Check className="h-3.5 w-3.5" /> Сохранить
            </button>
          </div>
        </div>
      ) : (
        <>
          <h2 className="mt-4 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            {post.title}
          </h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {post.text}
          </p>
        </>
      )}

      <Actions
        likesCount={post.likedBy.length}
        repostsCount={post.repostedBy.length}
        isLiked={isLiked}
        isReposted={isReposted}
        isBookmarked={isBookmarked}
        onToggleLike={() => onToggleLike(post.id)}
        onToggleRepost={() => onToggleRepost(post.id)}
        onToggleBookmark={() => onToggleBookmark(post.id)}
      />
    </article>
  );
}
