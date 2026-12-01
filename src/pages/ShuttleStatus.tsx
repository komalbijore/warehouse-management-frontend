
import { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import api from "../services/api";
import { BatteryCharging, Truck, RefreshCw } from "lucide-react";

interface Shuttle {
  id: number;
  identifier: string;
  status: string;
  battery_percentage: number;
}

function ShuttleStatus() {
  const [shuttles, setShuttles] = useState<Shuttle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchShuttles = async () => {
    try {
      setError("");
      const response = await api.get("/auth/warehouse/shuttle/");
      setShuttles(response.data);
    } catch {
      setError("Unable to fetch shuttle details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShuttles();
  }, []);

  const getStatusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
      case "moving":
        return "bg-green-100 text-green-700";
      case "idle":
        return "bg-blue-100 text-blue-700";
      case "charging":
        return "bg-yellow-100 text-yellow-700";
      case "maintenance":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <MainLayout>
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Shuttle Status
          </h1>
          <p className="mt-2 text-slate-500">
            Monitor shuttle status and battery levels.
          </p>
        </div>

        <button
          onClick={fetchShuttles}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <p className="mt-8 text-slate-500">Loading shuttle details...</p>
      )}

      {/* Error */}
      {error && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Shuttle Cards */}
      {!loading && !error && (
        <>
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {shuttles.map((shuttle) => (
              <div
                key={shuttle.id}
                className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm"
              >
                {/* Shuttle Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-blue-50 p-3">
                      <Truck size={24} className="text-blue-600" />
                    </div>

                    <div>
                      <h2 className="font-semibold text-slate-800">
                        {shuttle.identifier}
                      </h2>
                      <p className="text-xs text-slate-500">
                        Shuttle ID: {shuttle.id}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(shuttle.status)}`}
                  >
                    {shuttle.status}
                  </span>
                </div>

                {/* Battery */}
                <div className="mt-8">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                      <BatteryCharging size={18} />
                      Battery Level
                    </div>

                    <span className="text-lg font-bold text-slate-800">
                      {shuttle.battery_percentage}%
                    </span>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${
                        shuttle.battery_percentage <= 20
                          ? "bg-red-500"
                          : shuttle.battery_percentage <= 50
                            ? "bg-yellow-500"
                            : "bg-green-500"
                      }`}
                      style={{
                        width: `${Math.min(100, Math.max(0, shuttle.battery_percentage))}%`,
                      }}
                    />
                  </div>

                  <p className="mt-3 text-xs text-slate-400">
                    {shuttle.battery_percentage <= 20
                      ? "Low battery - charging recommended"
                      : shuttle.battery_percentage <= 50
                        ? "Battery level is moderate"
                        : "Battery level is good"}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {shuttles.length === 0 && (
            <div className="mt-6 rounded-xl border border-slate-100 bg-white p-10 text-center">
              <Truck size={36} className="mx-auto text-slate-300" />
              <p className="mt-3 font-medium text-slate-700">
                No shuttles found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                No shuttle records are currently available.
              </p>
            </div>
          )}
        </>
      )}
    </MainLayout>
  );
}

export default ShuttleStatus;
