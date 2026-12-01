
interface StatCardProps {
  title: string
  value: number | string
  color?: string
}

function StatCard({
  title,
  value,
  color = 'text-slate-800',
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{title}</p>

      <h3 className={`mt-3 text-3xl font-bold ${color}`}>
        {value}
      </h3>
    </div>
  )
}

export default StatCard
