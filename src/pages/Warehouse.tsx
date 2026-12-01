import { useEffect, useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import MainLayout from "../layouts/MainLayout";
import api from "../services/api";

interface Pallet {
  id: number;
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: number;
  destination_location: number;
  destination_location_code: string;
  created_at: string;
}

interface WarehouseLocation {
  id: number;
  location_code: string;
  location_type: "TRANSFER" | "STORAGE";
  is_occupied: boolean;
  pallet: Pallet | null;
}

function Warehouse() {
  const [locations, setLocations] = useState<WarehouseLocation[]>([]);
  const [selectedLocation, setSelectedLocation] =
    useState<WarehouseLocation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    let cancelled = false;

    const pollLocations = async () => {
      try {
        const response = await api.get("/auth/warehouse/locations/");

        if (!cancelled) {
          setLocations(response.data);
          setError("");
        }
      } catch {
        if (!cancelled) {
          setError("Unable to fetch warehouse locations.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          timeoutId = setTimeout(pollLocations, 15000);
        }
      }
    };

    timeoutId = setTimeout(pollLocations, 0);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, []);

  const totalLocations = locations.filter(
    (location) => location.location_type === "STORAGE",
  ).length;

  const occupiedCount = locations.filter(
    (location) => location.location_type === "STORAGE" && location.is_occupied,
  ).length;

  const freeCount = totalLocations - occupiedCount;

  return (
    <MainLayout>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">
          Warehouse Overview
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Monitor warehouse storage locations and occupancy.
        </p>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Storage</p>
          <h3 className="mt-2 text-3xl font-bold text-slate-800">
            {totalLocations}
          </h3>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Occupied</p>
          <h3 className="mt-2 text-3xl font-bold text-red-600">
            {occupiedCount}
          </h3>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Available</p>
          <h3 className="mt-2 text-3xl font-bold text-green-600">
            {freeCount}
          </h3>
        </div>
      </div>

      {/* Warehouse Grid */}
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-slate-800">
            Warehouse Layout (5 × 5)
          </h3>

          <div className="flex flex-wrap gap-4 text-sm">
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-green-500" />
              Free
            </span>
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-red-500" />
              Occupied
            </span>
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-blue-500" />
              Transfer
            </span>
          </div>
        </div>

        {loading ? (
          <p className="py-10 text-center text-slate-500">
            Loading warehouse...
          </p>
        ) : error ? (
          <p className="py-10 text-center text-red-600">{error}</p>
        ) : (
          <div className="grid grid-cols-5 gap-3">
            {locations.map((location) => {
              const isTransfer = location.location_type === "TRANSFER";

              const cellColor = isTransfer
                ? "border-blue-500 bg-blue-50 text-blue-700"
                : location.is_occupied
                  ? "border-red-400 bg-red-50 text-red-700"
                  : "border-green-400 bg-green-50 text-green-700";

              return (
                <button
                  key={location.id}
                  type="button"
                  onClick={() => setSelectedLocation(location)}
                  className={`flex min-h-24 flex-col items-center justify-center rounded-xl border-2 p-2 transition hover:shadow-md ${cellColor}`}
                >
                  <span className="text-lg font-bold">
                    {location.location_code}
                  </span>
                  <span className="mt-1 text-xs font-medium">
                    {isTransfer
                      ? "Transfer"
                      : location.is_occupied
                        ? "Occupied"
                        : "Free"}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Location Details Dialog */}
      <Dialog
        open={selectedLocation !== null}
        onClose={() => setSelectedLocation(null)}
        className="relative z-50"
      >
        <div className="fixed inset-0 bg-black/40" aria-hidden="true" />

        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <DialogTitle className="text-lg font-bold text-slate-800">
              Location: {selectedLocation?.location_code}
            </DialogTitle>

            {selectedLocation && (
              <div className="mt-4 space-y-3 text-sm text-slate-600">
                <p>Type: {selectedLocation.location_type}</p>

                {selectedLocation.pallet ? (
                  <>
                    <p>Pallet: {selectedLocation.pallet.pallet_number}</p>
                    <p>Barcode: {selectedLocation.pallet.barcode}</p>
                    <p>Product: {selectedLocation.pallet.product_name}</p>
                    <p>Quantity: {selectedLocation.pallet.quantity}</p>
                  </>
                ) : (
                  <p>
                    {selectedLocation.location_type === "TRANSFER"
                      ? "This is the warehouse transfer point."
                      : "This storage location is currently free."}
                  </p>
                )}
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedLocation(null)}
                className="rounded-lg bg-slate-800 px-5 py-2 text-sm font-medium text-white hover:bg-slate-700"
              >
                Close
              </button>
            </div>
          </DialogPanel>
        </div>
      </Dialog>

      <p className="mt-4 text-xs text-slate-400">
        Warehouse data refreshes automatically every 15 seconds.{" "}
      </p>
    </MainLayout>
  );
}

export default Warehouse;
