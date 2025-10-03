import React from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'

type DataItem = { name: string; value: number }

const COLORS = ['#EF4444', '#22C55E', '#FACC15']

export default function DonutChart({ data }: { data: DataItem[] }) {
  const total = data.reduce((s, d) => s + d.value, 0)

  return (
    <div className="w-full h-64 flex items-center justify-center relative">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={2}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>

      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-bold">{total}</span>
        <span className="text-sm text-gray-500">Total</span>
      </div>
    </div>
  )
}
