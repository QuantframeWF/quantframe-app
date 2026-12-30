import { TauriTypes } from "$types";
import api, { AddMetric } from "@api/index";
import { ThemePreview } from "@components/DataDisplay/ThemePreview";
import { LiveThemeEditor } from "@components/ThemeEditor";
import { defaultTheme } from "@contexts/static";
import { useTheme } from "@contexts/theme.context";
import { translateForms } from "@hooks/translate.hook";
import { Box, Flex, Group, Text, Title } from "@mantine/core";
export type ThemePanelProps = {
  value: TauriTypes.Settings;
  onSubmit: (value: TauriTypes.Settings) => void;
};
export const ThemePanel = ({}: ThemePanelProps) => {
  const { switchTheme } = useTheme();

  const translateEditor = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForms(`settings.tabs.appearance.theme.${key}`, { ...context }, i18Key);

  const { data, refetch } = api.cache.getThemePresets();
  return (
    <Box p={"md"}>
      <Group mb="md" align="center" justify="space-between">
        <Title order={4}>{translateEditor("community_themes")}</Title>
        <Text component="a" href="https://quantframe.app/features/themes" target="_blank" rel="noreferrer">
          {translateEditor("get_more_out_of_themes")}
        </Text>
      </Group>
      <Flex p={"md"} gap="sm" justify="flex-start" align="flex-start" direction="row" wrap="wrap">
        <ThemePreview
          icon={defaultTheme.iconBase64}
          theme={defaultTheme.properties}
          name={defaultTheme.name}
          author={defaultTheme.author}
          onClick={() => switchTheme(defaultTheme.properties)}
        />
        {data?.map((theme, i) => (
          <ThemePreview
            key={i}
            icon={theme.iconBase64}
            fileName={theme.fileName}
            theme={theme.properties}
            name={theme.name}
            author={theme.author}
            onClick={() => {
              AddMetric("switch_theme", { success: "true", theme: theme.name, author: theme.author });
              switchTheme(theme.properties);
            }}
          />
        ))}
      </Flex>
      <Title order={4} mb="md">
        {translateEditor("theme_configuration")}
      </Title>
      <LiveThemeEditor onNewTheme={() => refetch()} />
    </Box>
  );
};
