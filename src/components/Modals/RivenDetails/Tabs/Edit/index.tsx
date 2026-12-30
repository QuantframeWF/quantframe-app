import { TauriTypes } from "$types";
import { TooltipIcon } from "@components/Shared/TooltipIcon";
import { translateCommon, translateModals } from "@hooks/translate.hook";
import { Box, Button, Group, NumberInput } from "@mantine/core";
import { useForm } from "@mantine/form";
export type EditTabProps = {
  lookup: string;
  value: TauriTypes.StockRiven;
  onSave?: (item: TauriTypes.UpdateStockRiven) => void;
};

export function EditTab({ lookup, value, onSave }: EditTabProps) {
  // Translate general
  const translateTab = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateModals(`riven_details.tabs.edit.${key}`, { ...context }, i18Key);
  const translateFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateTab(`fields.${key}`, { ...context }, i18Key);
  const form = useForm({
    initialValues: value as TauriTypes.UpdateStockRiven,
  });

  const GetProperty = (key: string) => {
    return (form.values as any)[key] ?? form.values.properties?.[key];
  };

  const ShowField = (lookupKeys: string[]) => {
    return lookupKeys.some((key) => key === lookup) ? "block" : "none";
  };

  return (
    <form onSubmit={form.onSubmit(async (values) => onSave?.(values))}>
      <Box>
        <NumberInput
          min={0}
          display={ShowField(["stock_riven"])}
          label={translateFields("bought")}
          value={GetProperty("bought") ?? 0}
          onChange={(value) => form.setFieldValue("bought", Number(value))}
        />
        <pre>{JSON.stringify(GetProperty("properties.min_price"), null, 2)}</pre>
        <NumberInput
          min={0}
          display={ShowField(["stock_riven"])}
          label={translateFields("mastery_rank")}
          value={GetProperty("mastery_rank") ?? 0}
          onChange={(value) => form.setFieldValue("mastery_rank", Number(value))}
        />
        <NumberInput
          min={0}
          display={ShowField(["stock_riven"])}
          label={translateFields("re_rolls")}
          value={GetProperty("re_rolls") ?? 0}
          onChange={(value) => form.setFieldValue("re_rolls", Number(value))}
        />
        <NumberInput
          min={-1}
          display={ShowField(["stock_riven"])}
          label={translateFields("minimum_price")}
          value={GetProperty("min_price") ?? 0}
          onChange={(value) => form.setFieldValue("properties.min_price", Number(value))}
          rightSection={<TooltipIcon label={translateTab("tooltips.minimum_price")} />}
        />
        <Group mt="md" justify="flex-end">
          <Button type="submit" variant="light" color="blue">
            {translateCommon("buttons.save.label")}
          </Button>
        </Group>
      </Box>
    </form>
  );
}
