import { TauriTypes } from "$types";
import { TooltipIcon } from "@components/Shared/TooltipIcon";
import { translateForms } from "@hooks/translate.hook";
import { Box, Group, NumberInput } from "@mantine/core";
import { UseFormReturnType } from "@mantine/form";

export type WTBItemAccordionProps = {
  form: UseFormReturnType<TauriTypes.Settings>;
};

export const WTBItemAccordion = ({ form }: WTBItemAccordionProps) => {
  // Translate general
  const translateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForms(`settings.tabs.live_scraper.item.wtb.${key}`, { ...context }, i18Key);
  const translateFormFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForm(`fields.${key}`, { ...context }, i18Key);

  const getFieldPath = (field: string) => `live_scraper.items.wtb.${field}`;
  return (
    <Box h="100%">
      <Group gap={"md"}>
        <NumberInput
          label={translateFormFields("volume_threshold.label")}
          min={-1}
          max={999}
          placeholder={translateFormFields("volume_threshold.placeholder")}
          rightSection={
            <TooltipIcon label={translateFormFields("volume_threshold.tooltip")} link={translateFormFields("volume_threshold.link")} />
          }
          radius="md"
          {...form.getInputProps(getFieldPath("volume_threshold"))}
        />
        <NumberInput
          label={translateFormFields("profit_threshold.label")}
          min={-1}
          max={999}
          placeholder={translateFormFields("profit_threshold.placeholder")}
          rightSection={
            <TooltipIcon label={translateFormFields("profit_threshold.tooltip")} link={translateFormFields("profit_threshold.link")} />
          }
          radius="md"
          {...form.getInputProps(getFieldPath("profit_threshold"))}
        />
        <NumberInput
          label={translateFormFields("avg_price_cap.label")}
          min={-1}
          placeholder={translateFormFields("avg_price_cap.placeholder")}
          rightSection={<TooltipIcon label={translateFormFields("avg_price_cap.tooltip")} link={translateFormFields("avg_price_cap.link")} />}
          radius="md"
          {...form.getInputProps(getFieldPath("avg_price_cap"))}
        />
        <NumberInput
          label={translateFormFields("max_total_price_cap.label")}
          min={-1}
          max={150_000}
          placeholder={translateFormFields("max_total_price_cap.placeholder")}
          rightSection={
            <TooltipIcon label={translateFormFields("max_total_price_cap.tooltip")} link={translateFormFields("max_total_price_cap.link")} />
          }
          radius="md"
          {...form.getInputProps(getFieldPath("max_total_price_cap"))}
        />
        <NumberInput
          label={translateFormFields("min_wtb_profit_margin.label")}
          min={-1}
          placeholder={translateFormFields("min_wtb_profit_margin.placeholder")}
          rightSection={
            <TooltipIcon
              label={translateFormFields("min_wtb_profit_margin.tooltip")}
              link={translateFormFields("min_wtb_profit_margin.link")}
            />
          }
          radius="md"
          {...form.getInputProps(getFieldPath("min_wtb_profit_margin"))}
        />
      </Group>
      <Group gap={"md"}>
        <NumberInput
          label={translateFormFields("trading_tax_cap.label")}
          min={-1}
          placeholder={translateFormFields("trading_tax_cap.placeholder")}
          rightSection={
            <TooltipIcon label={translateFormFields("trading_tax_cap.tooltip")} link={translateFormFields("trading_tax_cap.link")} />
          }
          radius="md"
          {...form.getInputProps(getFieldPath("trading_tax_cap"))}
        />

        <NumberInput
          label={translateFormFields("price_shift_threshold.label")}
          min={-1}
          max={100}
          placeholder={translateFormFields("price_shift_threshold.placeholder")}
          rightSection={
            <TooltipIcon
              label={translateFormFields("price_shift_threshold.tooltip")}
              link={translateFormFields("price_shift_threshold.link")}
            />
          }
          radius="md"
          {...form.getInputProps(getFieldPath("price_shift_threshold"))}
        />
        <NumberInput
          label={translateFormFields("buy_quantity.label")}
          min={1}
          max={6}
          placeholder={translateFormFields("buy_quantity.placeholder")}
          rightSection={<TooltipIcon label={translateFormFields("buy_quantity.tooltip")} link={translateFormFields("buy_quantity.link")} />}
          radius="md"
          {...form.getInputProps(getFieldPath("buy_quantity"))}
        />
        <NumberInput
          display={"none"}
          label={translateFormFields("quantity_per_trade.label")}
          min={1}
          max={999}
          placeholder={translateFormFields("quantity_per_trade.placeholder")}
          rightSection={
            <TooltipIcon label={translateFormFields("quantity_per_trade.tooltip")} link={translateFormFields("quantity_per_trade.link")} />
          }
          radius="md"
          {...form.getInputProps(getFieldPath("quantity_per_trade"))}
        />
        <NumberInput
          label={translateFormFields("max_stock_quantity.label")}
          min={-1}
          max={999}
          placeholder={translateFormFields("max_stock_quantity.placeholder")}
          rightSection={
            <TooltipIcon label={translateFormFields("max_stock_quantity.tooltip")} link={translateFormFields("max_stock_quantity.link")} />
          }
          radius="md"
          {...form.getInputProps(getFieldPath("max_stock_quantity"))}
        />
      </Group>
      <Group gap={"md"}>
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

