import { Box, Grid, Group, NumberFormatter, Paper, SimpleGrid } from "@mantine/core";
import { useEffect, useState } from "react";
import { QuantframeApiTypes, TauriTypes } from "$types";
import { useQueries } from "./queries";
import { SearchField } from "@components/Forms/SearchField";
import { translateCommon, translatePages } from "@hooks/translate.hook";
import classes from "../../TradingAnalytics.module.css";
import { DataTable } from "mantine-datatable";
import { getSafePage } from "@utils/helper";
import { useHasAlert } from "@hooks/useHasAlert.hook";
import { SelectItemTags } from "@components/Forms/SelectItemTags";
import dayjs from "dayjs";
import { useForm } from "@mantine/form";
import { DatePickerInput } from "@mantine/dates";
import { ActionWithTooltip } from "@components/Shared/ActionWithTooltip";
import { faDownload } from "@fortawesome/free-solid-svg-icons";
import { HasPermission } from "@api/index";
import { useMutations } from "./mutations";
import { Loading } from "@components/Shared/Loading";
import { MinMax } from "@components/Forms/MinMax";
import { ItemName } from "@components/DataDisplay/ItemName";
interface ItemPanelProps {
  isActive?: boolean;
}

export const ItemPanel = ({ isActive }: ItemPanelProps = {}) => {
  // States For DataGrid
  const queryData = useForm({
    initialValues: { page: 1, limit: 10, query: "" } as QuantframeApiTypes.ItemPriceControllerGetListParams,
    validate: {
      to_date: (value: string | undefined) => {
        const fromDate = queryData.values.from_date;
        if (!fromDate) return true;
        const to_date = dayjs(value).format("YYYY-MM-DD");
        if (dayjs(to_date).diff(dayjs(fromDate), "day") > 90) return true;
        if (!dayjs(to_date).isBefore(dayjs().subtract(1, "day"))) return true;
        return false;
      },
    },
  });

  // Translate general
  const translate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translatePages(`trading_analytics.${key}`, { ...context }, i18Key);
  const translateTabItem = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translate(`tabs.item.${key}`, { ...context }, i18Key);
  const translateDataGridColumns = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateTabItem(`datatable.columns.${key}`, { ...context }, i18Key);

  // States
  const [filterOpened, setFilterOpened] = useState<boolean>(false);
  const [dates, setDates] = useState<[string | null, string | null]>([null, null]);
  const [canExport, setCanExport] = useState<boolean>(false);

  // Check permissions for export on mount
  useEffect(() => {
    HasPermission(TauriTypes.PermissionsFlags.EXPORT_DATA).then((res) => setCanExport(res));
  }, []);
  // Queries
  const { paginationQuery, refetchQueries } = useQueries({ queryData: queryData.values, isActive });

  // Mutations
  const { exportMutation } = useMutations({ refetchQueries });
  useEffect(() => {
    if (dates[0] && dates[1] && dates[0] > dates[1]) return;
    if (dates[0]) queryData.setFieldValue("from_date", dates[0]);
    if (dates[1]) queryData.setFieldValue("to_date", dates[1]);
  }, [dates]);

  const IsLoading = () => (paginationQuery.isFetching || exportMutation.isPending) && isActive;

  return (
    <Box p={"md"}>
      <SearchField
        value={queryData.values.query || ""}
        onSearch={() => {
          queryData.validate();
          if (queryData.isValid()) refetchQueries();
        }}
        searchDisabled={paginationQuery.isLoading}
        onChange={(text) => queryData.setFieldValue("query", text)}
        onFilterToggle={(s) => setFilterOpened(s)}
        rightSectionWidth={295}
        rightSection={
          <Group gap={3}>
            <DatePickerInput
              required
              placeholder={translateTabItem("date_range_placeholder")}
              minDate={dayjs(queryData.values.to_date).subtract(90, "day").format("YYYY-MM-DD")}
              maxDate={dayjs().subtract(1, "day").format("YYYY-MM-DD")}
              w={200}
              type="range"
              valueFormat="YYYY MMM DD"
              value={dates}
              onChange={setDates}
              error={queryData.errors.from_date || queryData.errors.to_date}
            />
            <ActionWithTooltip
              tooltip={translateTabItem("export_json_tooltip")}
              icon={faDownload}
              iconProps={{ size: "xs" }}
              actionProps={{ size: "sm", disabled: !canExport || IsLoading() }}
              onClick={() => exportMutation.mutate(queryData.values)}
            />
          </Group>
        }
        filter={
          <Paper p={"sm"} mt={"md"}>
            <Grid>
              <Grid.Col span={3}>
                <SelectItemTags value={queryData.values.tags || []} onChange={(value) => queryData.setFieldValue("tags", value)} />
              </Grid.Col>
              <Grid.Col span={9}>
                <SimpleGrid cols={3} spacing={"sm"}>
                  <MinMax
                    label={translateTabItem("volume_label")}
                    value={{ min: queryData.values.volume_gt, max: queryData.values.volume_lt }}
                    onChange={(value) => {
                      queryData.setFieldValue("volume_gt", value?.min);
                      queryData.setFieldValue("volume_lt", value?.max);
                    }}
                  />
                  <MinMax
                    label={translateTabItem("supply_label")}
                    value={{ min: queryData.values.supply_gt, max: queryData.values.supply_lt }}
                    onChange={(value) => {
                      queryData.setFieldValue("supply_gt", value?.min);
                      queryData.setFieldValue("supply_lt", value?.max);
                    }}
                  />
                  <MinMax
                    label={translateTabItem("demand_label")}
                    value={{ min: queryData.values.demand_gt, max: queryData.values.demand_lt }}
                    onChange={(value) => {
                      queryData.setFieldValue("demand_gt", value?.min);
                      queryData.setFieldValue("demand_lt", value?.max);
                    }}
                  />
                  <MinMax
                    label={translateTabItem("min_price_label")}
                    value={{ min: queryData.values.min_price_gt, max: queryData.values.min_price_lt }}
                    onChange={(value) => {
                      queryData.setFieldValue("min_price_gt", value?.min);
                      queryData.setFieldValue("min_price_lt", value?.max);
                    }}
                  />
                  <MinMax
                    label={translateTabItem("max_price_label")}
                    value={{ min: queryData.values.max_price_gt, max: queryData.values.max_price_lt }}
                    onChange={(value) => {
                      queryData.setFieldValue("max_price_gt", value?.min);
                      queryData.setFieldValue("max_price_lt", value?.max);
                    }}
                  />
                </SimpleGrid>
              </Grid.Col>
            </Grid>
          </Paper>
        }
      />
      <DataTable
        className={`${classes.databaseItem} ${useHasAlert() ? classes.alert : ""} ${filterOpened ? classes.filterOpened : ""}`}
        mt={"md"}
        striped
        customLoader={<Loading />}
        fetching={IsLoading()}
        records={IsLoading() ? [] : paginationQuery.data?.results || []}
        page={getSafePage(queryData.values.page, paginationQuery.data?.total_pages)}
        onPageChange={(page) => queryData.setFieldValue("page", page)}
        totalRecords={paginationQuery.data?.total || 0}
        recordsPerPage={queryData.values.limit || 10}
        recordsPerPageOptions={[5, 10, 15, 20, 25, 50, 100]}
        onRecordsPerPageChange={(limit) => queryData.setFieldValue("limit", limit)}
        idAccessor={(record) => record.uuid}
        sortStatus={{
          columnAccessor: queryData.values.sort_by || "name",
          direction: queryData.values.sort_direction || "desc",
        }}
        onSortStatusChange={(sort) => {
          if (!sort || !sort.columnAccessor) return;
          queryData.setFieldValue("sort_by", sort.columnAccessor as any);
          queryData.setFieldValue("sort_direction", sort.direction);
        }}
        // define columns
        columns={[
          {
            accessor: "name",
            title: translateCommon("item_name.title"),
            sortable: true,
            width: 250,
            render: (row) => <ItemName color="gray.4" size="md" value={row} />,
          },
          {
            accessor: "volume",
            sortable: true,
            title: translateDataGridColumns("volume"),
            render: ({ volume }) => <NumberFormatter decimalScale={2} value={volume} />,
          },
          {
            accessor: "min_price",
            sortable: true,
            title: translateDataGridColumns("min_price"),
            render: ({ min_price }) => <NumberFormatter decimalScale={2} value={min_price} />,
          },
          {
            accessor: "max_price",
            sortable: true,
            title: translateDataGridColumns("max_price"),
            render: ({ max_price }) => <NumberFormatter decimalScale={2} value={max_price} />,
          },
          {
            accessor: "open_price",
            sortable: true,
            title: translateDataGridColumns("open_price"),
            render: ({ open_price }) => <NumberFormatter decimalScale={2} value={open_price} />,
          },
          {
            accessor: "closed_price",
            sortable: true,
            title: translateDataGridColumns("closed_price"),
            render: ({ closed_price }) => <NumberFormatter decimalScale={2} value={closed_price} />,
          },
          {
            accessor: "avg_price",
            sortable: true,
            title: translateDataGridColumns("avg_price"),
            render: ({ avg_price }) => <NumberFormatter decimalScale={2} value={avg_price} />,
          },
          {
            accessor: "wa_price",
            sortable: true,
            title: translateDataGridColumns("wa_price"),
            render: ({ wa_price }) => <NumberFormatter decimalScale={2} value={wa_price} />,
          },
          {
            accessor: "median",
            sortable: true,
            title: translateDataGridColumns("median"),
            render: ({ median }) => <NumberFormatter decimalScale={2} value={median} />,
          },
          {
            accessor: "moving_avg",
            sortable: true,
            title: translateDataGridColumns("moving_avg"),
            render: ({ moving_avg }) => <NumberFormatter decimalScale={2} value={moving_avg} />,
          },
          {
            accessor: "donch_top",
            sortable: true,
            title: translateDataGridColumns("donch_top"),
            render: ({ donch_top }) => <NumberFormatter decimalScale={2} value={donch_top} />,
          },
          {
            accessor: "donch_bot",
            sortable: true,
            title: translateDataGridColumns("donch_bot"),
            render: ({ donch_bot }) => <NumberFormatter decimalScale={2} value={donch_bot} />,
          },
          {
            accessor: "trading_tax",
            sortable: true,
            title: translateDataGridColumns("trading_tax"),
            render: ({ trading_tax }) => <NumberFormatter decimalScale={2} value={trading_tax} />,
          },
          {
            accessor: "supply",
            sortable: true,
            title: translateDataGridColumns("supply"),
            render: ({ supply }) => <NumberFormatter decimalScale={2} value={supply} />,
          },
          {
            accessor: "demand",
            sortable: true,
            title: translateDataGridColumns("demand"),
            render: ({ demand }) => <NumberFormatter decimalScale={2} value={demand} />,
          },
        ]}
      />
    </Box>
  );
};
