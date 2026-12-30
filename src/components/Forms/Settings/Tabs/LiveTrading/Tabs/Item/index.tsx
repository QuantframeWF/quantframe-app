import { TauriTypes } from "$types";
import { translateForms } from "@hooks/translate.hook";
import { Accordion } from "@mantine/core";
import { WTBItemAccordion } from "./Accordion/WTB";
import { WTSItemAccordion } from "./Accordion/WTS";
import { SummaryAccordion } from "./Accordion/Summary";
import { UseFormReturnType } from "@mantine/form";

export type ItemPanelProps = {
  form: UseFormReturnType<TauriTypes.Settings>;
};

export const ItemPanel = ({ form }: ItemPanelProps) => {
  // Translate general
  const translateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForms(`settings.${key}`, { ...context }, i18Key);
  const translateTabs = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForm(`tabs.${key}`, { ...context }, i18Key);

  const tabs = [
    {
      label: translateTabs("live_scraper.item.wtb.title"),
      component: <WTBItemAccordion form={form} />,
      id: "wtb",
    },
    {
      label: translateTabs("live_scraper.item.wts.title"),
      component: <WTSItemAccordion form={form} />,
      id: "wts",
    },
    {
      label: translateTabs("live_scraper.item.summary.title"),
      component: <SummaryAccordion value={form.values.live_scraper.items} />,
      id: "summary",
    },
  ];

  return (
    <Accordion defaultValue={tabs[0].id}>
      {tabs.map((tab) => (
        <Accordion.Item value={tab.id} key={tab.id}>
          <Accordion.Control>{tab.label}</Accordion.Control>
          <Accordion.Panel>{tab.component}</Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion>
  );
};

