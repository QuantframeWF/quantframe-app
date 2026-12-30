import { TauriTypes } from "$types";
import api from "@api/index";
import { TooltipIcon } from "@components/Shared/TooltipIcon";
import { translateForms } from "@hooks/translate.hook";
import { Box, Button, Grid, Group, TextInput } from "@mantine/core";
import { UseFormReturnType } from "@mantine/form";
import { notifications } from "@mantine/notifications";
export type LogPanelProps = {
  form: UseFormReturnType<TauriTypes.Settings>;
};
const getFieldPath = (field: string) => `log_settings.${field}`;
export const LogPanel = ({ form }: LogPanelProps) => {
  const exportLogsMutation = api.log.export_logs();
  // Translate general
  const translateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForms(`settings.tabs.advanced.log.${key}`, { ...context }, i18Key);
  const translateFormButtons = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForm(`buttons.${key}`, { ...context }, i18Key);
  const translateFormFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForm(`fields.${key}`, { ...context }, i18Key);

  return (
    <Box p={"md"}>
      <Grid>
        <Grid.Col span={4}>
          <Group gap="xs" grow>
            <TextInput
              w={350}
              label={translateFormFields("ee_log_path.label")}
              placeholder={translateFormFields("ee_log_path.placeholder")}
              rightSection={<TooltipIcon label={translateFormFields("ee_log_path.tooltip")} />}
              radius="md"
              {...form.getInputProps(getFieldPath("ee_log_path"))}
            />
          </Group>
          <Group>
            <Button mt="md" onClick={() => exportLogsMutation.mutate()} color="blue" loading={exportLogsMutation.isPending}>
              {translateFormButtons("export_logs")}
            </Button>
            <Button mt="md" onClick={() => notifications.cleanQueue()} color="blue">
              {translateFormButtons("clean_notifications")}
            </Button>
          </Group>
        </Grid.Col>
      </Grid>
    </Box>
  );
};

