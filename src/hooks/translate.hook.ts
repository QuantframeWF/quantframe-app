import i18next from "i18next";

export const translateBase = (key: string, context?: { [key: string]: any }, i18Key?: boolean): string =>
  i18Key ? `${key}` : (i18next.t(`${key}`, { ...context }) as string);

export const translateCommon = (key: string, context?: { [key: string]: any }, i18Key?: boolean): string =>
  i18Key ? `common.${key}` : (i18next.t(`common.${key}`, { ...context }) as string);

export const translateGeneral = (key: string, context?: { [key: string]: any }, i18Key?: boolean): string =>
  i18Key ? `general.${key}` : (i18next.t(`general.${key}`, { ...context }) as string);

export const translateComponent = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
  i18Key ? `components.${key}` : (i18next.t(`components.${key}`, { ...context }) as string);

export const translateEnums = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
  i18Key ? `enums.${key}` : (i18next.t(`enums.${key}`, { ...context }) as string);

export const translateForms = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
  translateComponent(`forms.${key}`, { ...context }, i18Key);

export const translateDataGrid = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
  translateComponent(`dataTable.${key}`, { ...context }, i18Key) as string;

export const translateLayouts = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
  i18Key ? `layout.${key}` : (i18next.t(`layout.${key}`, { ...context }) as string);

export const translatePages = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
  i18Key ? `pages.${key}` : (i18next.t(`pages.${key}`, { ...context }) as string);

export const translateModals = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
  translateComponent(`modals.${key}`, { ...context }, i18Key) as string;

export const translateContexts = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
  i18Key ? `context.${key}` : (i18next.t(`context.${key}`, { ...context }) as string);

export const translateSockets = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
  i18Key ? `sockets.${key}` : (i18next.t(`sockets.${key}`, { ...context }) as string);
