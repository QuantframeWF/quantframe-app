import { Box, Button } from "@mantine/core";
import api from "@api/index";
import { useQuery } from "@tanstack/react-query";
import { SearchField } from "@components/Forms/SearchField";
import { useState } from "react";
import { ActionWithTooltip } from "@components/Shared/ActionWithTooltip";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { DataTable } from "mantine-datatable";
import { translatePages } from "@hooks/translate.hook";
import { useHasAlert } from "@hooks/useHasAlert.hook";
import classes from "../../Debug.module.css";
import { modals } from "@mantine/modals";
interface LoggingPanelProps {}
export const LoggingPanel = ({}: LoggingPanelProps) => {
  const [search, setSearch] = useState("");
  const { data, refetch } = useQuery({
    queryKey: ["getLogging", search],
    queryFn: () => api.getLogging(search),
    retry: 0,
  });

  // Translate general
  const translateTabLogging = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translatePages(`debug.tabs.logging.${key}`, { ...context }, i18Key);
  const translateDataGridColumns = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateTabLogging(`datatable.columns.${key}`, { ...context }, i18Key);
  const translateBasePrompt = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateTabLogging(`prompt.${key}`, { ...context }, i18Key);
  const OpenAddLogModal = () => {
    modals.openContextModal({
      modal: "prompt",
      title: translateBasePrompt("name.title"),
      innerProps: {
        fields: [
          {
            name: "name",
            label: translateBasePrompt("name.fields.name.label"),
            type: "text",
          },
        ],
        onConfirm: async (data: { name: string }) => {
          await api.addLog(data.name);
          refetch();
        },
        onCancel: (id: string) => modals.close(id),
      },
    });
  };
  return (
    <Box>
      <SearchField value={search} onChange={(e) => setSearch(e)} />
      <DataTable
        className={`${classes.databaseLogging}`}
        data-alert={useHasAlert()}
        mt={10}
        striped
        idAccessor={"command"}
        records={data || []}
        columns={[
          { accessor: "command", title: translateDataGridColumns("command") },
          { accessor: "count", title: translateDataGridColumns("count") },
          {
            accessor: "actions",
            title: translateDataGridColumns("actions.title"),
            render: (record) => (
              <ActionWithTooltip
                tooltip={translateDataGridColumns("actions.buttons.remove_tooltip")}
                icon={faTrash}
                color="red"
                onClick={async (e) => {
                  e.stopPropagation();
                  await api.removeLog(record.command);
                  refetch();
                }}
              />
            ),
          },
        ]}
      />
      <Button mt={10} onClick={async () => OpenAddLogModal()}>
        {translateTabLogging("buttons.add_log")}
      </Button>
    </Box>
  );
};
