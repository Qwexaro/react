import type React from "react";
import { useEffect, useRef, useState } from "react";
import { Check, Upload, Trash2, Sun, Moon, AlertCircle } from "lucide-react";
import { useUser } from "../context/User.Context.js";
import { useTheme } from "../context/Theme.Context.js";
import { usePosts } from "../context/Posts.Context.js";

const MAX_AVATAR_SIZE_MB = 2;

export default function Settings(): React.JSX.Element {
  const { userId, userName, setUserName, avatar, setAvatar } = useUser();
  const { theme, toggleTheme } = useTheme();
  const { migrateUserIdentity } = usePosts();

  const [draftName, setDraftName] = useState<string>(userName);
  const [confirmingName, setConfirmingName] = useState<boolean>(false);
  const [nameFeedback, setNameFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [avatarError, setAvatarError] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraftName(userName);
  }, [userName]);

  const trimmedDraft = draftName.trim();
  const hasNameChanged = trimmedDraft !== userName;

  const handleRequestNameChange = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setNameFeedback(null);

    if (!trimmedDraft) {
      setNameFeedback({ type: "error", text: "Имя пользователя не может быть пустым." });
      return;
    }

    if (trimmedDraft.length < 2) {
      setNameFeedback({ type: "error", text: "Минимальная длина имени - 2 символа." });
      return;
    }

    if (!hasNameChanged) return;
    setConfirmingName(true);
  };

  const handleConfirmNameChange = () => {
    if (!trimmedDraft) return;
    const newUserId = `user_${trimmedDraft.toLowerCase()}`;

    migrateUserIdentity(userId, newUserId, trimmedDraft);
    setUserName(trimmedDraft);
    setConfirmingName(false);
    setNameFeedback({
      type: "success",
      text: `Имя успешно изменено на "${trimmedDraft}". Все ваши посты и реакции обновлены.`,
    });
  };

  const handleCancelNameChange = () => {
    setDraftName(userName);
    setConfirmingName(false);
    setNameFeedback(null);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAvatarError("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setAvatarError("Выберите файл изображения (PNG, JPG, WEBP).");
      return;
    }

    if (file.size > MAX_AVATAR_SIZE_MB * 1024 * 1024) {
      setAvatarError(`Размер файла не должен превышать ${MAX_AVATAR_SIZE_MB} МБ.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatar(reader.result);
      }
    };
    reader.onerror = () => {
      setAvatarError("Не удалось прочитать изображение.");
    };
    reader.readAsDataURL(file);

    e.target.value = "";
  };

  const handleRemoveAvatar = () => {
    setAvatar("");
    setAvatarError("");
  };

  return (
    <section className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Настройки профиля
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Управление данными аккаунта, фотографией профиля и темой оформления
        </p>
      </div>

      {/* Блок имени и аватара */}
      <div className="liquid-glass mb-6 rounded-3xl p-6 sm:p-8">
        <form
          onSubmit={handleRequestNameChange}
          className="border-b border-slate-200/80 pb-6 dark:border-white/12"
        >
          <label
            htmlFor="username-input"
            className="mb-2 block text-sm font-bold text-slate-900 dark:text-white"
          >
            Имя пользователя
          </label>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="username-input"
              type="text"
              value={draftName}
              onChange={(e) => {
                setDraftName(e.target.value);
                setConfirmingName(false);
                if (nameFeedback) setNameFeedback(null);
              }}
              placeholder="Введите новое имя"
              className="flex-1 rounded-xl border border-slate-300 bg-slate-100/85 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/15 dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:placeholder:text-slate-400 dark:focus:border-blue-500 dark:focus:bg-slate-950"
            />

            {!confirmingName && (
              <button
                type="submit"
                disabled={!hasNameChanged}
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(37,99,235,0.4),inset_0_1px_0_0_rgba(255,255,255,0.35)] transition hover:bg-blue-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Сменить имя
              </button>
            )}
          </div>

          {confirmingName && (
            <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 backdrop-blur-md sm:flex-row sm:items-center">
              <div className="flex items-start gap-2.5 text-sm text-amber-800 dark:text-amber-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Подтвердите смену имени с <strong>{userName}</strong> на{" "}
                  <strong>{trimmedDraft}</strong>?
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={handleConfirmNameChange}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-500"
                >
                  <Check className="h-3.5 w-3.5" />
                  Подтвердить
                </button>
                <button
                  type="button"
                  onClick={handleCancelNameChange}
                  className="rounded-xl border border-slate-300 bg-white/80 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15"
                >
                  Отмена
                </button>
              </div>
            </div>
          )}

          {nameFeedback && (
            <p
              className={`mt-3 text-xs font-semibold ${nameFeedback.type === "success"
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400"
                }`}
            >
              {nameFeedback.text}
            </p>
          )}
        </form>

        {/* Динамическая смена фото профиля */}
        <div className="flex flex-col items-start gap-5 pt-6 sm:flex-row sm:items-center">
          <div className="relative">
            {avatar ? (
              <img
                src={avatar}
                alt={userName}
                className="h-20 w-20 shrink-0 rounded-full object-cover ring-2 ring-slate-300 transition-all duration-200 dark:ring-white/20"
              />
            ) : (
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-blue-600 text-3xl font-bold text-white shadow-[0_6px_18px_rgba(37,99,235,0.4),inset_0_1px_0_0_rgba(255,255,255,0.35)]">
                {userName.charAt(0).toUpperCase() || "?"}
              </div>
            )}
          </div>

          <div className="flex-1">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Фото профиля</h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Обновляется мгновенно в шапке, профиле и во всех ваших публикациях (PNG, JPG, WEBP до{" "}
              {MAX_AVATAR_SIZE_MB} МБ).
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />

            <div className="mt-3 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-900 transition hover:bg-slate-200 dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
              >
                <Upload className="h-3.5 w-3.5" />
                {avatar ? "Заменить фото" : "Загрузить фото"}
              </button>

              {avatar && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/25 dark:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Удалить фото
                </button>
              )}
            </div>

            {avatarError && (
              <p className="mt-2.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                {avatarError}
              </p>
            )}
          </div>
        </div>
      </div>


      <div className="liquid-glass flex flex-col items-start justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Тема оформления
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Сейчас активен: {theme === "dark" ? "Ночной режим" : "Дневной режим"}
          </p>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-900 transition hover:bg-slate-200 dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
        >
          {theme === "dark" ? (
            <>
              <Sun className="h-4 w-4 text-amber-400" />
              <span>Переключить на день</span>
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-slate-700" />
              <span>Переключить на ночь</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
