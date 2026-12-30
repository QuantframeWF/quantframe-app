import { Container, Text, Divider, Grid, Group, Paper, ScrollArea, useMantineTheme } from "@mantine/core";
import api from "@api/index";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBoxOpen, faCalendarAlt, faMoneyBill } from "@fortawesome/free-solid-svg-icons";
import { translatePages } from "@hooks/translate.hook";
import { TextTranslate } from "@components/Shared/TextTranslate";
import i18next from "i18next";
import { TauriTypes } from "$types";
import classes from "./Home.module.css";
import { StatsWithIcon } from "@components/Shared/StatsWithIcon";
import { BarCardChart } from "@components/Shared/BarCardChart";
import { ColorInfo } from "@components/Shared/ColorInfo";
import { TransactionListItem } from "@components/DataDisplay/TransactionListItem";
import { useHasAlert } from "@hooks/useHasAlert.hook";
import { useTauriEvent } from "@hooks/useTauriEvent.hook";
import { BestByCategoryTable } from "@components/DataDisplay/BestByCategoryTable";
import { BarChartFinancialSummary } from "../../components/DataDisplay/BarChartFinancialSummary";

export default function HomePage() {
  const theme = useMantineTheme();

  // Translate general
  const translate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) => translatePages(`home.${key}`, { ...context }, i18Key);
  const translateCards = (key: string, context?: { [key: string]: any }, i18Key?: boolean) => translate(`cards.${key}`, { ...context }, i18Key);

  const { data: summary, refetch: refetchSummary } = api.dashboard.summary();
  const handleRefresh = (_data: any) => {
    refetchSummary();
  };
  // Use the custom hook for Tauri events
  useTauriEvent(TauriTypes.Events.RefreshTransactions, handleRefresh, []);
  return (
    <Container size={"100%"}>
      <Grid className={classes.wrapper} data-has-alert={useHasAlert()}>
        <Grid.Col span={4}>
          <StatsWithIcon
            count={summary?.total.total_profit || 0}
            color={theme.other.chartStyles.total.bgColor}
            title={translateCards("total.title")}
            icon={<FontAwesomeIcon size="2x" icon={faMoneyBill} />}
            footer={
              <TextTranslate
                i18nKey={translateCards("total.footer")}
                values={{
                  sales: summary?.total.sale_count || 0,
                  purchases: summary?.total.purchases_count || 0,
                  quantity: summary?.total.total_transactions || 0,
                  profit_margin: (summary?.total.profit_margin || 0).toFixed(2),
                }}
              />
            }
          />
        </Grid.Col>
        <Grid.Col span={4}>
          <StatsWithIcon
            count={summary?.today.summary.total_profit || 0}
            color={theme.other.chartStyles.today.bgColor}
            title={translateCards("today.title")}
            icon={<FontAwesomeIcon size="2x" icon={faCalendarAlt} />}
            footer={
              <TextTranslate
                i18nKey={translateCards("today.footer")}
                values={{
                  sales: summary?.today.summary.sale_count || 0,
                  purchases: summary?.today.summary.purchases_count || 0,
                  quantity: summary?.today.summary.total_transactions || 0,
                  profit_margin: (summary?.today.summary.profit_margin || 0).toFixed(2),
                }}
              />
            }
          />
        </Grid.Col>
        <Grid.Col span={4}>
          <StatsWithIcon
            count={summary?.best_seller.total_profit || 0}
            color={theme.other.chartStyles.lastDays.bgColor}
            title={translateCards("best_seller.title")}
            icon={<FontAwesomeIcon size="2x" icon={faBoxOpen} />}
            footer={
              <TextTranslate
                i18nKey={translateCards("best_seller.footer")}
                values={{
                  name: summary?.best_seller.properties.item_name || "",
                  sales: summary?.best_seller.sale_count || 0,
                  purchases: summary?.best_seller.purchases_count || 0,
                  quantity: summary?.best_seller.total_transactions || 0,
                  profit_margin: (summary?.best_seller.profit_margin || 0).toFixed(2),
                }}
              />
            }
          />
        </Grid.Col>
      </Grid>
      <Grid>
        <Grid.Col span={4}>
          <BarCardChart
            title={translateCards("total.bar_chart.title")}
            labels={i18next.t("months", { returnObjects: true }) as string[]}
            chartStyle={{ background: theme.other.chartStyles.total.bgColor, height: "200px" }}
            datasets={[
              {
                label: translateCards("total.bar_chart.datasets.this_year"),
                data: summary?.total.present_year.chart.values || [],
                backgroundColor: theme.other.chartStyles.total.currentYearLineColor,
              },
              {
                label: translateCards("total.bar_chart.datasets.last_year"),
                data: summary?.total.last_year.chart.values || [],
                backgroundColor: theme.other.chartStyles.total.lastYearLineColor,
              },
            ]}
            context={<BarChartFinancialSummary statistics={summary?.total as TauriTypes.FinancialReport} />}
          />
        </Grid.Col>
        <Grid.Col span={4}>
          <BarCardChart
            title={translateCards("today.bar_chart.title")}
            labels={summary?.today.chart.labels || []}
            chartStyle={{ background: theme.other.chartStyles.today.bgColor, height: "200px" }}
            datasets={[
              {
                label: translateCards("today.bar_chart.datasets.profit"),
                data: summary?.today.chart.values || [],
                backgroundColor: theme.other.chartStyles.today.lineColor,
              },
            ]}
            context={<BarChartFinancialSummary statistics={summary?.today.summary as TauriTypes.FinancialReport} />}
          />
        </Grid.Col>
        <Grid.Col span={4}>
          <BarCardChart
            title={translateCards("recent_days.bar_chart.title", { days: (summary?.recent_days.chart.labels.length || 1) - 1 || 0 })}
            labels={summary?.recent_days.chart.labels || []}
            chartStyle={{ background: theme.other.chartStyles.lastDays.bgColor, height: "200px" }}
            datasets={[
              {
                label: translateCards("recent_days.bar_chart.datasets.profit"),
                data: summary?.recent_days.chart.values || [],
                backgroundColor: theme.other.chartStyles.lastDays.lineColor,
              },
            ]}
            context={<BarChartFinancialSummary statistics={summary?.recent_days.summary as TauriTypes.FinancialReport} />}
          />
        </Grid.Col>
      </Grid>
      <Grid mt={"md"}>
        <Grid.Col span={6}>
          <Paper>
            <Group p={10} justify="space-between">
              <Text>{translateCards("last_transaction.title")}</Text>
              <Group>
                <ColorInfo
                  infoProps={{
                    "data-color-mode": "bg",
                    "data-transaction-type": "purchase",
                  }}
                  text={translateCards("last_transaction.info_box.purchase", { count: summary?.total.purchases_count || 0 })}
                />
                <ColorInfo
                  infoProps={{
                    "data-color-mode": "bg",
                    "data-transaction-type": "sale",
                  }}
                  text={translateCards("last_transaction.info_box.sale", { count: summary?.total.sale_count || 0 })}
                />
              </Group>
            </Group>
            <Divider />
            <ScrollArea className={classes.transactions} p={10} data-has-alert={useHasAlert()}>
              {summary?.resent_transactions.map((transaction, index) => (
                <TransactionListItem key={index} transaction={transaction} />
              ))}
            </ScrollArea>
          </Paper>
        </Grid.Col>
        <Grid.Col span={6}>
          <BestByCategoryTable records={summary?.categories || []} />
        </Grid.Col>
      </Grid>
    </Container>
  );
}
