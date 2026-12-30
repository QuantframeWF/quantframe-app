import { TauriTypes } from "$types";
import api from "@api/index";
import { TokenSearchSelect } from "@components/Forms/TokenSearchSelect";
import { translateForms } from "@hooks/translate.hook";
import { Group } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

export type SelectRivenWeaponProps = {
  value: string;
  description?: string;
  onChange(item: SelectCacheRivenWeapon): void;
};

export interface SelectCacheRivenWeapon extends Omit<TauriTypes.CacheRivenWeapon, "sub_type"> {
  label: string;
  value: string;
}
export function SelectRivenWeapon({ value, onChange, description }: SelectRivenWeaponProps) {
  // State
  const [items, setItems] = useState<SelectCacheRivenWeapon[]>([]);

  // Translate general
  const translate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateForms(`select_riven_weapon.${key}`, { ...context }, i18Key);
  const translateFormFields = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translate(`fields.${key}`, { ...context }, i18Key);

  // Fetch data from rust side
  const { data } = useQuery({
    queryKey: ["cache_riven_weapons"],
    queryFn: () => api.cache.getRivenWeapons(),
  });

  useEffect(() => {
    if (!data) return;
    setItems(
      data.map((item) => ({
        ...item,
        label: item.name,
        value: item.wfmRivenUrl,
        sub_type: undefined,
      })),
    );
  }, [data]);

  const handleSelect = (item: SelectCacheRivenWeapon) => {
    const new_item = { ...item };
    onChange(new_item);
  };

  return (
    <Group>
      <TokenSearchSelect
        w={250}
        autoSelectOnBlur
        selectFirstOptionOnChange
        required
        label={translateFormFields("weapon.label")}
        placeholder={translateFormFields("weapon.placeholder")}
        description={description}
        data={items}
        searchKeys={["label"]}
        limit={10}
        maxDropdownHeight={400}
        value={value}
        onItemSelect={(item) => {
          if (!item) return;
          handleSelect(item);
        }}
      />
    </Group>
  );
}

