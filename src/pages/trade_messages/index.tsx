import { useMemo } from "react";
import { Tabs } from "@mantine/core";
import { translatePages } from "@hooks/translate.hook";
import { ItemPanel, RivenPanel, CustomPanel } from "./Tabs";
import { useLocalStorage } from "@mantine/hooks";
import classes from "./TradeMessages.module.css";
import { useHasAlert } from "@hooks/useHasAlert.hook";

export default function TradeMessagesPage() {
  // Translate general
  const translateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translatePages(`trade_messages.${key}`, { ...context }, i18Key);
  const translateTabs = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForm(`tabs.${key}`, { ...context }, i18Key);

  const tabs = useMemo(() => [
    {
      label: translateTabs("item.title"),
      component: (isActive: boolean) => <ItemPanel isActive={isActive} />,
      id: "item",
    },
    {
      label: translateTabs("custom.title"),
      component: (isActive: boolean) => <CustomPanel isActive={isActive} />,
      id: "custom",
    },
    {
      label: translateTabs("riven.title"),
      component: (isActive: boolean) => <RivenPanel isActive={isActive} />,
      id: "riven",
      isPremium: true,
    },
  ], []);

  const [activeTab, setActiveTab] = useLocalStorage<string>({
    key: "trade_messages_active_tab",
    defaultValue: tabs[0].id,
  });

  return (
    <Tabs value={activeTab} onChange={(value) => setActiveTab(value || tabs[0].id)} data-has-alert={useHasAlert()} className={classes.tabs}>
      <Tabs.List>
        {tabs.map((tab) => (
          <Tabs.Tab value={tab.id} key={tab.id} rightSection={tab.isPremium ? "👑" : undefined}>
            {tab.label}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      {tabs.map((tab) => (
        <Tabs.Panel value={tab.id} key={tab.id}>
          {activeTab === tab.id && tab.component(true)}
        </Tabs.Panel>
      ))}
    </Tabs>
  );
}
