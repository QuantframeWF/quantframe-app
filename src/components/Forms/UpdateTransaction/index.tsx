import { Box, Button, Collapse, JsonInput } from "@mantine/core";
import { translateCommon, translateForms } from "@hooks/translate.hook";
import { TauriTypes } from "$types";
import { DateTimePicker } from "@mantine/dates";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { useState } from "react";
import { DynamicForm } from "../DynamicForm";

dayjs.extend(utc);

export type UpdateTransactionProps = {
  value?: TauriTypes.TransactionDto;
  onSubmit: (values: TauriTypes.UpdateTransaction) => void;
};

function PropertiesField({ value, onChange }: { value: any; onChange: (value: any) => void }) {
  const translateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForms(`update_transaction.${key}`, { ...context }, i18Key);
  const translateFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForm(`fields.${key}`, { ...context }, i18Key);

  const [text, setText] = useState<string>(value ? JSON.stringify(value, null, 2) : "");
  const [show, setShow] = useState<boolean>(false);

  return (
    <>
      <Button mt="md" onClick={() => setShow((prev) => !prev)}>
        {show ? translateForm("buttons.hide_properties.label") : translateForm("buttons.show_properties.label")}
      </Button>
      <Collapse expanded={show}>
        <JsonInput
          label={translateFields("properties.label")}
          description={translateFields("properties.description")}
          placeholder={translateFields("properties.placeholder")}
          value={text}
          onChange={(event) => {
            setText(event);
            try {
              onChange(JSON.parse(event));
            } catch {
              // ignore invalid JSON until it parses
            }
          }}
          radius="md"
          mt="md"
          autosize
          minRows={4}
        />
      </Collapse>
    </>
  );
}

export function UpdateTransaction({ value, onSubmit }: UpdateTransactionProps) {
  const translateFormFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForms(`update_transaction.fields.${key}`, { ...context }, i18Key);

  return (
    <Box w={"100%"}>
      <DynamicForm<TauriTypes.TransactionDto>
        value={value}
        i18n_key="components.forms.update_transaction.fields"
        items={[
          { field: "price", type: "number", props: { min: 0 } },
          { field: "quantity", type: "number", props: { min: 0 } },
          { field: "user_name", type: "text", props: { mt: "md" } },
          {
            field: "created_at",
            type: "custom",
            render: ({ value, onChange }) => (
              <DateTimePicker
                label={translateFormFields("created_at.label")}
                description={translateFormFields("created_at.description")}
                placeholder={translateFormFields("created_at.placeholder")}
                value={value ? new Date(value) : null}
                onChange={(event) => onChange(event ? dayjs(event).utc().toISOString() : undefined)}
                radius="md"
                mt="md"
              />
            ),
          },
          {
            field: "properties",
            type: "custom",
            render: ({ value, onChange }) => <PropertiesField value={value} onChange={onChange} />,
          },
        ]}
        onSubmit={(values) => onSubmit(values as TauriTypes.UpdateTransaction)}
        confirmLabel={translateCommon("buttons.save.label")}
      />
    </Box>
  );
}
