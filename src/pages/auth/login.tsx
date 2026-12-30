import { ResponseError, TauriTypes } from "$types";
import api, { SendTauriDataEvent } from "@api/index";
import { LogInForm } from "@components/Forms/LogIn";
import { TextTranslate } from "@components/Shared/TextTranslate";
import { useTauriEvent } from "@hooks/useTauriEvent.hook";
import { translateContexts, translatePages } from "@hooks/translate.hook";
import { Center, Progress } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useMutation } from "@tanstack/react-query";
import { PlaySound } from "@utils/helper";
import { useState } from "react";

export default function LoginPage() {
  // States
  // const navigate = useNavigate();
  const [interval, setInterval] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [is_banned, setIsBanned] = useState(false);
  const [banned_reason, setBannedReason] = useState<string | undefined>(undefined);

  // Translate general
  const translatePage = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translatePages(`auth.${key}`, { ...context }, i18Key);
  const translateErrors = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translatePage(`errors.${key}`, { ...context }, i18Key);
  const translateSuccess = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translatePage(`success.${key}`, { ...context }, i18Key);
  const translateProgress = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translatePage(`progress.${key}`, { ...context }, i18Key);

  // Mutations
  const logInMutation = useMutation({
    mutationFn: (data: { email: string; password: string }) => {
      setInterval(0);
      setProgressText(translateProgress("logging_in"));
      return api.auth.login(data.email, data.password);
    },
    onSuccess: async (u) => {
      if (!u) return;
      setIsBanned(u.qf_banned);
      if (u.qf_banned)
        return notifications.show({ title: translateErrors("login.title"), message: translateErrors("login.banned"), color: "red.7" });
      if (!u.verification)
        return notifications.show({ title: translateErrors("login.title"), message: translateErrors("login.verification"), color: "red.7" });
      setBannedReason(u.qf_banned_reason);
      notifications.show({
        title: translateSuccess("login.title"),
        message: translateSuccess("login.message", { name: u.wfm_username }),
        color: "green.7",
      });
      SendTauriDataEvent(TauriTypes.Events.UpdateUser, TauriTypes.EventOperations.SET, u);
      await PlaySound("windows_xp_startup.mp3", 1.0);
    },
    onError: (err: ResponseError) => {
      console.error(err);
      const { type } = err.properties as any;
      return notifications.show({
        title: translateErrors("login.title"),
        message: type ? translateErrors(`login.${type}`) : err.cause,
        color: "red.7",
        autoClose: false,
      });
    },
  });

  const handleStartupProgress = (data: { i18n_key: string; values?: { [key: string]: any } }) => {
    setInterval((prev) => prev + 1);
    setProgressText(translateContexts(`app.${data.i18n_key}`, data.values));
  };

  useTauriEvent(TauriTypes.Events.OnStartingUp, handleStartupProgress, []);
  return (
    <Center w={"100%"} h={"92vh"}>
      <LogInForm
        hide_submit={is_banned}
        is_loading={logInMutation.isPending}
        onSubmit={(d: { email: string; password: string }) => logInMutation.mutate(d)}
        footerContent={
          <>
            {logInMutation.isPending && (
              <Progress.Root size="xl">
                <Progress.Section value={(interval / 5) * 100}>
                  <Progress.Label>{progressText}</Progress.Label>
                </Progress.Section>
              </Progress.Root>
            )}
            {is_banned && <TextTranslate i18nKey={translateErrors("login.ban_reason")} values={{ reason: banned_reason || "" }} />}
          </>
        }
      />
    </Center>
  );
}
