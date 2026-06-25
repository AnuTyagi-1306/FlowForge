import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) {
    return null
  }

  const item = payload[0]?.payload
  if (!item) {
    return null
  }

  return (
    <div className="rounded-xl border border-[#456174]/45 bg-[#12212e]/95 px-3 py-2 text-xs text-[#bdd4da] shadow-lg">
      <div className="font-semibold text-[#def3f7]">{item.task}</div>
      <div className="mt-1">Start: {item.start}</div>
      <div>End: {item.end}</div>
      <div>Duration: {item.duration}</div>
    </div>
  )
}

export default function GanttChart({ data, currentTime = null }) {
  if (!data?.length) {
    return (
      <div className="flex h-full items-center justify-center rounded-2xl border border-[#355465] bg-[#12212e]/80 text-sm text-[#7f9eab]">
        Run simulation to generate timeline.
      </div>
    )
  }

  const chartData = data.map((item) => ({
    ...item,
    task: item.label,
    timeLabel: `${item.start} - ${item.end}`,
  }))

  return (
    <div className="flex flex-col h-full rounded-2xl border border-[#355465] bg-[#12212e]/80 p-4 shadow-[0_10px_20px_rgba(5,10,16,0.45)]">
      <div className="mb-3 shrink-0 text-sm font-semibold text-[#d7f0f2]">
        Execution Timeline (Gantt)
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        <div style={{ height: Math.max(260, chartData.length * 46) }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 10, right: 48, left: 18, bottom: 12 }}
              barSize={24}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(109,153,173,0.18)" />
              <XAxis
                type="number"
                tick={{ fill: '#9bb8c3', fontSize: 12 }}
                axisLine={{ stroke: 'rgba(109,153,173,0.25)' }}
                tickLine={{ stroke: 'rgba(109,153,173,0.25)' }}
                label={{ value: 'Time', position: 'insideBottom', offset: -6, fill: '#9bb8c3' }}
              />
              <YAxis
                type="category"
                dataKey="task"
                width={170}
                tick={{ fill: '#d0e5ea', fontSize: 12 }}
                axisLine={{ stroke: 'rgba(109,153,173,0.25)' }}
                tickLine={{ stroke: 'rgba(109,153,173,0.25)' }}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(109,153,173,0.08)' }} />
              {Number.isFinite(currentTime) ? (
                <ReferenceLine
                  x={currentTime}
                  stroke="rgba(255,255,255,0.65)"
                  strokeDasharray="4 4"
                  ifOverflow="extendDomain"
                />
              ) : null}

              {/* Invisible offset bar so duration starts at the correct time. */}
              <Bar dataKey="start" stackId="timeline" fill="rgba(0,0,0,0)" />
              <Bar dataKey="duration" stackId="timeline" radius={[6, 6, 6, 6]}>
                <LabelList
                  dataKey="timeLabel"
                  position="right"
                  fill="#cfe4e9"
                  fontSize={11}
                />
                {chartData.map((item) => (
                  <Cell
                    key={item.id}
                    fill={item.isCritical ? 'rgba(209,141,79,0.9)' : 'rgba(86,199,215,0.85)'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

