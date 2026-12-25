"use client";

import { apiActions } from "@/tools/axios";

export const getErrorLog = async (token, params = {}) => {
  const response = await apiActions?.get("/api/v1/errorlog/", { ...token, params });
  return response?.data;
};

export const getErrorLogSummary = async (token) => {
  const response = await apiActions?.get("/api/v1/errorlog/summary/", token);
  return response?.data;
};

export const getErrorEvent = async (ref, token) => {
  const response = await apiActions?.get(`/api/v1/errorlog/${ref}/`, token);
  return response?.data;
};

export const setErrorHandled = async (ref, handled, token) => {
  const response = await apiActions?.patch(`/api/v1/errorlog/${ref}/`, { handled }, token);
  return response?.data;
};
