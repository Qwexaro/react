import type React from "react";
import { useState } from "react";
import { usePosts } from "../context/Posts.Context.js";
import { useUser } from "../context/User.Context.js";

export default function Profile(): React.JSX.Element {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const { posts, addPost, setPosts } = usePosts();
  const { userId, userName, avatar } = useUser();

  const handleAddPost = (event: React.FormEvent): void => {
    event.preventDefault();

    if (!title.trim() || !text.trim()) {
      setError("Заполните заголовок и текст");
      return;
    }

    addPost({
      authorId: userId,
      author: userName,
      title,
      text,
    });

    setTitle("");
    setText("");
    setError("");
  };

  const clearMyPosts = (): void => {
    setPosts((prev) => prev.filter((post) => post.authorId !== userId));
  };

  const hasMyPosts = posts.some((post) => post.authorId === userId);

  return (
    <section className="mx-auto max-w-3xl px-4 py-8">
      <div className="liquid-glass rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-4 border-b border-slate-200/80 pb-6 dark:border-white/10">
          {avatar ? (
            <img
              src={avatar}
              alt="avatar"
              className="h-14 w-14 rounded-full object-cover ring-2 ring-slate-300 dark:ring-white/15"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white shadow-[0_4px_14px_rgba(37,99,235,0.35),inset_0_1px_0_0_rgba(255,255,255,0.35)]">
              {userName.charAt(0).toUpperCase() || "?"}
            </div>
          )}
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{userName}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              @{userName.toLowerCase()}_dev
            </p>
          </div>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleAddPost}>
          {error && (
            <p className="rounded-xl border border-rose-500/20 bg-rose-500/15 px-4 py-2.5 text-sm font-medium text-rose-600 backdrop-blur-md dark:text-rose-400">
              {error}
            </p>
          )}

          <input
            type="text"
            placeholder="Заголовок"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-100/85 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15 dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:placeholder:text-slate-400 dark:focus:border-blue-500 dark:focus:bg-slate-950"
          />

          <textarea
            rows={4}
            placeholder="text for post"
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-100/85 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15 dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:placeholder:text-slate-400 dark:focus:border-blue-500 dark:focus:bg-slate-950"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(37,99,235,0.35),inset_0_1px_0_0_rgba(255,255,255,0.35)] transition hover:bg-blue-500 active:scale-95"
            >
              Опубликовать
            </button>

            {hasMyPosts && (
              <button
                type="button"
                onClick={clearMyPosts}
                className="rounded-xl bg-rose-500/15 px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-500/25 dark:text-rose-400"
              >
                Удалить мои посты
              </button>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
