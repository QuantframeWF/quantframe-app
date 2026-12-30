import api from "@api/index";
import { translateComponent } from "@hooks/translate.hook";
import { MultiSelect } from "@mantine/core";
import { upperFirst } from "@mantine/hooks";
import { useEffect, useState } from "react";

export type SelectItemTagsProps = {
  value: string[];
  label?: string;
  description?: string;
  onChange(tags: string[]): void;
};
export function SelectItemTags({ value, onChange, label, description }: SelectItemTagsProps) {
  // State
  const [tags, setTags] = useState<{ label: string; value: string }[]>([]);

  useEffect(() => {
    const go = async () => {
      const items = await api.cache.getTradableItems();
      const a = items.map((item) => item.tags).flat();
      const uniqueTags = Array.from(new Set(a)).map((tag) => ({ label: upperFirst(tag.replace("_", " ")), value: tag }));
      setTags(uniqueTags);
    };
    go();
  }, []);
  // Translate general
  const translate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    translateComponent(`select_item_tags.${key}`, { ...context }, i18Key);

  return (
    <MultiSelect
      searchable
      limit={5}
      label={label ?? translate("tags.label")}
      description={description ?? translate("tags.description")}
      data={tags}
      value={value}
      onChange={onChange}
      clearable
    />
  );
}
