import { TauriTypes } from "$types";
import { translateForms } from "@hooks/translate.hook";
import { Tabs } from "@mantine/core";
import { UseFormReturnType } from "@mantine/form";
import { useState } from "react";
import { HttpServerPanel } from "./Tabs/HttpServer";
import { LogPanel } from "./Tabs/Log";
import { WFInventoryPanel } from "./Tabs/WFInventory";

export type AdvancedPanelProps = {
  form: UseFormReturnType<TauriTypes.Settings>;
};

export const AdvancedPanel = ({ form }: AdvancedPanelProps) => {
  // Translate general
  const translateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForms(`settings.tabs.advanced.${key}`, { ...context }, i18Key);

  const tabs = [
    {
      label: translateForm("http_server.title"),
      component: <HttpServerPanel form={form} />,
      id: "http_server",
    },
    {
      label: translateForm("log.title"),
      component: <LogPanel form={form} />,
      id: "log",
    },
    {
      label: translateForm("wf_inventory.title"),
      component: <WFInventoryPanel form={form} />,
      id: "wf_inventory",
    },
  ];

  const [activeTab, setActiveTab] = useState<string>(tabs[0].id);

  return (
    <Tabs h={"82vh"} orientation="vertical" value={activeTab} onChange={(value) => setActiveTab(value || tabs[0].id)}>
      <Tabs.List>
        {tabs.map((tab) => (
          <Tabs.Tab value={tab.id} key={tab.id}>
            {tab.label}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      {tabs.map((tab) => (
        <Tabs.Panel value={tab.id} key={tab.id}>
          {tab.component}
        </Tabs.Panel>
      ))}
    </Tabs>
  );
};

