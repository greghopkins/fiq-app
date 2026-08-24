"use client";

import useSWR from "swr";
import { getData } from "@/lib/data/factory";
import type { Entitlement } from "@/lib/data/contracts";

export function useSession() {
  const swr = useSWR(["session"], () => getData().session.getSession());
  const entitled = (e: Entitlement) =>
    swr.data?.entitlements.includes(e) ?? false;
  return { ...swr, session: swr.data, entitled };
}
