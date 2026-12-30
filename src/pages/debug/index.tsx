import { Container, Tabs } from "@mantine/core";
import { translatePages } from "@hooks/translate.hook";
import { LoggingPanel } from "./tabs/logging";
import { StatesPanel } from "./tabs/states";
import classes from "./Debug.module.css";
import { useHasAlert } from "@hooks/useHasAlert.hook";
import { DebuggingPanel } from "./tabs/debugging";
import { EELogPanel } from "./tabs/EELog";
export default function DebugPage() {
  // Translate general
  const translate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) => translatePages(`debug.${key}`, { ...context }, i18Key);
  const translateTabs = (key: string, context?: { [key: string]: any }, i18Key?: boolean) => translate(`tabs.${key}`, { ...context }, i18Key);

  const tabs = [
    { label: translateTabs("logging.title"), component: <LoggingPanel />, id: "logging" },
    { label: translateTabs("states.title"), component: <StatesPanel />, id: "states" },
    { label: translateTabs("debugging.title"), component: <DebuggingPanel />, id: "debugging" },
    { label: translateTabs("ee_log.title"), component: <EELogPanel />, id: "ee_log" },
  ];
  return (
    <Container p={20} size={"900%"} className={`${classes.container} ${useHasAlert() ? classes.alert : ""}`}>
      <Tabs defaultValue={tabs[0].id}>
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
    </Container>
  );
}
