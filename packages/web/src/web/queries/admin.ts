import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";

export function useAdminSession(userId: string | undefined) {
  return useQuery({
    ...orpc.storeAdmin.session.queryOptions(),
    queryKey: ["store-admin", userId],
    enabled: !!userId,
    retry: false,
    staleTime: 0,
  });
}
export function useSaveProduct() {
  const queryClient = useQueryClient();
  return useMutation(
    orpc.storeAdmin.saveProduct.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries({ queryKey: orpc.catalogue.list.key() }),
    }),
  );
}
