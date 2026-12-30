import { TauriTypes } from "$types";
import { HasPermission } from "@api/index";
import { SearchField } from "@components/Forms/SearchField";
import { SelectItemTags } from "@components/Forms/SelectItemTags";
import { ActionWithTooltip } from "@components/Shared/ActionWithTooltip";
import { ColorInfo } from "@components/Shared/ColorInfo";
import { FinancialReportCard } from "@components/Shared/FinancialReportCard";
import { Loading } from "@components/Shared/Loading";
import { DateRangeSelect } from "@components/Shared/DateRangeSelect";
import { faCalculator, faChartLine, faCoins, faDownload, faList, faTrash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useHasAlert } from "@hooks/useHasAlert.hook";
import { useTauriEvent } from "@hooks/useTauriEvent.hook";
import { translateEnums, translatePages } from "@hooks/translate.hook";
import { Box, Grid, Group, Paper, SegmentedControl, Table, Title } from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { useLocalStorage } from "@mantine/hooks";
import dayjs from "dayjs";
import { DataTable } from "mantine-datatable";
import { useEffect, useMemo, useState, useTransition } from "react";
import classes from "../../TradingAnalytics.module.css";
import { useModals } from "./modals";
import { useMutations } from "./mutations";
import { ChartView, ListView } from "./views";
import { useQueries } from "./queries";
interface TransactionPanelProps {
  isActive?: boolean;
}

