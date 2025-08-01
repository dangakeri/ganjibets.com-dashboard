import { useQuery } from "@tanstack/react-query";
import {
  analyticsServices,
  getMonthlyAnalytics,
} from "../services/analyticServices";
import toast from "react-hot-toast";

export function useGetAnalytics(startDate, endDate) {
  const {
    data: analytics,
    isPending: isLoading,
    error,
    refetch,
  } = useQuery({
    queryFn: () => analyticsServices({ startDate, endDate }),
    queryKey: ["analyticsServices", startDate, endDate],
    onError: (err) => {
      toast.error(
        err?.message ?? "Something went wrong fetching your analytics"
      );
    },
  });

  return { analytics, isLoading, error, refetch };
}
export function useGetMonthlyAnalytics() {
  const {
    data: monthlyAnalytics,
    isPending: isLoading,
    error,
    refetch,
  } = useQuery({
    queryFn: () => getMonthlyAnalytics(),
    queryKey: ["monthlyAnalytics"],
    onError: (error) => {
      toast.error(
        error?.message ?? "Something went wrong fetching your monthly analytics"
      );
    },
  });
  return { monthlyAnalytics, isLoading, error, refetch };
}
