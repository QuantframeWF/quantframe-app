import { Box, Button } from "@mantine/core";
import { TauriTypes } from "$types";
import { useQuery } from "@tanstack/react-query";
import api from "@api/index";
import { DataTable } from "mantine-datatable";
import { translateCommon, translateForms } from "@hooks/translate.hook";
import { paginate } from "@utils/helper";
import { useMemo, useState } from "react";
import { ItemName } from "@components/DataDisplay/ItemName";

export type SummaryAccordionProps = {
  value: TauriTypes.ItemSettings;
};

export const SummaryAccordion = ({ value }: SummaryAccordionProps) => {
  // Translate general
  const translateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForms(`settings.tabs.live_scraper.item.summary.${key}`, { ...context }, i18Key);
  const translateDataGridColumns = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForm(`datatable_columns.${key}`, { ...context }, i18Key);
  const pageSizes = [5, 10, 20, 50, 100];
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(pageSizes[3]);

  const getInterestingWtbItems = useQuery({
    queryKey: ["get_interesting_wtb_items"],
    queryFn: () => api.live_scraper.get_interesting_wtb_items(value),
    retry: false,
    enabled: false,
  });
  const rows = useMemo(() => {
    return paginate(getInterestingWtbItems.data || [], page, pageSize);
  }, [getInterestingWtbItems.data, page, pageSize]);
  return (
    <Box h="100%">
      <Button
        mb={"md"}
        onClick={async () => {
          await getInterestingWtbItems.refetch();
          setPage(1);
        }}
      >
        {translateForm("buttons.show_interesting_wtb_items")}
      </Button>
      <DataTable
        height={400}
        striped
        withTableBorder
        withColumnBorders
        idAccessor={"uuid"}
        records={rows}
        totalRecords={getInterestingWtbItems.data?.length || 0}
        page={page}
        recordsPerPage={pageSize}
        onPageChange={setPage}
        recordsPerPageOptions={pageSizes}
        onRecordsPerPageChange={setPageSize}
        columns={[
          {
            accessor: "name",
            title: translateCommon("item_name.title"),
            render: (row) => <ItemName value={row} />,
          },
          { accessor: "volume", title: translateCommon("datatable_columns.volume.title") },
          { accessor: "min_price", title: translateCommon("datatable_columns.minimum_price.title") },
          { accessor: "profit", title: translateDataGridColumns("profit") },
          { accessor: "trading_tax", title: translateDataGridColumns("trading_tax") },
        ]}
      />
    </Box>
  );
};

