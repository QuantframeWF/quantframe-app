import { modals } from "@mantine/modals";
import { Text } from "@mantine/core";

interface ModalHooks {
  translateBasePrompt: (key: string, context?: { [key: string]: any }) => string;
  deleteMutation: {
    mutateAsync: (id: string) => Promise<any>;
  };
}

export const useModals = ({ translateBasePrompt, deleteMutation }: ModalHooks) => {
  const OpenDeleteModal = (id: string) => {
    modals.openConfirmModal({
      title: translateBasePrompt("delete_chat.title"),
      children: <Text size="sm">{translateBasePrompt("delete_chat.message", { count: 1 })}</Text>,
      labels: { confirm: translateBasePrompt("delete_chat.confirm"), cancel: translateBasePrompt("delete_chat.cancel") },
      onConfirm: async () => await deleteMutation.mutateAsync(id),
    });
  };

  return {
    OpenDeleteModal,
  };
};
