import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import type { AppRouterClient } from "../../api";

import { supabase } from "./supabase";

const link = new RPCLink({
  headers: async () => {
    const result = await supabase?.auth.getSession();
    const token = result?.data.session?.access_token;
    return token ? { authorization: `Bearer ${token}` } : {};
  },
  url: `${window.location.origin}/api/rpc`,
});

/** Direct typed client: await client.ping() */
export const client: AppRouterClient = createORPCClient(link);

/** TanStack Query helpers: useQuery(orpc.ping.queryOptions()) */
export const orpc = createTanstackQueryUtils(client);
