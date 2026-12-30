import { TauriTypes } from "$types";
import { TooltipIcon } from "@components/Shared/TooltipIcon";
import { translateForms } from "@hooks/translate.hook";
import { Box, Checkbox, Collapse, NumberInput, Stack, TextInput, Tooltip } from "@mantine/core";
import { UseFormReturnType } from "@mantine/form";
export type HttpServerPanelProps = {
  form: UseFormReturnType<TauriTypes.Settings>;
};
const getFieldPath = (field: string) => `advanced_settings.http_server.${field}`;
export const HttpServerPanel = ({ form }: HttpServerPanelProps) => {
  // Translate general
  const translateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForms(`settings.tabs.advanced.http_server.${key}`, { ...context }, i18Key);
  const translateFormFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForm(`fields.${key}`, { ...context }, i18Key);
  return (
    <Box h="100%" p={"md"}>
      <Stack>
        <Tooltip label={translateFormFields("enabled.tooltip")}>
          <Checkbox
            label={translateFormFields("enabled.label")}
            checked={form.values.advanced_settings.http_server.enable}
            onChange={(event) => form.setFieldValue(getFieldPath("enable"), event.currentTarget.checked)}
            error={form.errors.enable && translateFormFields("enable.error")}
          />
        </Tooltip>
        <Collapse expanded={form.values.advanced_settings.http_server.enable}>
          <TextInput
            label={translateFormFields("host.label")}
            rightSection={<TooltipIcon label={translateFormFields("host.tooltip")} />}
            {...form.getInputProps(getFieldPath("host"))}
          />
          <NumberInput
            label={translateFormFields("port.label")}
            min={0}
            max={65535}
            {...form.getInputProps(getFieldPath("port"))}
            rightSection={<TooltipIcon label={translateFormFields("port.tooltip")} />}
          />
        </Collapse>
      </Stack>
    </Box>
  );
};

