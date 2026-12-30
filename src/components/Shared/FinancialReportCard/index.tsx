import { TauriTypes } from "$types";
import { translateComponent } from "@hooks/translate.hook";
import { StatsWithSegments } from "../StatsWithSegments";
import { Stack } from "@mantine/core";

export interface FinancialReportCardProps {
  data: TauriTypes.FinancialReport | undefined;
  hideComponents?: ("total_transactions" | "trade_count" | "revenue" | "expenses" | "total_profit" | "highest_revenue" | "highest_expense")[];
  hideTradeCount?: boolean;
  loading?: boolean;
  hidePercentBar?: boolean;
}

export const FinancialReportCard = ({ data, hideComponents, hideTradeCount, hidePercentBar }: FinancialReportCardProps) => {
  const translate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateComponent(`financial_report_card.${key}`, { ...context }, i18Key);

  return (
    <StatsWithSegments
      p={0}
      orientation="vertical"
      h={320}
      hidePercentBar={hidePercentBar}
      segments={[
        {
          label: translate("labels.total_transactions"),
          count: data?.total_transactions || 0,
          color: "orange",
          tooltip: translate("tooltips.total_credits"),
          part: data?.properties?.total_credits || 0,
          hideInProgress: true,
          hide: hideComponents?.includes("total_transactions"),
          suffix: " C",
          decimalScale: 2,
        },
        {
          label: translate("labels.trade_count"),
          count: data?.properties?.total_trades || 0,
          color: "var(--qf-transaction-type-trade)",
          hide: hideComponents?.includes("trade_count") || hideTradeCount,
        },
        {
          label: translate("labels.revenue"),
          count: data?.sale_count || 0,
          color: "green",
          part: data?.revenue || 0,
          usePartForPercentage: true,
          tooltip: translate("tooltips.total_revenue"),
          hide: hideComponents?.includes("revenue"),
          suffix: " P",
        },
        {
          label: translate("labels.expenses"),
          count: data?.purchases_count || 0,
          color: "red",
          part: data?.expenses || 0,
          usePartForPercentage: true,
          tooltip: translate("tooltips.total_expenses"),
          hide: hideComponents?.includes("expenses"),
          suffix: " P",
        },
        {
          label: translate("labels.total_profit"),
          count: data?.total_profit || 0,
          color: "teal",
          hideInProgress: true,
          tooltip: translate("tooltips.average_profit"),
          part: data?.average_profit || 0,
          hide: hideComponents?.includes("total_profit"),
          suffix: " P",
          decimalScale: 2,
        },
      ]}
      showPercent
      footer={
        <Stack>
          <StatsWithSegments
            p={0}
            hidePercentBar
            segments={[
              {
                label: translate("labels.highest_revenue"),
                count: data?.highest_revenue || 0,
                color: "green",
                tooltip: translate("tooltips.lowest_revenue"),
                part: data?.lowest_revenue || 0,
                decimalScale: 2,
                hide: hideComponents?.includes("highest_revenue"),
              },
              {
                label: translate("labels.highest_expense"),
                count: data?.highest_expense || 0,
                color: "red",
                tooltip: translate("tooltips.lowest_expense"),
                part: data?.lowest_expense || 0,
                decimalScale: 2,
                hide: hideComponents?.includes("highest_expense"),
              },
            ]}
            showPercent
          />
        </Stack>
      }
    />
  );
};

