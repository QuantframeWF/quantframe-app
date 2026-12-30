import { Container, Tabs } from "@mantine/core";
import { translatePages } from "@hooks/translate.hook";
import classes from "./WFInventory.module.css";
import { useHasAlert } from "@hooks/useHasAlert.hook";
import { RivenPanel } from "./Tabs/Rivens";
import { useState } from "react";
export default function WfInventoryPage() {
  // Translate general
  const translate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translatePages(`wf_inventory.${key}`, { ...context }, i18Key);
  const translateTabs = (key: string, context?: { [key: string]: any }, i18Key?: boolean) => translate(`tabs.${key}`, { ...context }, i18Key);

  const tabs = [{ label: translateTabs("riven.title"), component: (isActive: boolean) => <RivenPanel isActive={isActive} />, id: "riven" }];
  const [activeTab, setActiveTab] = useState(tabs[0].id);
  return (
    <Container p={0} fluid className={`${classes.container} ${useHasAlert() ? classes.alert : ""}`}>
      <Tabs value={activeTab} onChange={(value) => setActiveTab(value || tabs[0].id)} orientation="vertical">
        <Tabs.List>
          {tabs.map((tab) => (
            <Tabs.Tab value={tab.id} key={tab.id}>
              {tab.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        {tabs.map((tab) => (
          <Tabs.Panel value={tab.id} key={tab.id}>
            {tab.component(activeTab === tab.id)}
          </Tabs.Panel>
        ))}
      </Tabs>
    </Container>
  );
}
