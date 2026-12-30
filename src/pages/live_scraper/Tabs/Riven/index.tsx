import { TauriTypes } from "$types";
import { HasPermission } from "@api/index";
import { ItemName } from "@components/DataDisplay/ItemName";
import { RivenAttribute } from "@components/DataDisplay/RivenAttribute";
import { SearchField } from "@components/Forms/SearchField";
import { ActionWithTooltip } from "@components/Shared/ActionWithTooltip";
import { ColorInfo } from "@components/Shared/ColorInfo";
import { StatsWithSegments } from "@components/Shared/StatsWithSegments";
import { useLiveScraperContext } from "@contexts/liveScraper.context";
import { faDownload, faEdit, faInfo, faMessage, faRobot, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useHasAlert } from "@hooks/useHasAlert.hook";
import { useTauriEvent } from "@hooks/useTauriEvent.hook";
import { translateCommon, translateEnums, translatePages } from "@hooks/translate.hook";
import { ActionIcon, Box, Grid, Group, NumberFormatter, Paper, Tooltip } from "@mantine/core";
import { useLocalStorage } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import { getSafePage } from "@utils/helper";
import { DataTable } from "mantine-datatable";
import { useEffect, useState } from "react";
import { ColumnActions } from "../../Columns/ColumnActions";
import { ColumnMinMaxPrice } from "../../Columns/ColumnMinMaxPrice";
import classes from "../../LiveScraper.module.css";
import { useStockModals } from "./modals";
import { useStockMutations } from "./mutations";
import { useStockQueries } from "./queries";
export type RivenPanelProps = {
  isActive?: boolean;
};

