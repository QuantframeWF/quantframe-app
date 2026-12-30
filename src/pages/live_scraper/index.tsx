import { LiveScraperControl } from "@components/Forms/LiveScraperControl";
import { useHasAlert } from "@hooks/useHasAlert.hook";
import { translatePages } from "@hooks/translate.hook";
import { Box, Container, Tabs } from "@mantine/core";
import { useLocalStorage } from "@mantine/hooks";
import classes from "./LiveScraper.module.css";
import { ItemPanel, RivenPanel, SyndicatePanel, WishListPanel } from "./Tabs";

export default function LiveScraperPage() {
  // Translate general
  const translateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translatePages(`live_scraper.${key}`, { ...context }, i18Key);
  const translateTabs = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForm(`tabs.${key}`, { ...context }, i18Key);

  const tabs = [
    {
      label: translateTabs("item.title"),
      component: (isActive: boolean) => <ItemPanel isActive={isActive} />,
      id: "item",
    },
    {
      label: translateTabs("riven.title"),
      component: (isActive: boolean) => <RivenPanel isActive={isActive} />,
      id: "riven",
    },
    {
      label: translateTabs("wish_list.title"),
      component: (isActive: boolean) => <WishListPanel isActive={isActive} />,
      id: "wish_list",
    },
    {
      label: translateTabs("syndicate.title"),
      component: (isActive: boolean) => <SyndicatePanel isActive={isActive} />,
      id: "syndicate",
    },
  ];

  const [activeTab, setActiveTab] = useLocalStorage<string>({
    key: "live_scraper.active_tab",
    defaultValue: tabs[0].id,
  });

  return (
    <Container size={"100%"}>
      <Box data-has-alert={useHasAlert()} className={classes.liveScraper}>
        <LiveScraperControl />
      </Box>
      <Tabs value={activeTab} onChange={(value) => setActiveTab(value || tabs[0].id)}>
        <Tabs.List>
          {tabs.map((tab) => (
            <Tabs.Tab value={tab.id} key={tab.id}>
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
    </Container>
  );
}
