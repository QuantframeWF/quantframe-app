import { translateCommon } from "@hooks/translate.hook";
import { Select, SelectProps } from "@mantine/core";

export type DateRangeValue = "7" | "30" | "90" | "365" | "all";

export type DateRangeOption = {
  value: string;
  label: string;
};

export type DateRangeSelectProps = Omit<SelectProps, "value" | "onChange" | "data"> & {
  value: string;
  onChange: (value: string) => void;
  options?: DateRangeOption[];
};

export const DATE_RANGE_VALUES: DateRangeValue[] = ["7", "30", "90", "365", "all"];

export function DateRangeSelect({ value, onChange, options, label, ...props }: DateRangeSelectProps) {
  const translate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateCommon(`date_range.${key}`, { ...context }, i18Key);

  const data = options ?? DATE_RANGE_VALUES.map((option) => ({ value: option, label: translate(`options.${option}`) }));

  return (
    <Select
      allowDeselect={false}
      label={label ?? translate("label")}
      data={data}
      value={value}
      onChange={(value) => value && onChange(value)}
      w={200}
      radius="md"
      {...props}
    />
  );
}
