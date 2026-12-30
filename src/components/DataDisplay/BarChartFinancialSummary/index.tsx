import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { TauriTypes } from "$types";
import { translateComponent } from "@hooks/translate.hook";
import { Stack, Tooltip } from "@mantine/core";
import { faCartShopping, faHandHoldingDollar, faHandshake, faMoneyBillTrendUp, faSackDollar } from "@fortawesome/free-solid-svg-icons";
import { faMoneyBillTrendDown } from "@icons";
import { TextTranslate } from "../../Shared/TextTranslate";

export const BarChartFinancialSummary = ({ statistics }: { statistics: TauriTypes.FinancialReport | undefined }) => {
  const translate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateComponent(`bar_chart_financial_summary.${key}`, { ...context }, i18Key);
  const translateTooltips = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translate(`tooltips.${key}`, { ...context }, i18Key);
  const ExtraComponents = {
    expenseIco: (
      <Tooltip label={translateTooltips("expense")}>
        <FontAwesomeIcon icon={faMoneyBillTrendDown} />
      </Tooltip>
    ),
    revenueIco: (
      <Tooltip label={translateTooltips("revenue")}>
        <FontAwesomeIcon icon={faMoneyBillTrendUp} />
      </Tooltip>
    ),
    profitIco: (
      <Tooltip label={translateTooltips("profit")}>
        <FontAwesomeIcon icon={faSackDollar} />
      </Tooltip>
    ),
    tradeIco: (
      <Tooltip label={translateTooltips("trades")}>
        <FontAwesomeIcon icon={faHandshake} />
      </Tooltip>
    ),
    purchaseIco: (
      <Tooltip label={translateTooltips("purchases")}>
        <FontAwesomeIcon icon={faCartShopping} />
      </Tooltip>
    ),
    saleIco: (
      <Tooltip label={translateTooltips("sales")}>
        <FontAwesomeIcon icon={faHandHoldingDollar} />
      </Tooltip>
    ),
  };

  return (
    <Stack gap={"xs"}>
      <TextTranslate
        style={{ display: "flex", gap: "4px", alignItems: "center" }}
        i18nKey={translate("profit", undefined, true)}
        values={{ expense: statistics?.expenses || 0, revenue: statistics?.revenue || 0, profit: statistics?.total_profit || 0 }}
        components={ExtraComponents}
      />
      <TextTranslate
        i18nKey={translate("trades", undefined, true)}
        values={{
          purchases: statistics?.purchases_count || 0,
          sales: statistics?.sale_count || 0,
          trades: (statistics?.sale_count || 0) + (statistics?.purchases_count || 0),
        }}
        components={ExtraComponents}
      />
    </Stack>
  );
};

