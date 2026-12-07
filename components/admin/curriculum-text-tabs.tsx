import { getTranslations } from "next-intl/server";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { sourceLanguage } from "@/lib/admin/curriculum";
import { updateText } from "@/lib/admin/curriculum-actions";
import type { Language } from "@/lib/admin/curriculum-queries";
import type { TranslationKind } from "@/lib/admin/curriculum-translation";
import {
  CurriculumTextForm,
  type CurriculumText,
} from "./curriculum-text-form";

// An item's text with a tab for each language. English is the source; the
// other tabs edit its translations without changing English.
export async function CurriculumTextTabs({
  kind,
  id,
  languages,
  text,
}: {
  kind: TranslationKind;
  id: string;
  languages: Language[];
  text: { [language: string]: CurriculumText | undefined };
}) {
  const t = await getTranslations("Admin.curriculum");

  return (
    <Tabs defaultValue={sourceLanguage} className="gap-5">
      <TabsList>
        {languages.map((language) => (
          <TabsTrigger key={language.id} value={language.id}>
            {language.name}
          </TabsTrigger>
        ))}
      </TabsList>
      {languages.map((language) => (
        <TabsContent
          key={language.id}
          value={language.id}
          className="flex flex-col gap-5"
        >
          <p className="text-muted-foreground text-sm">
            {language.id === sourceLanguage
              ? t("sourceHint")
              : text[language.id]
                ? t("translationHint")
                : t("notTranslated")}
          </p>
          <CurriculumTextForm
            kind={kind}
            action={updateText.bind(null, kind, id, language.id)}
            values={text[language.id] ?? {}}
            language={language.id}
          />
        </TabsContent>
      ))}
    </Tabs>
  );
}
