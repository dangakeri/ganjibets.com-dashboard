import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { format } from "date-fns";
import { useGetMonthlyAnalytics } from "../hooks/useGetAnalytics";

export default function RevenueChart() {
  const { monthlyAnalytics, isLoading } = useGetMonthlyAnalytics();

  const chartData = Array.isArray(monthlyAnalytics)
    ? monthlyAnalytics.map((item) => {
        const date = new Date(item.year, item.month - 1);
        return {
          date: format(date, "MMM/yy"),
          revenue: item.revenue,
          betAmount: item.betAmount,
          winAmount: item.winAmount,
        };
      })
    : [];

  let growthRate = 0;

  if (chartData.length >= 2) {
    const current = chartData[chartData.length - 1].revenue;
    const previous = chartData[chartData.length - 2].revenue;

    if (previous > 0) {
      growthRate = ((current - previous) / previous) * 100;
    }
  }

  //
  return (
    <div className="p-6 rounded bg-white">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-semibold text-lg text-gray-800">Overview</h2>
        <span
          className={`text-sm font-medium px-2 py-1 rounded-full ${
            growthRate >= 0
              ? "text-green-600 bg-green-100"
              : "text-red-500 bg-red-100"
          }`}
        >
          {growthRate >= 0 ? "+" : ""}
          {growthRate.toFixed(2)}% this month
        </span>
      </div>

      {isLoading ? (
        <p className="text-sm text-gray-500">Loading...</p>
      ) : (
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#fff",
                borderColor: "#E5E7EB",
                borderRadius: 8,
                fontSize: 12,
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#3B82F6"
              strokeWidth={2}
              dot={{ r: 4, stroke: "#3B82F6", strokeWidth: 2, fill: "#fff" }}
              activeDot={{ r: 6 }}
              name="Revenue"
            />
            <Line
              type="monotone"
              dataKey="betAmount"
              stroke="#10B981"
              strokeWidth={2}
              dot={{ r: 4, stroke: "#10B981", strokeWidth: 2, fill: "#fff" }}
              activeDot={{ r: 6 }}
              name="Bet Amount"
            />
            <Line
              type="monotone"
              dataKey="winAmount"
              stroke="#F59E0B"
              strokeWidth={2}
              dot={{ r: 4, stroke: "#F59E0B", strokeWidth: 2, fill: "#fff" }}
              activeDot={{ r: 6 }}
              name="Win Amount"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
