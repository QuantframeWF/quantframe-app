import { Box } from "@mantine/core";
import { translateForms } from "@hooks/translate.hook";
import { TauriTypes } from "$types";
import { TooltipIcon } from "@components/Shared/TooltipIcon";
import { SelectItemTags } from "../SelectItemTags";
import { DynamicForm } from "../DynamicForm";

export type CreateCategorySummaryProps = {
  value?: TauriTypes.SummaryCategorySetting;
  onSubmit: (values: TauriTypes.SummaryCategorySetting) => void;
};

export function CreateCategorySummary({ value, onSubmit }: CreateCategorySummaryProps) {
  // Translate general
  const translateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForms(`create_category_summary.${key}`, { ...context }, i18Key);
  const translateFormFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForm(`fields.${key}`, { ...context }, i18Key);
  const translateButton = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForm(`buttons.${key}`, { ...context }, i18Key);

  return (
    <Box w={"100%"}>
      <DynamicForm<TauriTypes.SummaryCategorySetting>
        value={value ?? { icon: "", name: "", tags: [], types: [] }}
        i18n_key="components.forms.create_category_summary.fields"
        items={[
          {
            type: "group",
            props: { mt: "xs" },
            fields: [
              {
                field: "icon",
                type: "text",
                props: { rightSection: <TooltipIcon label={translateFormFields("icon.tooltip")} /> },
              },
              {
                field: "name",
                type: "text",
                props: { rightSection: <TooltipIcon label={translateFormFields("name.tooltip")} /> },
              },
              {
                field: "tags",
                type: "custom",
                render: ({ value, onChange }) => <SelectItemTags value={value} onChange={onChange} />,
              },
              { field: "types", type: "tagsinput" },
            ],
          },
        ]}
        onSubmit={onSubmit}
        confirmLabel={translateButton("submit.label")}
      />
    </Box>
  );
}
