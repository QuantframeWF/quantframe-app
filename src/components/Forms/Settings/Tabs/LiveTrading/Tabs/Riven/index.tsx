import { TauriTypes } from "$types";
import { TooltipIcon } from "@components/Shared/TooltipIcon";
import { translateForms } from "@hooks/translate.hook";
import { Box, Group, NumberInput, Switch } from "@mantine/core";
import { UseFormReturnType } from "@mantine/form";

export type RivenPanelProps = {
  form: UseFormReturnType<TauriTypes.Settings>;
};

export const RivenPanel = ({ form }: RivenPanelProps) => {
  // Translate general
  const translateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForms(`settings.tabs.live_scraper.riven.${key}`, { ...context }, i18Key);
  const translateFormFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForm(`fields.${key}`, { ...context }, i18Key);

  // Form
  const getFieldPath = (field: string) => `live_scraper.rivens.${field}`;
  return (
    <Box h="100%" p={"md"}>
      <Group gap={"md"}>
        <NumberInput
          label={translateFormFields("min_profit.label")}
          min={-1}
          placeholder={translateFormFields("min_profit.placeholder")}
          rightSection={<TooltipIcon label={translateFormFields("min_profit.tooltip")} link={translateFormFields("min_profit.link")} />}
          radius="md"
          {...form.getInputProps(getFieldPath("wts.min_profit"))}
        />
        <NumberInput
          label={translateFormFields("threshold_percentage.label")}
          min={-1}
          placeholder={translateFormFields("threshold_percentage.placeholder")}
          rightSection={
            <TooltipIcon label={translateFormFields("threshold_percentage.tooltip")} link={translateFormFields("threshold_percentage.link")} />
          }
          radius="md"
          {...form.getInputProps(getFieldPath("wts.threshold_percentage"))}
        />
        <NumberInput
          label={translateFormFields("limit_to.label")}
          min={-1}
          placeholder={translateFormFields("limit_to.placeholder")}
          rightSection={<TooltipIcon label={translateFormFields("limit_to.tooltip")} link={translateFormFields("limit_to.link")} />}
          radius="md"
          {...form.getInputProps(getFieldPath("wts.max_results"))}
        />
        <NumberInput
          label={translateFormFields("update_interval.label")}
          min={-1}
          placeholder={translateFormFields("update_interval.placeholder")}
          rightSection={
            <TooltipIcon label={translateFormFields("update_interval.tooltip")} link={translateFormFields("update_interval.link")} />
          }
          radius="md"
          {...form.getInputProps(getFieldPath("general.update_interval"))}
        />
        <Switch
          label={
            <Group gap={4}>
              {translateFormFields("use_predict.label")}
              <TooltipIcon label={translateFormFields("use_predict.tooltip")} link={translateFormFields("use_predict.link")} />
            </Group>
          }
          {...form.getInputProps(getFieldPath("wts.use_predict"), { type: "checkbox" })}
        />
      </Group>
    </Box>
  );
};
