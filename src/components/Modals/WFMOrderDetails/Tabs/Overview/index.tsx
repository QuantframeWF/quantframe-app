import { Button, Center, Divider, Grid, Group, TextInput, Title } from "@mantine/core";
import { PriceHistory, SubType, TauriTypes, WFMarketTypes } from "$types";
import { translateEnums, translateModals } from "@hooks/translate.hook";
import dayjs from "dayjs";
import { ItemComponents } from "@components/DataDisplay/ItemComponents";
import { PriceHistoryListItem } from "@components/DataDisplay/PriceHistoryListItem";

interface ItemProperties {
  closed_avg: number;
  highest_price: number;
  wfm_url: string;
  item_id: string;
  name: string;
  image: string;
  lowest_price: number;
  operations: string[];
  order_id: string;
  orders: WFMarketTypes.Order<any>[];
  profit: number;
  quantity: number;
  sub_type: SubType;
  t_type?: TauriTypes.CacheTradableItemSubType;
  price_history: PriceHistory[];
  components?: TauriTypes.ItemComponent[];
}

export type OverviewTabProps = {
  value: WFMarketTypes.Order<ItemProperties> | undefined;
};

export function OverviewTab({ value }: OverviewTabProps) {
  // Translate general
  const translateTab = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateModals(`wfm_order_details.tabs.overview.${key}`, { ...context }, i18Key);
  const translateFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateTab(`fields.${key}`, { ...context }, i18Key);
  const translateButtons = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateTab(`buttons.${key}`, { ...context }, i18Key);
  const translateStockStatus = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateEnums(`order_type.${key}`, { ...context }, i18Key);
  if (!value) return <></>;
  const { properties } = value;
  return (
    <Grid>
      <Grid.Col span={6}>
        <Group grow>
          <TextInput label={translateFields("created_at")} value={dayjs(value?.createdAt).format("DD/MM/YYYY HH:mm:ss")} readOnly />
          <TextInput label={translateFields("updated_at")} value={dayjs(value?.updatedAt).format("DD/MM/YYYY HH:mm:ss")} readOnly />
        </Group>
        <Group grow>
          <TextInput
            label={translateFields("order_type")}
            data-order-type={value?.type}
            data-color-mode="text"
            value={translateStockStatus(value?.type || "")}
            readOnly
          />
        </Group>
        <Group grow>
          <TextInput label={translateFields("platinum")} value={value?.platinum || "N/A"} readOnly />
          <TextInput label={translateFields("quantity")} value={value?.quantity || "N/A"} readOnly />
          <TextInput label={translateFields("per_trade")} value={value?.per_trade || "N/A"} readOnly />
        </Group>
        <Divider mt={"md"} />
        <Group grow>
          <TextInput label={translateFields("closed_avg")} value={properties?.closed_avg || "N/A"} readOnly />
          <TextInput label={translateFields("profit")} value={properties?.profit || "N/A"} readOnly />
          <TextInput label={translateFields("highest_price")} value={properties?.highest_price || "N/A"} readOnly />
          <TextInput label={translateFields("lowest_price")} value={properties?.lowest_price || "N/A"} readOnly />
        </Group>
        {properties?.components && properties.components.length > 0 && (
          <>
            <Divider mt={"md"} />
            <ItemComponents components={properties.components} />
          </>
        )}
        <Divider mt={"md"} />
        <Button
          mt={"md"}
          color="blue"
          variant="outline"
          onClick={() => {
            open(`https://warframe.market/items/${properties?.wfm_url}`);
          }}
        >
          {translateButtons("wfm")}
        </Button>
      </Grid.Col>
      <Grid.Col span={6}>
        <Title order={3}>{translateFields("listed")}</Title>
        {properties && properties?.price_history && properties?.price_history?.length <= 0 && (
          <Center h={"90%"}>
            <Title order={3}>{translateFields("no_listed")}</Title>
          </Center>
        )}
        {properties &&
          properties?.price_history &&
          properties?.price_history.length > 0 &&
          properties?.price_history
            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
            .slice(0, 5)
            .map((price, index) => <PriceHistoryListItem key={index} history={price} />)}
      </Grid.Col>
    </Grid>
  );
}

