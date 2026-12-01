
import { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import StatCard from "../components/common/StatCard";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface DashboardData {
  total_locations: number;
  occupied_count: number;
  free_count: number;
  history: {
    date: string;
    occupied_count: number;
    free_count: number;
  }[];
}

interface AdminStats {
  totalPallets: number;
  totalUsers: number;
  totalShuttles: number;
}

function getRecordCount(data: unknown): number {
  if (Array.isArray(data)) {
    return data.length;
  }

  if (data && typeof data === "object") {
    const response = data as {
      count?: number;
      results?: unknown[];
    };

    if (typeof response.count === "number") {
      return response.count;
    }

    if (Array.isArray(response.results)) {
      return response.results.length;
    }
  }

  return 0;
}

function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === "Admin";

  const [data, setData] = useState<DashboardData | null>(null);
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adminStatsError, setAdminStatsError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/auth/warehouse/dashboard/");
        setData(response.data);

        if (isAdmin) {
          try {
            const [pallets, users, shuttles] = await Promise.all([
              api.get("/auth/warehouse/pallets/"),
              api.get("/auth/users/"),
              api.get("/auth/warehouse/shuttle/"),
            ]);

            setAdminStats({
              totalPallets: getRecordCount(pallets.data),
              totalUsers: getRecordCount(users.data),
              totalShuttles: getRecordCount(shuttles.data),
            });
          } catch {
            setAdminStatsError(
              "Unable to fetch some admin statistics."
            );
          }
        }
      } catch {
        setError("Unable to fetch dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [isAdmin]);

  const utilization =
    data && data.total_locations > 0
      ? Math.round(
          (data.occupied_count / data.total_locations) * 100
        )
      : 0;

  return (
    <MainLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          {isAdmin ? "Admin Dashboard" : "Auditor Dashboard"}
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          {isAdmin
            ? "Overview of warehouse operations and management."
            : "Monitor warehouse occupancy and utilization."}
        </p>
      </div>

      {loading && (
        <p className="text-slate-500">Loading dashboard...</p>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {!loading && !error && data && (
        <>
          {/* Common warehouse statistics */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="Total Locations"
              value={data.total_locations}
            />

            <StatCard
              title="Occupied Locations"
              value={data.occupied_count}
              color="text-red-600"
            />

            <StatCard
              title="Free Locations"
              value={data.free_count}
              color="text-green-600"
            />
          </div>

          {/* Admin-only statistics */}
          {isAdmin && (
            <div className="mt-8">
              <h2 className="mb-5 text-lg font-semibold text-slate-800">
                Management Overview
              </h2>

              {adminStatsError && (
                <p className="mb-4 text-sm text-red-600">
                  {adminStatsError}
                </p>
              )}

              {adminStats && (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  <StatCard
                    title="Total Pallets"
                    value={adminStats.totalPallets}
                  />

                  <StatCard
                    title="Registered Users"
                    value={adminStats.totalUsers}
                  />

                  <StatCard
                    title="Total Shuttles"
                    value={adminStats.totalShuttles}
                  />
                </div>
              )}
            </div>
          )}

          {/* Auditor utilization overview */}
          {!isAdmin && (
            <div className="mt-8 rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-800">
                Location Utilization
              </h2>

              <div className="mt-5 flex items-center justify-between">
                <span className="text-sm text-slate-500">
                  Warehouse occupancy
                </span>

                <span className="text-2xl font-bold text-blue-600">
                  {utilization}%
                </span>
              </div>

              <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all"
                  style={{ width: `${utilization}%` }}
                />
              </div>

              <p className="mt-3 text-sm text-slate-500">
                {data.occupied_count} of {data.total_locations} locations
                are occupied.
              </p>
            </div>
          )}

          {/* Occupancy chart for both roles */}
          <div className="mt-8 rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800">
              Warehouse Occupancy Trend
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Occupied and free storage locations over the last 7 days.
            </p>

            <div className="mt-6 h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={data.history}
                  margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12 }}
                  />

                  <Tooltip />
                  <Legend />

                  <Line
                    type="monotone"
                    dataKey="occupied_count"
                    name="Occupied"
                    stroke="#ef4444"
                    strokeWidth={2}
                    activeDot={{ r: 6 }}
                  />

                  <Line
                    type="monotone"
                    dataKey="free_count"
                    name="Free"
                    stroke="#16a34a"
                    strokeWidth={2}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </MainLayout>
  );
}

export default Dashboard;
