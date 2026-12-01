
"use client";

import { useLanguage } from "@/components/common/LanguageProvider";

type Props = {
    title: string,
    subTitle:string,
}

function PageHeader({title, subTitle}: Props) {
  const { t } = useLanguage();

  return (
        <div className="space-y-5 lg:col-span-5 lg:pt-2">
          <h1 className="mb-1.5 text-4xl font-bold tracking-tight text-foreground">
            {t(title)}<span className="text-primary">.</span>
          </h1>
          <p className="max-w-80 text-base leading-relaxed text-muted-foreground sm:max-w-100">
            {t(subTitle)}
          </p>
        </div>
  );
}

export default PageHeader;
