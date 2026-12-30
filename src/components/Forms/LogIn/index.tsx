import { Anchor, PaperProps, Divider, Group, Paper, Text } from "@mantine/core";
import { translateForms } from "@hooks/translate.hook";
import { DynamicForm } from "../DynamicForm";

export type LogInFormProps = {
  onSubmit: (values: { email: string; password: string }) => void;
  is_loading?: boolean;
  hide_submit?: boolean;
  paperProps?: PaperProps;
  footerContent?: React.ReactNode;
};

export function LogInForm(props: LogInFormProps) {
  // Translate general
  const translateForm = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForms(`log_in.${key}`, { ...context }, i18Key);
  const translateFormFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForm(`fields.${key}`, { ...context }, i18Key);
  const translateButtons = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForm(`buttons.${key}`, { ...context }, i18Key);

  return (
    <Paper radius="md" p="xl" w={420} maw="100%" withBorder {...props.paperProps}>
      <Text size="lg" fw={500}>
        {translateForm("title")}
      </Text>

      <Divider my="lg" />

      <DynamicForm<{ email: string; password: string }>
        value={{ email: "", password: "" }}
        i18n_key="components.forms.log_in.fields"
        px={0}
        items={[
          {
            field: "email",
            type: "text",
            required: true,
            validate: (value) => (/^\S+@\S+$/.test(value) ? null : translateFormFields("email.error")),
          },
          { field: "password", type: "password", required: true, props: { mt: "md" } },
        ]}
        onSubmit={(values) => props.onSubmit({ email: values.email, password: values.password })}
        confirmLabel={translateButtons("submit")}
        loading={props.is_loading}
        disabled={props.hide_submit}
      />

      <Anchor component="button" type="button" c="dimmed" size="xs" mt="md" display="block">
        {translateForm("register")}
      </Anchor>

      {props.footerContent && (
        <Group mt={15} grow>
          {props.footerContent}
        </Group>
      )}
    </Paper>
  );
}
