import { TauriTypes } from "$types";
import { GenerateTradeMessageModal, GenerateTradeMessageModalProps } from "@components/Modals/GenerateTradeMessage";
import { ItemDetailsModal, Operations } from "@components/Modals/ItemDetails";
import { translateCommon, translateModals } from "@hooks/translate.hook";
import { Text } from "@mantine/core";
import { modals } from "@mantine/modals";
interface ModalHooks {
  updateMutation: {
    mutateAsync: (data: TauriTypes.UpdateWishListItem) => Promise<any>;
  };
  updateMultipleMutation: {
    mutateAsync: (data: { ids: number[]; input: TauriTypes.UpdateWishListItem }) => Promise<any>;
  };
  deleteMutation: {
    mutateAsync: (id: number) => Promise<any>;
  };
  deleteMultipleMutation: {
    mutateAsync: (ids: number[]) => Promise<any>;
  };
  boughtMutation: {
    mutateAsync: (data: TauriTypes.BoughtWishListItem) => Promise<any>;
  };
}

export const useStockModals = ({ updateMutation, deleteMutation, boughtMutation, updateMultipleMutation, deleteMultipleMutation }: ModalHooks) => {
  const OpenMinimumPriceModal = (id: number, max_price: number) => {
    modals.openContextModal({
      modal: "prompt",
      title: translateCommon("prompts.maximum_price.title"),
      innerProps: {
        fields: [
          {
            name: "max_price",
            label: translateCommon("prompts.maximum_price.fields.maximum_price.label"),
            attributes: {
              min: 0,
              description: translateCommon("prompts.maximum_price.fields.maximum_price.description"),
            },
            value: max_price,
            type: "number",
          },
        ],
        onConfirm: async (data: { max_price: number }) => {
          if (!id) return;
          const { max_price } = data;
          await updateMutation.mutateAsync({ id, properties: { max_price } });
        },
        onCancel: (id: string) => modals.close(id),
      },
    });
  };

  const OpenInfoModal = (item: TauriTypes.WishListItem) => {
    modals.open({
      size: "100%",
      withCloseButton: false,
      children: <ItemDetailsModal value={item.id} lookup="wish_list_item" operations={[Operations.MarketInfo]} />,
    });
  };

  const OpenUpdateMultipleModal = (ids: number[]) => {
    const id = modals.open({
      size: "100%",
      withCloseButton: false,
      children: (
        <ItemDetailsModal
          value={ids[0]}
          lookup="wish_list_item"
          operations={[Operations.EditForm]}
          onSave={async (input: TauriTypes.UpdateWishListItem) => {
            if (ids.length == 1) await updateMutation.mutateAsync(input);
            else await updateMultipleMutation.mutateAsync({ ids, input: { ...input, id: -1 } });
            modals.close(id);
          }}
        />
      ),
    });
  };
  const OpenWTBModal = (input: GenerateTradeMessageModalProps) => {
    modals.open({
      size: "100%",
      title: translateModals("generate_trade_message.title", { count: input.items.length }),
      withCloseButton: false,
      children: <GenerateTradeMessageModal {...input} />,
    });
  };
  const OpenDeleteModal = (id: number) => {
    modals.openConfirmModal({
      title: translateCommon("prompts.delete_item.title"),
      children: <Text size="sm">{translateCommon("prompts.delete_item.message", { count: 1 })}</Text>,
      labels: { confirm: translateCommon("prompts.delete_item.confirm"), cancel: translateCommon("prompts.delete_item.cancel") },
      onConfirm: async () => await deleteMutation.mutateAsync(id),
    });
  };
  const OpenDeleteMultipleModal = (ids: number[]) => {
    modals.openConfirmModal({
      title: translateCommon("prompts.delete_multiple_items.title"),
      children: <Text size="sm">{translateCommon("prompts.delete_multiple_items.message", { count: ids.length })}</Text>,
      labels: {
        confirm: translateCommon("prompts.delete_multiple_items.confirm"),
        cancel: translateCommon("prompts.delete_multiple_items.cancel"),
      },
      onConfirm: async () => await deleteMultipleMutation.mutateAsync(ids),
    });
  };
  const OpenBoughtModal = (stock: TauriTypes.WishListItem) => {
    modals.openContextModal({
      modal: "prompt",
      title: translateCommon("prompts.bought_manual.title"),
      innerProps: {
        fields: [
          {
            name: "quantity",
            label: translateCommon("prompts.sell_manual.fields.quantity.label"),
            attributes: {
              min: 0,
              max: stock.quantity,
            },
            value: stock.quantity,
            type: "number",
          },
          {
            name: "bought",
            label: translateCommon("prompts.bought_manual.fields.bought.label"),
            attributes: {
              min: 0,
            },
            value: 0,
            type: "number",
          },
        ],
        onConfirm: async (data: { bought: number; quantity: number }) => {
          if (!stock) return;
          const { bought, quantity } = data;
          await boughtMutation.mutateAsync({ id: stock.id, wfm_url: stock.wfm_url, sub_type: stock.sub_type, price: bought, quantity });
        },
        onCancel: (id: string) => modals.close(id),
      },
    });
  };

  return {
    OpenMinimumPriceModal,
    OpenInfoModal,
    OpenUpdateMultipleModal,
    OpenDeleteModal,
    OpenDeleteMultipleModal,
    OpenBoughtModal,
    OpenWTBModal,
  };
};
