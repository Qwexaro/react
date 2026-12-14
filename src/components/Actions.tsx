import React from "react";
import { Heart, Repeat2, Bookmark } from "lucide-react";

interface ActionsProps {
  likesCount: number;
  repostsCount: number;
  isLiked: boolean;
  isReposted: boolean;
  isBookmarked: boolean;
  onToggleLike: () => void;
  onToggleRepost: () => void;
  onToggleBookmark: () => void;
}

export default function Actions({
  likesCount,
  repostsCount,
  isLiked,
  isReposted,
  isBookmarked,
  onToggleLike,
  onToggleRepost,
  onToggleBookmark,
}: ActionsProps): React.JSX.Element {
  return (
    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleLike}
          aria-pressed={isLiked}
          aria-label={isLiked ? "Убрать лайк" : "Поставить лайк"}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold transition active:scale-95 ${isLiked
              ? "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400"
              : "bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
            }`}
        >
          <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
          <span className="tabular-nums">{likesCount}</span>
        </button>

        <button
          type="button"
          onClick={onToggleRepost}
          aria-pressed={isReposted}
          aria-label={isReposted ? "Отменить репост" : "Сделать репост"}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold transition active:scale-95 ${isReposted
              ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
              : "bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-400"
            }`}
        >
          <Repeat2 className="h-4 w-4" />
          <span className="tabular-nums">{repostsCount}</span>
        </button>
      </div>

      <button
        type="button"
        onClick={onToggleBookmark}
        aria-pressed={isBookmarked}
        aria-label={isBookmarked ? "Убрать из закладок" : "В закладки"}
        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${isBookmarked
            ? "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400"
            : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
          }`}
      >
        <Bookmark className={`h-4 w-4 ${isBookmarked ? "fill-current" : ""}`} />
        <span className="hidden sm:inline">{isBookmarked ? "Сохранено" : "В закладки"}</span>
      </button>
    </div>
  );
}
