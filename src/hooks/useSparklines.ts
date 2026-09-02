'use client';
import useSWR from 'swr';
import fetcher from '@/lib/api';
import type { SparklineMap } from '@/lib/types';

interface SparklinesResponse {
  data: SparklineMap;
  lastUpdated: string;
}

export function useSparklines() {
  const { data, isLoading } = useSWR<SparklinesResponse>(
    '/api/market/sparklines',
    fetcher,
    {
      refreshInterval: 300_000, // 5 minuti, allineato alla cache server
      revalidateOnFocus: false,
      errorRetryCount: 2,
      errorRetryInterval: 15000,
    }
  );

  return {
    sparklines: data?.data ?? {},
    isLoading,
  };
}
