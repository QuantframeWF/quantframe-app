import { modals } from "@mantine/modals";
import { Text } from "@mantine/core";
import { TauriTypes } from "$types";
import { translateCommon } from "@hooks/translate.hook";
import { UpdateTransaction } from "@components/Forms/UpdateTransaction";

interface ModalHooks {
  translateBasePrompt: (key: string, context?: { [key: string]: any }) => string;
  translatePrompt: (key: string, context?: { [key: string]: any }) => string;
  refetchQueries: () => void;
  setLoadingRows: (callback: (prev: string[]) => string[]) => void;
  updateMutation: {
    mutateAsync: (data: TauriTypes.UpdateTransaction) => Promise<any>;
  };
  deleteMutation: {
    mutateAsync: (id: number) => Promise<any>;
  };
  deleteMultipleMutation: {
    mutateAsync: (ids: number[]) => Promise<any>;
  };
}

export const useModals = ({ translatePrompt, setLoadingRows, updateMutation, deleteMutation, deleteMultipleMutation }: ModalHooks) => {
  const OpenUpdateModal = (item: TauriTypes.TransactionDto) => {
    modals.open({
      title: translatePrompt("update_title"),
      children: (
        <UpdateTransaction
          value={item}
          onSubmit={async (data) => {
            await updateMutation.mutateAsync(data);
            modals.closeAll();
          }}
        />
      ),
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

  const OpenDeleteBulkModal = (ids: number[]) => {
    modals.openConfirmModal({
      title: translateCommon("prompts.delete_multiple_items.title", { count: ids.length }),
      children: <Text size="sm">{translateCommon("prompts.delete_multiple_items.message", { count: ids.length })}</Text>,
      labels: {
        confirm: translateCommon("prompts.delete_multiple_items.confirm"),
        cancel: translateCommon("prompts.delete_multiple_items.cancel"),
      },
      onConfirm: async () => {
        await deleteMultipleMutation.mutateAsync(ids);
        setLoadingRows(() => []);
      },
    });
  };

  return {
    OpenUpdateModal,
    OpenDeleteModal,
    OpenDeleteBulkModal,
  };
};
