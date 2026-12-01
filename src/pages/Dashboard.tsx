
import MainLayout from '../layouts/MainLayout'
import StatCard from '../components/common/StatCard'

function Dashboard() {
  return (
    <MainLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Dashboard
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Monitor your warehouse operations and occupancy.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Locations"
          value={24}
        />

        <StatCard
          title="Occupied Locations"
          value={1}
          color="text-red-600"
        />

        <StatCard
          title="Free Locations"
          value={23}
          color="text-green-600"
        />
      </div>
    </MainLayout>
  )
}

export default Dashboard