export const RivenPanel = ({ isActive }: RivenPanelProps = {}) => {
  // Responsive
  // Contexts
  const { is_running } = useLiveScraperContext();
  // States For DataGrid
  const [queryData, setQueryData] = useLocalStorage<TauriTypes.StockItemControllerGetListParams>({
    key: "stock_riven_query_key",
    getInitialValueInEffect: false,
    defaultValue: { page: 1, limit: 10 },
  });
  // States
  const [loadingRows, setLoadingRows] = useState<string[]>([]);
  const [canExport, setCanExport] = useState<boolean>(false);
  const [selectedRecords, setSelectedRecords] = useState<TauriTypes.StockRiven[]>([]);

  // Check permissions for export on mount
  useEffect(() => {
    HasPermission(TauriTypes.PermissionsFlags.EXPORT_DATA).then((res) => setCanExport(res));
  }, []);

  // Translate
  const translate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translatePages(`live_scraper.${key}`, { ...context }, i18Key);
  const translateTabRiven = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translate(`tabs.riven.${key}`, { ...context }, i18Key);
  const translateSegments = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translate(`segments.${key}`, { ...context }, i18Key);
  const translateStockStatus = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateEnums(`stock_status.${key}`, { ...context }, i18Key);
  const translateDataGridColumns = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateTabRiven(`datatable.columns.${key}`, { ...context }, i18Key);
  const translateBasePrompt = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translate(`prompts.${key}`, { ...context }, i18Key);
  // Queries
  const { paginationQuery, financialReportQuery, statusCountsQuery, refetchQueries } = useStockQueries({ queryData, isActive });
  const handleRefresh = (data: { id: string }) => {
    if (data.id) setSelectedRecords((prev) => prev.filter((record) => record.id !== Number(data.id)));
    refetchQueries(true);
  };
  // Mutations
  const { updateMutation, createMutation, exportMutation, sellMutation, deleteMutation, updateMultipleMutation, deleteMultipleMutation } =
    useStockMutations({
      refetchQueries,
      setLoadingRows,
    });
  // Modals
  const {
    OpenMinimumPriceModal,
    OpenCreateRiven,
    OpenSellModal,
    OpenInfoModal,
    OpenFilterModal,
    OpenDeleteModal,
    OpenUpdateMultipleModal,
    OpenDeleteMultipleModal,
    OpenWTSModal,
  } = useStockModals({
    translateBasePrompt,
    createMutation,
    updateMutation,
    updateMultipleMutation,
    sellMutation,
    deleteMutation,
    deleteMultipleMutation,
  });
  useEffect(() => {
    setSelectedRecords([]);
  }, [deleteMultipleMutation.isSuccess, deleteMutation.isSuccess]);
  // Use the custom hook for Tauri events
  useTauriEvent(TauriTypes.Events.RefreshStockRivens, handleRefresh, [refetchQueries]);
  return (
    <Box>
      <Grid>
        <Grid.Col span={8}>
          <Group gap={"md"} mt={"md"}>
            {Object.entries(statusCountsQuery.data || {})
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([key, count]) => (
                <ColorInfo
                  active={key == queryData.status}
                  key={key}
                  onClick={() =>
                    setQueryData((prev) => ({
                      ...prev,
                      status: (key as TauriTypes.StockStatus) == prev.status ? undefined : (key as TauriTypes.StockStatus),
                    }))
                  }
                  infoProps={{
                    "data-color-mode": "bg",
                    "data-stock-status": key,
                  }}
                  text={translateStockStatus(`${key}`) + ` (${count})`}
                  tooltip={translateStockStatus(`details.${key}`)}
                />
              ))}
          </Group>
        </Grid.Col>
        <Grid.Col span={4}>
          <StatsWithSegments
            showPercent
            percentSymbol="%"
            segments={[
              { label: translateSegments("bought"), count: financialReportQuery.data?.expenses || 0, color: "var(--qf-negative-color)" },
              { label: translateSegments("listed"), count: financialReportQuery.data?.revenue || 0, color: "var(--qf-positive-color)" },
              { label: translateSegments("profit"), count: financialReportQuery.data?.total_profit || 0, color: "var(--qf-profit)" },
            ]}
          />
        </Grid.Col>
      </Grid>
      <SearchField
        value={queryData.query || ""}
        onChange={(value) => setQueryData((prev) => ({ ...prev, query: value }))}
        onCreate={() => OpenCreateRiven()}
        rightSectionWidth={30 * 5}
        rightSection={
          <Group gap={3}>
            <ActionWithTooltip
              tooltip={translate("export_json_tooltip")}
              icon={faDownload}
              iconProps={{ size: "xs" }}
              actionProps={{ size: "sm", disabled: !canExport }}
              onClick={() => exportMutation.mutate(queryData)}
            />
            <ActionWithTooltip
              tooltip={translate("update_multiple_tooltip")}
              icon={faEdit}
              iconProps={{ size: "xs" }}
              actionProps={{ size: "sm", disabled: selectedRecords.length === 0 }}
              onClick={() => OpenUpdateMultipleModal(selectedRecords.map((r) => r.id))}
            />
            <ActionWithTooltip
              tooltip={translate("wts_multiple_tooltip")}
              icon={faMessage}
              iconProps={{ size: "xs" }}
              actionProps={{ size: "sm", disabled: selectedRecords.length === 0 }}
              onClick={async () => {
                const filteredRecords = selectedRecords.filter((r) => r.list_price && r.list_price > 0);
                OpenWTSModal({
                  prefix: "WTS ",
                  suffix: " :heart:",
                  template: "[<link> <mod_name>]<rank> <price>p",
                  items: filteredRecords,
                });
              }}
            />
            <ActionWithTooltip
              tooltip={translate("delete_multiple_tooltip")}
              icon={faTrashCan}
              color="red.7"
              iconProps={{ size: "xs" }}
              actionProps={{ size: "sm", disabled: selectedRecords.length === 0 }}
              onClick={() => OpenDeleteMultipleModal(selectedRecords.map((r) => r.id))}
            />
          </Group>
        }
      />
      <DataTable
        className={`${classes.databaseStockRivens} ${useHasAlert() ? classes.alert : ""} ${is_running ? classes.running : ""}`}
        customRowAttributes={(record) => {
          return {
            "data-color-mode": "box-shadow",
            "data-stock-status": record.status,
          };
        }}
        mt={"md"}
        striped
        fetching={paginationQuery.isLoading}
        records={paginationQuery.data?.results || []}
        page={getSafePage(queryData.page, paginationQuery.data?.total_pages)}
        onPageChange={(page) => setQueryData((prev) => ({ ...prev, page }))}
        totalRecords={paginationQuery.data?.total || 0}
        recordsPerPage={queryData.limit || 10}
        recordsPerPageOptions={[5, 10, 15, 20, 25, 50, 100]}
        onRecordsPerPageChange={(limit) => setQueryData((prev) => ({ ...prev, limit }))}
        sortStatus={{
          columnAccessor: queryData.sort_by || "name",
          direction: queryData.sort_direction || "desc",
        }}
        onSortStatusChange={(sort) => {
          if (!sort || !sort.columnAccessor) return;
          setQueryData((prev) => ({ ...prev, sort_by: sort.columnAccessor as string, sort_direction: sort.direction }));
        }}
        onCellClick={({ record, column }) => {
          switch (column.accessor) {
            case "weapon_name": {
              const name = record.weapon_name + " " + record.mod_name;
              navigator.clipboard.writeText(name);
              notifications.show({
                title: translateCommon("notifications.copy_to_clipboard.title"),
                message: translateCommon("notifications.copy_to_clipboard.message", { message: name }),
                color: "green.7",
              });
              break;
            }
          }
        }}
        selectedRecords={selectedRecords}
        onSelectedRecordsChange={setSelectedRecords}
        columns={[
          {
            accessor: "weapon_name",
            title: translateCommon("item_name.title"),
            sortable: true,
            width: "auto",
            render: (row) => <ItemName color="gray.4" size="md" value={row} />,
          },
          {
            accessor: "attributes",
            width: "auto",
            title: translateDataGridColumns("attributes"),
            render: ({ attributes }) => (
              <Tooltip
                withArrow
                openDelay={100}
                closeDelay={100}
                styles={{
                  tooltip: { backgroundColor: "transparent", padding: 0, boxShadow: "none" },
                  arrow: { backgroundColor: "transparent", borderWidth: 0 },
                }}
                label={
                  <Paper withBorder p="xs">
                    {attributes.map((attr, idx) => (
                      <RivenAttribute key={idx} value={attr} compact hideDetails={true} />
                    ))}
                  </Paper>
                }
              >
                <ActionIcon size="sm" variant="outline">
                  <FontAwesomeIcon icon={faInfo} />
                </ActionIcon>
              </Tooltip>
            ),
          },
          {
            accessor: "bought",
            title: translateDataGridColumns("bought"),
            sortable: true,
            render: ({ bought }) => <NumberFormatter thousandSeparator="." decimalSeparator="," value={bought} />,
          },
          {
            accessor: "minimum_price",
            sortable: true,
            width: 300,
            title: translateCommon("datatable_columns.minimum_price.title"),
            render: ({ id, properties }) => (
              <ColumnMinMaxPrice
                id={id}
                minimum_price={properties?.min_price}
                onUpdate={async (id, min_price) => await updateMutation.mutateAsync({ id, properties: { min_price } })}
                onEdit={async (id, min_price) => OpenMinimumPriceModal(id, min_price)}
              />
            ),
          },
          {
            accessor: "list_price",
            title: translateCommon("datatable_columns.list_price"),
            sortable: true,
            render: ({ list_price, properties }) => (
              <Group gap={4} wrap="nowrap">
                <NumberFormatter thousandSeparator="." decimalSeparator="," value={list_price ?? 0} />
                {properties?.is_predicted && (
                  <Tooltip label={translateTabRiven("predicted_tooltip")}>
                    <span style={{ display: "inline-flex" }}>
                      <FontAwesomeIcon icon={faRobot} size="xs" color="var(--qf-positive-color)" />
                    </span>
                  </Tooltip>
                )}
              </Group>
            ),
          },
          {
            accessor: "actions",
            title: translateCommon("datatable_columns.actions.title"),
            width: 220,
            render: (row) => (
              <ColumnActions
                row={row}
                buttonProps={{
                  open_filter: {
                    color: row.filter?.enabled ? "blue.7" : "gray.7",
                  },
                }}
                loadingRows={loadingRows}
                onManual={() => OpenSellModal({ ...row, wfm_url: row.wfm_weapon_url, rank: row.sub_type?.rank || 0, price: 0 })}
                onAuto={(price) => sellMutation.mutateAsync({ ...row, wfm_url: row.wfm_weapon_url, rank: row.sub_type?.rank || 0, price })}
                onInfo={() => OpenInfoModal(row)}
                onFilter={() => OpenFilterModal(row)}
                onHide={(hide) => updateMutation.mutateAsync({ id: row.id, is_hidden: hide })}
                onDelete={() => OpenDeleteModal(row.id)}
                onEdit={() => OpenUpdateMultipleModal([row.id])}
              />
            ),
          },
        ]}
      />
    </Box>
  );
};
