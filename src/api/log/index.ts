// Module methods below call TanStack hooks directly from render.
/* eslint-disable react-hooks/rules-of-hooks */
import { translateCommon } from "@hooks/translate.hook";
import { notifications } from "@mantine/notifications";
import { useMutation } from "@tanstack/react-query";
import { TauriClient } from "..";

export class LogModule {
  constructor(private readonly client: TauriClient) {}

  export_logs() {
    const translateBase = (key: string, context?: { [key: string]: any }, i18Key?: boolean): string =>
      translateCommon(`notifications.log_export.${key}`, { ...context }, i18Key);
    const translateErrors = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
      translateBase(`error.${key}`, { ...context }, i18Key);
    const translateSuccess = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
      translateBase(`success.${key}`, { ...context }, i18Key);
    return useMutation({
      mutationFn: () => this.client.sendInvoke<string>("log_export"),
      onError: (e) => {
        console.error(e);
        notifications.show({ title: translateErrors("title"), message: translateErrors("message", { path: e }), color: "red.7" });
      },
      onSuccess: (path: string) => {
        notifications.show({
          title: translateSuccess("title"),
          message: translateSuccess("message", { path }),
          color: "green.7",
        });
      },
    });
  }
}
