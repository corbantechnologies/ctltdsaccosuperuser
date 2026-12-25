"use client";

import { useQuery } from "@tanstack/react-query";
import useAxiosAuth from "../authentication/useAxiosAuth";
import { getErrorEvent, getErrorLog, getErrorLogSummary } from "@/services/errorlog";

const hasToken = (token) => !!token?.headers?.Authorization && !/undefined|null/.test(token.headers.Authorization);

export function useFetchErrorLog(params = {}) {
  const token = useAxiosAuth();
  return useQuery({
    queryKey: ["errorlog", params],
    queryFn: () => getErrorLog(token, params),
    enabled: hasToken(token),
  });
}

export function useFetchErrorLogSummary() {
  const token = useAxiosAuth();
  return useQuery({
    queryKey: ["errorlog-summary"],
    queryFn: () => getErrorLogSummary(token),
    enabled: hasToken(token),
  });
}

export function useFetchErrorEvent(ref) {
  const token = useAxiosAuth();
  return useQuery({
    queryKey: ["errorlog-event", ref],
    queryFn: () => getErrorEvent(ref, token),
    enabled: !!ref && hasToken(token),
  });
}
