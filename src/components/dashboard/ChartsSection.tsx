import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from 'recharts'
import { Card } from '../ui/Card'

const colors = ['#4f46e5', '#0ea5e9', '#22c55e', '#f97316', '#a855f7']

interface Props {
  chartSeries: Array<{
    day: string
    cigarettes: number
    water: number
    gymMinutes: number
    todosCompleted: number
    todosCreated: number
    happyCount: number
    moodAvg: number
  }>
}

export const ChartsSection = ({ chartSeries }: Props) => {
  const pieData = [
    { name: 'Gym sessions', value: chartSeries.reduce((acc, item) => acc + (item.gymMinutes > 0 ? 1 : 0), 0) },
    { name: 'Happy moments', value: chartSeries.reduce((acc, item) => acc + item.happyCount, 0) },
    { name: 'Tasks completed', value: chartSeries.reduce((acc, item) => acc + item.todosCompleted, 0) },
  ]

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card title="Cigarette progress" padding="lg">
        <div className="h-72">
          <ResponsiveContainer>
            <LineChart data={chartSeries} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="day" hide={chartSeries.length > 14} tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="cigarettes" stroke="#f43f5e" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
      <Card title="Water intake" padding="lg">
        <div className="h-72">
          <ResponsiveContainer>
            <AreaChart data={chartSeries} margin={{ left: -20 }}>
              <defs>
                <linearGradient id="waterGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="day" hide tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={(value) => `${Math.round(value / 1000)}L`} />
              <Tooltip formatter={(value: number) => `${value} ml`} />
              <Area type="monotone" dataKey="water" stroke="#0ea5e9" fillOpacity={1} fill="url(#waterGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
      <Card title="Gym consistency" padding="lg">
        <div className="h-72">
          <ResponsiveContainer>
            <BarChart data={chartSeries} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="day" hide tick={{ fontSize: 12 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="gymMinutes" fill="#22c55e" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
      <Card title="Productivity & happiness" padding="lg">
        <div className="h-72 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={chartSeries} margin={{ left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" hide tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} domain={[0, 5]} />
                <Tooltip />
                <Line yAxisId="left" type="monotone" dataKey="todosCompleted" stroke="#6366f1" />
                <Line yAxisId="right" type="monotone" dataKey="moodAvg" stroke="#f97316" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Tooltip />
                <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={100} innerRadius={60} paddingAngle={4}>
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${entry.name}`} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Card>
    </div>
  )
}
