import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { env } from "../../../config/env";
import { ROUTES } from "../../../config/routes.config";
import { usePageMeta } from "../../../utils/usePageMeta";

export interface LegalSection {
  title: string;
  body: string;
}

interface LegalPageLayoutProps {
  title: string;
  description: string;
  path: string;
  sections?: LegalSection[];
  children?: ReactNode;
}

export function LegalPageLayout({
  title,
  description,
  path,
  sections,
  children,
}: LegalPageLayoutProps) {
  usePageMeta(`${title} | ${env.appName}`, description, path);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-8">
      <Link
        to={ROUTES.ROOT}
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-sky-700 hover:text-sky-900 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-cyan-300 dark:hover:text-cyan-100"
      >
        <ArrowLeft size={18} aria-hidden="true" />
        Quay lại {env.appName}
      </Link>

      <article className="mt-10 min-w-0 sm:mt-12">
        <header className="pb-8 text-center">
          <h1 className="text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            {title}
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">
            {description}
          </p>
        </header>

        <div className="mt-10 space-y-10">
          {sections?.map((section, index) => (
            <section key={section.title}>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                {index + 1}. {section.title}
              </h2>
              <p className="mt-3 pl-6 text-base leading-8 text-slate-700 dark:text-slate-300">
                {section.body}
              </p>
            </section>
          ))}
          {children}
        </div>
      </article>
    </div>
  );
}
