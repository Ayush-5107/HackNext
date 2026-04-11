"use client";

import { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid,
} from "recharts";
import { format, parseISO } from "date-fns";

interface BiomarkerTrendProps {
  title: string;
  dataKey: string;
  color: string;
  threshold: number;
  data: { timestamp: string; [key: string]: number | string }[];
  loading?: boolean;
}

export default function BiomarkerTrend({
  title,
  dataKey,
  color,
  threshold,
  data,
  loading,
}: BiomarkerTrendProps) {
  const [range, setRange] = useState<7 | 30 | 90>(7);

  const filteredData = data.slice(0, range).reverse();

  const chartData = filteredData.map((d) => ({
    ...d,
    date: (() => {
      try {
        return format(parseISO(d.timestamp), "MMM dd");
      } catch {
        return d.timestamp;
      }
    })(),
    value: typeof d[dataKey] === "number" ? d[dataKey] : 0,
  }));

  if (loading) {
    return (
      <div className="glass-card p-5 h-[320px] animate-pulse">
        <div className="h-4 w-32 bg-[var(--hover)] rounded mb-4" />
        <div className="h-[240px] bg-[var(--hover)] rounded-lg" />
      </div>
    );
  }

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-[var(--foreground)]">{title}</h3>
        <div className="flex gap-1 bg-[var(--hover)] rounded-lg p-0.5">
          {([7, 30, 90] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1 text-xs rounded-md font-medium transition-colors ${
                range === r
                  ? "bg-[var(--card)] text-[var(--foreground)] shadow-sm"
                  : "text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
            >
              {r}d
            </button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id={`grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" opacity={0.3} />
          <XAxis
            dataKey="date"
            tick={{ fill: "var(--muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 1]}
            tick={{ fill: "var(--muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={30}
          />
          <Tooltip
            contentStyle={{
              background: "var(--card)",
              border: "1px solid var(--border)",
              borderRadius: "0.75rem",
              fontSize: "0.75rem",
            }}
            labelStyle={{ color: "var(--foreground)" }}
          />
          <ReferenceLine
            y={threshold}
            stroke="#f87171"
            strokeDasharray="4 4"
            strokeWidth={1.5}
            label={{ value: "Threshold", position: "right", fill: "#f87171", fontSize: 10 }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            fill={`url(#grad-${dataKey})`}
            dot={{ r: 3, fill: color }}
            activeDot={{ r: 5, strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
