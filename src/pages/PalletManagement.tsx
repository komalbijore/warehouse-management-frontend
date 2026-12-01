import { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import api from "../services/api";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { Plus, X, Trash2 } from "lucide-react";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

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


const palletSchema = z.object({
  pallet_number: z
    .string()
    .trim()
    .min(1, "Pallet Number is required")
    .max(50, "Pallet Number cannot exceed 50 characters"),

  barcode: z
    .string()
    .trim()
    .min(1, "Barcode is required")
    .max(100, "Barcode cannot exceed 100 characters"),

  product_name: z
    .string()
    .trim()
    .min(1, "Product Name is required")
    .max(150, "Product Name cannot exceed 150 characters"),

  quantity: z
    .string()
    .min(1, "Quantity is required")
    .refine(
      (value) =>
        Number.isInteger(Number(value)) &&
        Number(value) >= 1 &&
        Number(value) <= 100000,
      "Quantity must be between 1 and 100000",
    ),

  destination_location: z
    .string()
    .min(1, "Storage Location is required"),
});

type PalletFormData = z.infer<typeof palletSchema>;

function PalletManagement() {
  const [pallets, setPallets] = useState<Pallet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  console.log({pallets})

  const [isLoadModalOpen, setIsLoadModalOpen] = useState(false);

  const [locations, setLocations] = useState<
    {
      id: number;
      location_code: string;
      is_occupied: boolean;
      location_type: string;
    }[]
  >([]);

  const [isUnloadModalOpen, setIsUnloadModalOpen] = useState(false);
  const [selectedPallet, setSelectedPallet] = useState<Pallet | null>(null);
  const [unloading, setUnloading] = useState(false);
  const [unloadError, setUnloadError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PalletFormData>({
    resolver: zodResolver(palletSchema),
    defaultValues: {
      pallet_number: "",
      barcode: "",
      product_name: "",
      quantity: "",
      destination_location: "",
    },
  });

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const handleLoadPallet = async (data: PalletFormData) => {
    setSubmitting(true);
    setFormError("");

    try {
      await api.post("/auth/warehouse/pallets/", {
        ...data,
        quantity: Number(data.quantity),
        destination_location: Number(data.destination_location),
      });

      const response = await api.get("/auth/warehouse/pallets/");
      setPallets(response.data);

      reset();
      setIsLoadModalOpen(false);
    } catch (error: any) {
      setFormError(
        error.response?.data?.destination_location?.[0] ||
          error.response?.data?.quantity?.[0] ||
          "Unable to load pallet. Please check the details.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // delete :unload
  const openUnloadModal = (pallet: Pallet) => {
    setSelectedPallet(pallet);
    setUnloadError("");
    setIsUnloadModalOpen(true);
  };

  const closeUnloadModal = () => {
    if (unloading) return;

    setIsUnloadModalOpen(false);
    setSelectedPallet(null);
    setUnloadError("");
  };

  const handleUnloadPallet = async () => {
    if (!selectedPallet) return;

    setUnloading(true);
    setUnloadError("");

    try {
      await api.delete(`/auth/warehouse/pallets/${selectedPallet.id}/unload/`);

      const response = await api.get("/auth/warehouse/pallets/");
      setPallets(response.data);

      setIsUnloadModalOpen(false);
      setSelectedPallet(null);

      // Refresh available warehouse locations
      const locationResponse = await api.get("/auth/warehouse/locations/");
      setLocations(locationResponse.data);
    } catch (error: any) {
      setUnloadError(
        error.response?.data?.detail ||
          "Unable to unload pallet. Please try again.",
      );
    } finally {
      setUnloading(false);
    }
  };

  useEffect(() => {
    const fetchPallets = async () => {
      try {
        const response = await api.get("/auth/warehouse/pallets/");
        setPallets(response.data);
        setError("");
      } catch {
        setError("Unable to fetch pallets.");
      } finally {
        setLoading(false);
      }
    };

    fetchPallets();
  }, []);

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await api.get("/auth/warehouse/locations/");
        setLocations(response.data);
      } catch {
        console.error("Unable to fetch warehouse locations.");
      }
    };

    fetchLocations();
  }, []);

  const availableLocations = locations.filter(
    (location) => !location.is_occupied && location.location_type === "STORAGE",
  );

  return (
    <MainLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Pallet Management
          </h1>
          <p className="mt-2 text-slate-500">Load and unload pallets.</p>
        </div>

        <button
          onClick={() => setIsLoadModalOpen(true)}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Load Pallet
        </button>
      </div>

      {loading && <p className="mt-6">Loading pallets...</p>}
      {error && <p className="mt-6 text-red-600">{error}</p>}

      {!loading && !error && (
        <>
          <div className="mt-6 rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Total Pallets</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-800">
              {pallets.length}
            </h2>
          </div>

          <div className="mt-6 overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-4">
              <h2 className="font-semibold text-slate-800">Pallet List</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-medium">Pallet Number</th>
                    <th className="px-6 py-4 font-medium">Barcode</th>
                    <th className="px-6 py-4 font-medium">Product</th>
                    <th className="px-6 py-4 font-medium">Quantity</th>
                    <th className="px-6 py-4 font-medium">Location</th>
                    <th className="px-6 py-4 font-medium">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {pallets.map((pallet) => (
                    <tr key={pallet.id} className="text-slate-700">
                      <td className="px-6 py-4 font-medium">
                        {pallet.pallet_number}
                      </td>
                      <td className="px-6 py-4">{pallet.barcode}</td>
                      <td className="px-6 py-4">{pallet.product_name}</td>
                      <td className="px-6 py-4">{pallet.quantity}</td>
                      <td className="px-6 py-4">
                        {pallet.destination_location_code}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => openUnloadModal(pallet)}
                          className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100"
                        >
                          <Trash2 size={16} />
                          Unload
                        </button>
                      </td>
                    </tr>
                  ))}

                  {pallets?.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-8 text-center text-slate-500"
                      >
                        No pallets found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <Dialog
        open={isLoadModalOpen}
        onClose={() => setIsLoadModalOpen(false)}
        className="relative z-50"
      >
        <div className="fixed inset-0 bg-black/30" aria-hidden="true" />

        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="w-full max-w-lg max-h-[100vh] overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <DialogTitle className="text-xl font-bold text-slate-800">
                Load New Pallet
              </DialogTitle>

              <button onClick={() => setIsLoadModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit(handleLoadPallet)}
              className="space-y-2"
            >
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Pallet Number *
                </label>
                <input
                  {...register("pallet_number")}
                  className={`w-full rounded-lg border px-3 py-2 outline-none ${
                    errors.pallet_number
                      ? "border-red-500 focus:border-red-500"
                      : "border-slate-300 focus:border-blue-500"
                  }`}
                  placeholder="Enter pallet number"
                  maxLength={50}
                />
                {errors.pallet_number && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.pallet_number.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Barcode *
                </label>
                <input
                  {...register("barcode")}
                  className={`w-full rounded-lg border px-3 py-2 outline-none ${
                    errors.barcode
                      ? "border-red-500 focus:border-red-500"
                      : "border-slate-300 focus:border-blue-500"
                  }`}
                  placeholder="Enter barcode"
                />
                {errors.barcode && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.barcode.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Product Name *
                </label>
                <input
                  {...register("product_name")}
                  className={`w-full rounded-lg border px-3 py-2 outline-none ${
                    errors.product_name
                      ? "border-red-500 focus:border-red-500"
                      : "border-slate-300 focus:border-blue-500"
                  }`}
                  placeholder="Enter product name"
                />
                {errors.product_name && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.product_name.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Quantity *
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  {...register("quantity")}
                  className={`w-full rounded-lg border px-3 py-2 outline-none ${
                    errors.quantity
                      ? "border-red-500 focus:border-red-500"
                      : "border-slate-300 focus:border-blue-500"
                  }`}
                  placeholder="Enter quantity"
                />
                {errors.quantity && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.quantity.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Storage Location *
                </label>
                <select
                  {...register("destination_location")}
                  className={`w-full rounded-lg border px-3 py-2 outline-none ${
                    errors.destination_location
                      ? "border-red-500 focus:border-red-500"
                      : "border-slate-300 focus:border-blue-500"
                  }`}
                >
                  <option value="">Select storage location</option>
                  {availableLocations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.location_code}
                    </option>
                  ))}
                </select>
                {errors.destination_location && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.destination_location.message}
                  </p>
                )}
              </div>

              {formError && <p className="text-sm text-red-600">{formError}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    reset();
                    setFormError("");
                    setIsLoadModalOpen(false);
                  }}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting ? "Loading..." : "Load Pallet"}
                </button>
              </div>
            </form>
          </DialogPanel>
        </div>
      </Dialog>

      {/* Unload Pallet Confirmation Dialog */}
      <Dialog
        open={isUnloadModalOpen}
        onClose={closeUnloadModal}
        className="relative z-50"
      >
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" />

        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            {/* Header */}
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-red-100 p-3">
                  <Trash2 size={22} className="text-red-600" />
                </div>

                <div>
                  <DialogTitle className="text-lg font-bold text-slate-800">
                    Unload Pallet
                  </DialogTitle>
                  <p className="text-xs text-slate-500">
                    Confirm warehouse operation
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeUnloadModal}
                disabled={unloading}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            {/* Confirmation message */}
            <p className="mb-5 text-sm leading-6 text-slate-600">
              Are you sure you want to unload this pallet from the warehouse?
              Please review the details before continuing.
            </p>

            {/* Pallet Details */}
            {selectedPallet && (
              <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-slate-500">Pallet Number</span>
                  <span className="font-semibold text-slate-800">
                    {selectedPallet.pallet_number}
                  </span>
                </div>

                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-slate-500">Barcode</span>
                  <span className="font-medium text-slate-800">
                    {selectedPallet.barcode}
                  </span>
                </div>

                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-slate-500">Product</span>
                  <span className="font-medium text-slate-800">
                    {selectedPallet.product_name}
                  </span>
                </div>

                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-slate-500">Quantity</span>
                  <span className="font-medium text-slate-800">
                    {selectedPallet.quantity}
                  </span>
                </div>

                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-slate-500">Current Location</span>
                  <span className="rounded-md bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-700">
                    {selectedPallet.destination_location_code}
                  </span>
                </div>
              </div>
            )}

            {/* Warning */}
            <div className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3">
              <p className="text-xs leading-5 text-red-600">
                This action will remove the pallet from its current warehouse
                location and make that location available again.
              </p>
            </div>

            {unloadError && (
              <p className="mt-3 text-sm text-red-600">{unloadError}</p>
            )}

            {/* Actions */}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeUnloadModal}
                disabled={unloading}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleUnloadPallet}
                disabled={unloading || !selectedPallet}
                className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={16} />
                {unloading ? "Unloading..." : "Confirm Unload"}
              </button>
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </MainLayout>
  );
}

export default PalletManagement;
