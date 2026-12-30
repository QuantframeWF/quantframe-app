import { Accordion, Button, Grid, Group, JsonInput, Text, Title } from "@mantine/core";
import { translatePages } from "@hooks/translate.hook";
import { useAppContext } from "@contexts/app.context";
import { useAuthContext } from "@contexts/auth.context";
import { useLiveScraperContext } from "@contexts/liveScraper.context";
import { useQuery } from "@tanstack/react-query";
import api from "@api/index";
import { useEffect, useState } from "react";
import { DataTable } from "mantine-datatable";
interface StatesPanelProps {}
export const StatesPanel = ({}: StatesPanelProps) => {
  const { app_info, app_error, alerts, settings } = useAppContext();
  const { user } = useAuthContext();

  // Translate general
  const translateTabLogging = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translatePages(`debug.tabs.states.${key}`, { ...context }, i18Key);
  const translateDataGridColumns = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateTabLogging(`accordions.${key}`, { ...context }, i18Key);

  // State's
  const [tauriEvents, setTauriEvents] = useState<Array<{ event: string; count: number }>>([]);

  // Queries
  const { data: wfmState, refetch: refetchWfmState } = useQuery({
    queryKey: ["get_wfm_state"],
    queryFn: () => api.debug.get_wfm_state(),
    retry: false,
  });

  useEffect(() => {
    setTauriEvents(api.events.listener.getInfo());
  }, []);

  return (
    <Accordion>
      <Accordion.Item value="app_info">
        <Accordion.Control>{translateDataGridColumns("app_info")}</Accordion.Control>
        <Accordion.Panel>
          <JsonInput
            value={JSON.stringify(app_info, null, 2)}
            validationError="Invalid JSON"
            formatOnBlur
            autosize
            minRows={10}
            maxRows={20}
            readOnly
            style={{ width: "100%" }}
          />
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item value="app_error">
        <Accordion.Control>{translateDataGridColumns("app_error")}</Accordion.Control>
        <Accordion.Panel>
          <JsonInput
            value={JSON.stringify(app_error, null, 2)}
            validationError="Invalid JSON"
            formatOnBlur
            autosize
            minRows={10}
            maxRows={20}
            readOnly
            style={{ width: "100%" }}
          />
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item value="alerts">
        <Accordion.Control>{translateDataGridColumns("alerts")}</Accordion.Control>
        <Accordion.Panel>
          <JsonInput
            value={JSON.stringify(alerts, null, 2)}
            validationError="Invalid JSON"
            formatOnBlur
            autosize
            minRows={10}
            maxRows={20}
            readOnly
            style={{ width: "100%" }}
          />
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item value="settings">
        <Accordion.Control>{translateDataGridColumns("settings")}</Accordion.Control>
        <Accordion.Panel>
          <JsonInput
            value={JSON.stringify(settings, null, 2)}
            validationError="Invalid JSON"
            formatOnBlur
            autosize
            minRows={10}
            maxRows={20}
            readOnly
            style={{ width: "100%" }}
          />
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item value="user">
        <Accordion.Control>{translateDataGridColumns("user")}</Accordion.Control>
        <Accordion.Panel>
          <JsonInput
            value={JSON.stringify(user, null, 2)}
            validationError="Invalid JSON"
            formatOnBlur
            autosize
            minRows={10}
            maxRows={20}
            readOnly
            style={{ width: "100%" }}
          />
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item value="live_scraper">
        <Accordion.Control>{translateDataGridColumns("live_scraper")}</Accordion.Control>
        <Accordion.Panel>
          <JsonInput
            value={JSON.stringify(useLiveScraperContext(), null, 2)}
            validationError="Invalid JSON"
            formatOnBlur
            autosize
            minRows={10}
            maxRows={20}
            readOnly
            style={{ width: "100%" }}
          />
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item value="wfm_state">
        <Accordion.Control>{translateDataGridColumns("wfm_state")}</Accordion.Control>
        <Accordion.Panel>
          <Group>
            <Button mb={"md"} onClick={() => refetchWfmState()}>
              Refetch
            </Button>
            <Text>Order Limit: {wfmState?.order_limit || "N/A"}</Text>
          </Group>
          <Grid>
            <Grid.Col span={3}>
              <DataTable
                records={Object.entries(wfmState?.tracking || {}).map(([event, count]) => ({ event, count }))}
                idAccessor={"event"}
                columns={[
                  { accessor: "event", title: "Event" },
                  { accessor: "count", title: "Listener Count" },
                ]}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <DataTable
                records={Object.entries(wfmState?.limiters || {}).map(([key, data]) => ({
                  key,
                  limit: (data as any).limit,
                  wait_time_sec: (data as any).wait_time_sec,
                  quota_type: (data as any).quota_type,
                }))}
                idAccessor={"key"}
                columns={[
                  { accessor: "key", title: "Key" },
                  { accessor: "limit", title: "Limit" },
                  { accessor: "wait_time_sec", title: "Wait Time (sec)" },
                  { accessor: "quota_type", title: "Quota Type" },
                ]}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <Title order={3} mb={"md"}>
                Buy Orders: {wfmState?.user_orders.buy_orders.length || 0}
              </Title>
              <JsonInput
                value={JSON.stringify(wfmState?.user_orders.buy_orders || {}, null, 2)}
                validationError="Invalid JSON"
                formatOnBlur
                autosize
                minRows={10}
                maxRows={20}
                readOnly
                style={{ width: "100%" }}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <Title order={3} mb={"md"}>
                Sell Orders: {wfmState?.user_orders.sell_orders.length || 0}
              </Title>
              <JsonInput
                value={JSON.stringify(wfmState?.user_orders.sell_orders || {}, null, 2)}
                validationError="Invalid JSON"
                formatOnBlur
                autosize
                minRows={10}
                maxRows={20}
                readOnly
                style={{ width: "100%" }}
              />
            </Grid.Col>
          </Grid>
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item value="tauri_events">
        <Accordion.Control>{translateDataGridColumns("tauri_events")}</Accordion.Control>
        <Accordion.Panel>
          <DataTable
            records={tauriEvents}
            idAccessor={"event"}
            columns={[
              { accessor: "event", title: "Event" },
              { accessor: "count", title: "Listener Count" },
            ]}
          />
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion>
  );
};
