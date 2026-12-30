import { TauriTypes } from "$types";
import { TooltipIcon } from "@components/Shared/TooltipIcon";
import { translateForms } from "@hooks/translate.hook";
import { Box, Group, NumberInput } from "@mantine/core";
import { UseFormReturnType } from "@mantine/form";

export type WTSItemAccordionProps = {
  form: UseFormReturnType<TauriTypes.Settings>;
};

export const WTSItemAccordion = ({ form }: WTSItemAccordionProps) => {
  // Translate general
  const translateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForms(`settings.tabs.live_scraper.item.wts.${key}`, { ...context }, i18Key);
  const translateFormFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForm(`fields.${key}`, { ...context }, i18Key);

  const getFieldPath = (field: string) => `live_scraper.items.wts.${field}`;
  return (
    <Box h="100%">
      <Group gap={"md"}>
        <NumberInput
          label={translateFormFields("min_profit.label")}
          min={-1}
          max={999}
          placeholder={translateFormFields("min_profit.placeholder")}
          rightSection={<TooltipIcon label={translateFormFields("min_profit.tooltip")} link={translateFormFields("min_profit.link")} />}
          radius="md"
          {...form.getInputProps(getFieldPath("min_profit"))}
        />
        <NumberInput
          label={translateFormFields("min_profit_percentage.label")}
          min={-1}
          max={999}
          placeholder={translateFormFields("min_profit_percentage.placeholder")}
          rightSection={<TooltipIcon label={translateFormFields("min_profit_percentage.tooltip")} link={translateFormFields("min_profit_percentage.link")} />}
          radius="md"
          {...form.getInputProps(getFieldPath("min_profit_percentage"))}
        />
        <NumberInput
          label={translateFormFields("min_sma.label")}
          min={-1}
          placeholder={translateFormFields("min_sma.placeholder")}
          rightSection={<TooltipIcon label={translateFormFields("min_sma.tooltip")} link={translateFormFields("min_sma.link")} />}
          radius="md"
          {...form.getInputProps(getFieldPath("min_sma"))}
        />
        <NumberInput
          label={translateFormFields("max_price_drop.label")}
          min={-1}
          placeholder={translateFormFields("max_price_drop.placeholder")}
          rightSection={<TooltipIcon label={translateFormFields("max_price_drop.tooltip")} link={translateFormFields("max_price_drop.link")} />}
          radius="md"
          {...form.getInputProps(getFieldPath("max_price_drop"))}
        />
        <NumberInput
          label={translateFormFields("min_listings_below.label")}
          min={-1}
          placeholder={translateFormFields("min_listings_below.placeholder")}
          rightSection={<TooltipIcon label={translateFormFields("min_listings_below.tooltip")} link={translateFormFields("min_listings_below.link")} />}
          radius="md"
          {...form.getInputProps(getFieldPath("min_listings_below"))}
        />
      </Group>
    </Box>
  );
};

