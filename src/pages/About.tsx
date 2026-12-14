import type React from "react";

export default function About(): React.JSX.Element {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <header className="mb-6 border-b border-slate-100 pb-5 dark:border-slate-800">
          <h1 className="text-3xl font-extrabold tracking-tight text-blue-600 dark:text-blue-400">
            О нашей компании
          </h1>
          <p className="mt-2 inline-block rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
            Страница создана с использованием React + TypeScript + Tailwind CSS
          </p>
        </header>

        <section>
          <h2 className="mb-3 text-xl font-bold text-slate-900 dark:text-white">Кто мы такие?</h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Мы занимаемся разработкой современных веб-приложений с реактивным управлением состоянием,
            строгой типизацией и поддержкой дневной и ночной тем оформления.
          </p>
        </section>
      </div>
    </div>
  );
}