export const TransactionPanel = ({ isActive }: TransactionPanelProps = {}) => {
  const hasAlert = useHasAlert();
  // States For DataGrid
  const [queryData, setQueryData] = useLocalStorage<TauriTypes.TransactionControllerGetListParams>({
    key: "transaction_query_key",
    getInitialValueInEffect: false,
    defaultValue: { page: 1, limit: 50, sort_by: "created_at", sort_direction: "desc" },
  });

  // Translate general
  const translate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translatePages(`trading_analytics.${key}`, { ...context }, i18Key);
  const translateTabItem = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translate(`tabs.transaction.${key}`, { ...context }, i18Key);
  const translateDataGridColumns = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateTabItem(`datatable.columns.${key}`, { ...context }, i18Key);
  const translateTransactionType = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateEnums(`transaction_type.${key}`, { ...context }, i18Key);
  const translateTransactionItemType = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateEnums(`item_type.${key}`, { ...context }, i18Key);
  const translateButtons = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateTabItem(`buttons.${key}`, { ...context }, i18Key);
  const translateView = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateTabItem(`view.${key}`, { ...context }, i18Key);
  const translateBasePrompt = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translate(`prompts.${key}`, { ...context }, i18Key);
  const translatePrompt = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateTabItem(`prompts.${key}`, { ...context }, i18Key);

  // States
  const [loadingRows, setLoadingRows] = useState<string[]>([]);
  const [selectedRecords, setSelectedRecords] = useState<TauriTypes.TransactionDto[]>([]); // New state for selected records
  const [showReport, setShowReport] = useState<boolean>(false);
  const [filterOpened, setFilterOpened] = useState<boolean>(false);
  const [canExport, setCanExport] = useState<boolean>(false);
  const [viewMode, setViewMode] = useLocalStorage<string>({
    key: "transaction_view_mode",
    getInitialValueInEffect: false,
    defaultValue: "list",
  });
  const [chartRange, setChartRange] = useLocalStorage<string>({
    key: "transaction_chart_range",
    getInitialValueInEffect: false,
    defaultValue: "90",
  });

  // Progressive rendering === allows navigation during table render (without it ui freezes until table loads)
  const [isPending, startTransition] = useTransition();
  const [displayedRecords, setDisplayedRecords] = useState<TauriTypes.TransactionDto[]>([]);

  // Check permissions for export on mount
  useEffect(() => {
    HasPermission(TauriTypes.PermissionsFlags.EXPORT_DATA).then((res) => setCanExport(res));
  }, []);

  // Chart range is independent of the list filter; it defaults to the last 90 days.
  const chartParams = useMemo<TauriTypes.TransactionControllerGetListParams>(() => {
    const base = { ...queryData, page: 1, limit: -1 };
    if (chartRange === "all") return { ...base, from_date: undefined, to_date: undefined };
    const to = dayjs();
    const from = to.subtract(Number(chartRange), "day");
    return { ...base, from_date: from.format("YYYY-MM-DD"), to_date: to.format("YYYY-MM-DD") };
  }, [queryData, chartRange]);

  // Queries
  const { paginationQuery, financialReportQuery, chartQuery, refetchQueries } = useQueries({
    queryData,
    chartParams,
    isActive,
    loadFinancialReport: showReport,
    loadChart: viewMode === "chart",
  });
  const handleRefresh = () => {
    console.log("Refreshing transactions due to Tauri event");
    refetchQueries();
  };

  // Mutations
  const { exportMutation, updateMutation, deleteMutation, deleteMultipleMutation, calculateTaxMutation } = useMutations({
    refetchQueries,
    setLoadingRows,
  });

  // Modals
  const { OpenDeleteModal, OpenUpdateModal, OpenDeleteBulkModal } = useModals({
    refetchQueries,
    deleteMutation,
    setLoadingRows,
    updateMutation,
    deleteMultipleMutation,
    translateBasePrompt,
    translatePrompt,
  });

  useEffect(() => {
    setSelectedRecords([]);
  }, [deleteMultipleMutation.isSuccess, deleteMutation.isSuccess]);

  // Use the custom hook for Tauri events
  useTauriEvent(TauriTypes.Events.RefreshTransactions, handleRefresh, []);

  // Progressive rendering
  useEffect(() => {
    if (paginationQuery.isFetching) {
      setDisplayedRecords([]);
    } else if (paginationQuery.data?.results) {
      startTransition(() => {
        setDisplayedRecords(paginationQuery.data?.results || []);
      });
    }
  }, [paginationQuery.isFetching, paginationQuery.data?.results]);

  return (
    <Box p={"md"}>
      <SearchField
        value={queryData.query || ""}
        onChange={(value) => setQueryData((prev) => ({ ...prev, query: value }))}
        onSearch={() => refetchQueries()}
        onFilterToggle={(s) => setFilterOpened(s)}
        filter={
          <Paper p={"sm"} mt={"md"}>
            <Group>
              <SelectItemTags value={queryData.tags || []} onChange={(value) => setQueryData((prev) => ({ ...prev, tags: value }))} />
              <DatePickerInput
                clearable
                label={translateTabItem("date_range_label")}
                description={translateTabItem("date_range_description")}
                placeholder={translateTabItem("date_range_placeholder")}
                w={200}
                type="range"
                valueFormat="YYYY MMM DD"
                value={[queryData.from_date ? new Date(queryData.from_date) : null, queryData.to_date ? new Date(queryData.to_date) : null]}
                onChange={(value) => {
                  const [start, end] = value || [undefined, undefined];
                  setQueryData((prev) => ({ ...prev, from_date: start || undefined, to_date: end || undefined }));
                }}
              />
            </Group>
          </Paper>
        }
        rightSectionWidth={35 * 5}
        rightSection={
          <Group gap={3}>
            <ActionWithTooltip
              tooltip={translateButtons("export_transactions_tooltip")}
              icon={faDownload}
              iconProps={{ size: "xs" }}
              actionProps={{ size: "sm", disabled: !canExport }}
              onClick={() => exportMutation.mutate(queryData)}
            />
            <ActionWithTooltip
              tooltip={translateButtons("show_financial_report_tooltip")}
              color={showReport ? "blue" : "gray"}
              icon={faCoins}
              iconProps={{ size: "xs" }}
              actionProps={{ size: "sm" }}
              onClick={() => setShowReport((prev) => !prev)}
            />
            <ActionWithTooltip
              tooltip={translateButtons("calculate_tax_tooltip")}
              icon={faCalculator}
              iconProps={{ size: "xs" }}
              actionProps={{ size: "sm" }}
              onClick={() => calculateTaxMutation.mutate(undefined)}
            />
            <ActionWithTooltip
              tooltip={translateButtons("delete_all_tooltip", { count: selectedRecords.length })}
              color={"red.7"}
              icon={faTrash}
              iconProps={{ size: "xs" }}
              actionProps={{
                size: "sm",
                disabled: selectedRecords.length == 0 || deleteMutation.isPending,
              }}
              onClick={() => OpenDeleteBulkModal(selectedRecords.map((record) => record.id))}
            />
          </Group>
        }
      />
      {!showReport && (
        <Box>
          <Group gap={"md"} mt={"md"} grow>
            <Group>
              {Object.values([TauriTypes.TransactionType.Purchase, TauriTypes.TransactionType.Sale]).map((status) => (
                <ColorInfo
                  active={status == queryData.transaction_type}
                  key={status}
                  onClick={() => setQueryData((prev) => ({ ...prev, transaction_type: status == prev.transaction_type ? undefined : status }))}
                  infoProps={{
                    "data-color-mode": "bg",
                    "data-transaction-type": status,
                  }}
                  text={translateTransactionType(`${status}`)}
                  tooltip={translateTransactionType(`details.${status}`)}
                />
              ))}
            </Group>
            <Group justify="center">
              <SegmentedControl
                size="xs"
                radius="md"
                value={viewMode}
                onChange={setViewMode}
                data={[
                  {
                    value: "list",
                    label: (
                      <Group gap={6} wrap="nowrap">
                        <FontAwesomeIcon icon={faList} />
                        <span>{translateView("list")}</span>
                      </Group>
                    ),
                  },
                  {
                    value: "chart",
                    label: (
                      <Group gap={6} wrap="nowrap">
                        <FontAwesomeIcon icon={faChartLine} />
                        <span>{translateView("chart")}</span>
                      </Group>
                    ),
                  },
                ]}
              />
            </Group>
            <Group justify="flex-end">
              {Object.values(TauriTypes.TransactionItemType).map((type) => (
                <ColorInfo
                  active={type == queryData.item_type}
                  key={type}
                  onClick={() => setQueryData((prev) => ({ ...prev, item_type: type == prev.item_type ? undefined : type }))}
                  infoProps={{
                    "data-color-mode": "bg",
                    "data-item-type": type,
                  }}
                  text={translateTransactionItemType(`${type}`)}
                  tooltip={translateTransactionItemType(`details.${type}`)}
                />
              ))}
            </Group>
          </Group>
          {viewMode === "chart" && (
            <Box mt={"md"}>
              <Group justify="flex-end" mb={"sm"}>
                <DateRangeSelect value={chartRange} onChange={setChartRange} />
              </Group>
              {chartQuery.isFetching ? <Loading /> : <ChartView transactions={chartQuery.data?.results || []} />}
            </Box>
          )}
          {viewMode === "list" && (
            <ListView
              records={displayedRecords}
              fetching={paginationQuery.isFetching || isPending || calculateTaxMutation.isPending}
              page={queryData.page}
              totalPages={paginationQuery.data?.total_pages}
              totalRecords={paginationQuery.data?.total || 0}
              recordsPerPage={queryData.limit || 10}
              filterOpened={filterOpened}
              loadingRows={loadingRows}
              selectedRecords={selectedRecords}
              sortStatus={{
                columnAccessor: queryData.sort_by || "name",
                direction: queryData.sort_direction || "desc",
              }}
              onPageChange={(page) => setQueryData((prev) => ({ ...prev, page }))}
              onRecordsPerPageChange={(limit) => setQueryData((prev) => ({ ...prev, limit }))}
              onSelectedRecordsChange={setSelectedRecords}
              onSortStatusChange={(sort) => {
                if (!sort || !sort.columnAccessor) return;
                setQueryData((prev) => ({ ...prev, sort_by: sort.columnAccessor as string, sort_direction: sort.direction }));
              }}
              onEdit={(row) => OpenUpdateModal(row)}
              onDelete={(id) => OpenDeleteModal(id)}
            />
          )}
        </Box>
      )}
      {showReport && (
        <Box mt={"md"}>
          <Grid>
            <Grid.Col span={6}>
              <FinancialReportCard data={financialReportQuery.data} loading={financialReportQuery.isLoading} hideTradeCount />
            </Grid.Col>
            <Grid.Col span={3}>
              <Title order={4} mb={"sm"}>
                {translateTabItem("titles.most_purchased_items")}
              </Title>
              <Table>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>{translateTabItem("table_headers.item_name")}</Table.Th>
                    <Table.Th>{translateTabItem("table_headers.quantity")}</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {financialReportQuery.data?.properties.most_purchased_items.map((item) => (
                    <Table.Tr key={item[0]}>
                      <Table.Td>{item[0]}</Table.Td>
                      <Table.Td>{item[1]}</Table.Td>
                    </Table.Tr>
                  )) || null}
                </Table.Tbody>
              </Table>
            </Grid.Col>
            <Grid.Col span={3}>
              <Title order={4} mb={"sm"}>
                {translateTabItem("titles.most_sold_items")}
              </Title>
              <Table>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>{translateTabItem("table_headers.item_name")}</Table.Th>
                    <Table.Th>{translateTabItem("table_headers.quantity")}</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {financialReportQuery.data?.properties.most_sold_items.map((item) => (
                    <Table.Tr key={item[0]}>
                      <Table.Td>{item[0]}</Table.Td>
                      <Table.Td>{item[1]}</Table.Td>
                    </Table.Tr>
                  )) || null}
                </Table.Tbody>
              </Table>
            </Grid.Col>
          </Grid>
          <DataTable
            className={`${classes.databaseTradingPartners} ${hasAlert ? classes.alert : ""} ${filterOpened ? classes.filterOpened : ""}`}
            mt={"md"}
            striped
            fetching={paginationQuery.isFetching || calculateTaxMutation.isPending}
            records={financialReportQuery.data?.properties.trading_partners || []}
            idAccessor={"properties.user"}
            // define columns
            columns={[
              {
                accessor: "user_name",
                title: translateDataGridColumns("user_name"),
                render: ({ properties }) => properties.user,
              },
              {
                accessor: "sale_count",
                title: translateDataGridColumns("sale_count"),
              },
              {
                accessor: "revenue",
                title: translateDataGridColumns("revenue"),
              },
              {
                accessor: "purchases_count",
                title: translateDataGridColumns("purchases_count"),
              },
              {
                accessor: "expenses",
                title: translateDataGridColumns("expenses"),
              },
              {
                accessor: "total_transactions",
                title: translateDataGridColumns("total_transactions"),
              },
            ]}
          />
        </Box>
      )}
    </Box>
  );
};
