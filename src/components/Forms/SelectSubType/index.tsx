import { TauriTypes } from "$types";
import { translateForms } from "@hooks/translate.hook";
import { Group, NumberInput, Select } from "@mantine/core";
import { upperFirst } from "@mantine/hooks";

export type SelectSubTypeProps = {
  value: TauriTypes.SubType | undefined;
  availableSubTypes?: TauriTypes.CacheTradableItemSubType;
  showLabel?: boolean;
  onChange(item: TauriTypes.SubType): void;
};
export function SelectSubType({ value, availableSubTypes, showLabel = true, onChange }: SelectSubTypeProps) {
  if (!availableSubTypes) return null;

  // Translate general
  const translate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForms(`select_sub_type.${key}`, { ...context }, i18Key);
  const translateFormFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translate(`fields.${key}`, { ...context }, i18Key);

  return (
    <Group>
      {availableSubTypes.variants && (
        <Select
          label={showLabel ? translateFormFields("variant.label") : undefined}
          placeholder={translateFormFields("variant.placeholder")}
          data={availableSubTypes.variants.map((variant) => ({ label: upperFirst(variant), value: variant }))}
          required
          value={value?.variant || availableSubTypes.variants[0] || ""}
          onChange={(variant) => {
            if (!value || !variant) return;
            onChange({ ...value, variant });
          }}
        />
      )}
      {availableSubTypes.maxRank && (
        <NumberInput
          w={150}
          required
          label={showLabel ? translateFormFields("rank.label") : undefined}
          placeholder={showLabel ? translateFormFields("rank.placeholder") : undefined}
          value={value?.rank || 0}
          min={0}
          max={availableSubTypes.maxRank}
          onChange={(event) => {
            if (!value) return;
            onChange({ ...value, rank: Number(event) });
          }}
        />
      )}
      {availableSubTypes.cyanStars && (
        <NumberInput
          w={150}
          required
          label={showLabel ? translateFormFields("cyan_stars.label") : undefined}
          placeholder={translateFormFields("cyan_stars.placeholder")}
          value={value?.cyan_stars || 0}
          min={0}
          max={availableSubTypes.cyanStars}
          onChange={(event) => {
            if (!value) return;
            onChange({ ...value, cyan_stars: Number(event) });
          }}
        />
      )}
      {availableSubTypes.amberStars && (
        <NumberInput
          w={150}
          required
          label={showLabel ? translateFormFields("amber_stars.label") : undefined}
          placeholder={translateFormFields("amber_stars.placeholder")}
          value={value?.amber_stars || 0}
          min={0}
          max={availableSubTypes.amberStars}
          onChange={(event) => {
            if (!value) return;
            onChange({ ...value, amber_stars: Number(event) });
          }}
        />
      )}
    </Group>
  );
}
