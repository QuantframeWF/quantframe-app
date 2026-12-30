import { TauriTypes } from "$types";
import api from "@api/index";
import { TooltipIcon } from "@components/Shared/TooltipIcon";
import { translateForms } from "@hooks/translate.hook";
import { Box, Button, Group, Select, Stack, TextInput } from "@mantine/core";
import { UseFormReturnType } from "@mantine/form";
import { notifications } from "@mantine/notifications";
export type WFInventoryPanelProps = {
  form: UseFormReturnType<TauriTypes.Settings>;
};
const getFieldPath = (field: string) => `wf_inventory.${field}`;
export const WFInventoryPanel = ({ form }: WFInventoryPanelProps) => {
  const updateMutation = api.wf_inventory.update();
  // Translate general
  const translateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForms(`settings.tabs.advanced.wf_inventory.${key}`, { ...context }, i18Key);
  const translateFormFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForm(`fields.${key}`, { ...context }, i18Key);
  const translateFormButtons = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForm(`buttons.${key}`, { ...context }, i18Key);

  const source = form.values.wf_inventory.source;
  const sourceType: string = typeof source === "string" ? source : Object.keys(source)[0];

  const setSource = (value: string | null) => {
    if (!value) return;
    if (value === "None") {
      form.setFieldValue(getFieldPath("source"), "None");
    } else if (value === "Profile") {
      const prev = source !== "None" && "Profile" in source ? source.Profile : undefined;
      form.setFieldValue(getFieldPath("source"), { Profile: { id: prev?.id || "" } });
    } else if (value === "Alecaframe") {
      const prev = source !== "None" && "Alecaframe" in source ? source.Alecaframe : undefined;
      form.setFieldValue(getFieldPath("source"), { Alecaframe: { path: prev?.path || "" } });
    } else if (value === "File") {
      const prev = source !== "None" && "File" in source ? source.File : undefined;
      form.setFieldValue(getFieldPath("source"), { File: { path: prev?.path || "" } });
    }
  };

  return (
    <Box h="100%" p={"md"}>
      <Stack>
        <Select
          allowDeselect={false}
          label={translateFormFields("source.label")}
          description={translateFormFields("source.description")}
          value={sourceType}
          onChange={setSource}
          data={[
            { value: "None", label: translateFormFields("source.options.none") },
            { value: "Profile", label: translateFormFields("source.options.profile") },
            { value: "Alecaframe", label: translateFormFields("source.options.alecaframe") },
            { value: "File", label: translateFormFields("source.options.file") },
          ]}
          radius="md"
        />
        {sourceType === "Profile" && (
          <TextInput
            label={translateFormFields("player_id.label")}
            placeholder={translateFormFields("player_id.placeholder")}
            rightSection={<TooltipIcon label={translateFormFields("player_id.tooltip")} />}
            radius="md"
            value={source !== "None" && "Profile" in source ? source.Profile.id : ""}
            onChange={(event) =>
              form.setFieldValue(getFieldPath("source"), {
                Profile: { id: event.currentTarget.value },
              })
            }
          />
        )}
        {sourceType === "Alecaframe" && (
          <TextInput
            label={translateFormFields("path.label")}
            placeholder={translateFormFields("path.placeholder")}
            rightSection={<TooltipIcon label={translateFormFields("path.tooltip")} />}
            radius="md"
            value={source !== "None" && "Alecaframe" in source ? source.Alecaframe.path : ""}
            onChange={(event) =>
              form.setFieldValue(getFieldPath("source"), {
                Alecaframe: { path: event.currentTarget.value },
              })
            }
          />
        )}
        {sourceType === "File" && (
          <TextInput
            label={translateFormFields("file_path.label")}
            placeholder={translateFormFields("file_path.placeholder")}
            rightSection={<TooltipIcon label={translateFormFields("file_path.tooltip")} />}
            radius="md"
            value={source !== "None" && "File" in source ? source.File.path : ""}
            onChange={(event) =>
              form.setFieldValue(getFieldPath("source"), {
                File: { path: event.currentTarget.value },
              })
            }
          />
        )}
        <Group>
          <Button
            mt="md"
            onClick={() =>
              updateMutation.mutate(undefined, {
                onSuccess: () => notifications.show({ color: "green", message: translateFormButtons("update_success") }),
                onError: () => notifications.show({ color: "red", message: translateFormButtons("update_error") }),
              })
            }
            color="blue"
            loading={updateMutation.isPending}
            disabled={sourceType === "None"}
          >
            {translateFormButtons("update")}
          </Button>
        </Group>
      </Stack>
    </Box>
  );
};
