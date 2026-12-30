import api from "@api/index";
import { useAppContext } from "@contexts/app.context";
import { useLiveScraperContext } from "@contexts/liveScraper.context";
import { translateComponent } from "@hooks/translate.hook";
import { Button, Center, Group, Stack, Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { TextTranslate } from "../../Shared/TextTranslate";

export function LiveScraperControl() {
  // States
  const { is_running, message } = useLiveScraperContext();
  const { settings } = useAppContext();

  // State
  const [showMessage, setShowMessage] = useState(false);

  // Translate general
  const translateLiveScraper = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateComponent(`live_scraper_control.${key}`, { ...context }, i18Key);
  const translatePrompt = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateLiveScraper(`prompts.${key}`, { ...context }, i18Key);
  const translateButtons = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateLiveScraper(`buttons.${key}`, { ...context }, i18Key);
  const translateErrors = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateLiveScraper(`errors.${key}`, { ...context }, i18Key);

  // Mutations
  const StartTradingMutation = useMutation({
    mutationFn: () => api.live_scraper.toggle(),
    onSuccess: async () => {},
    onError: () => notifications.show({ title: translateErrors("login.title"), message: translateErrors("login.message"), color: "red.7" }),
  });

  useEffect(() => {
    setShowMessage(!!message && message.i18nKey !== "");
  }, [message]);

  const ToggleLiveTrading = (start: boolean) => {
    if (start) {
      if (settings?.live_scraper.general.auto_delete)
        modals.openConfirmModal({
          title: translatePrompt("start.title"),
          children: <Text size="sm">{translatePrompt("start.message")}</Text>,
          labels: { confirm: translatePrompt("start.confirm"), cancel: translatePrompt("start.cancel") },
          onConfirm: async () => StartTradingMutation.mutate(),
        });
      else StartTradingMutation.mutate();
    } else {
      api.live_scraper.toggle();
    }
  };

  return (
    <Center>
      <Stack gap={5} justify="center">
        <Group justify="center">
          <Button loading={StartTradingMutation.isPending} onClick={() => ToggleLiveTrading(!is_running)}>
            {translateButtons(is_running ? "stop" : "start")}
          </Button>
        </Group>
        {is_running && showMessage && (
          <TextTranslate i18nKey={translateLiveScraper(message?.i18nKey || "", undefined, true)} values={message?.values || {}} />
        )}
      </Stack>
    </Center>
  );
}

