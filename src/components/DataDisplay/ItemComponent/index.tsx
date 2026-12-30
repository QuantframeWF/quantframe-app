import { Group } from "@mantine/core";
import { TauriTypes } from "$types";
import { TextTranslate } from "../../Shared/TextTranslate";
import { translateComponent } from "@hooks/translate.hook";
export type ItemComponentProps = {
  component: TauriTypes.ItemComponent;
};

export function ItemComponent({ component }: ItemComponentProps) {
  return (
    <Group align="center">
      <TextTranslate
        size="lg"
        i18nKey={translateComponent("item_component", undefined, true)}
        values={{ name: component.name, count: component.itemCount }}
      />
    </Group>
  );
}

