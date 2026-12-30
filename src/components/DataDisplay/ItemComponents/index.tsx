import { Group, Title } from "@mantine/core";
import { TauriTypes } from "$types";
import { translateComponent } from "@hooks/translate.hook";
import { ItemComponent } from "../ItemComponent";

export function ItemComponents({ components }: { components: TauriTypes.ItemComponent[] }) {
  return (
    <>
      <Title order={3} mt={"md"}>
        {translateComponent("item_components")}
      </Title>
      <Group align="center">
        {components
          .filter((x) => x.tradable)
          .map((component, index) => (
            <ItemComponent key={index} component={component} />
          ))}
      </Group>
    </>
  );
}

