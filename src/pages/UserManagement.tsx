import { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import api from "../services/api";
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Listbox,
  ListboxButton,
  ListboxOptions,
  ListboxOption,
} from "@headlessui/react";
import {
  Plus,
  X,
  RefreshCw,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../context/AuthContext";

type Role = "Admin" | "Auditor" | "Technician";
type AssignableRole = "Auditor" | "Technician";

interface User {
  id: number;
  username: string;
  email: string;
  role: Role;
  is_active: boolean;
}

const userSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username must contain at least 3 characters.")
    .max(150, "Username cannot exceed 150 characters."),

  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(254, "Email cannot exceed 254 characters."),

  password: z
    .string()
    .min(12, "Password must contain at least 12 characters.")
    .max(128, "Password cannot exceed 128 characters."),

  role: z.enum(["Auditor", "Technician"]),
});

type UserFormData = z.infer<typeof userSchema>;

function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const [saving, setSaving] = useState(false);
  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] =
    useState<AssignableRole>("Technician");

  const [showPassword, setShowPassword] = useState(false);

  const { user: currentUser } = useAuth();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      role: "Technician",
    },
  });

  const fetchUsers = async () => {
    try {
      setError("");

      const response = await api.get("/auth/users/");

      setUsers(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || [],
      );
    } catch {
      setError("Unable to fetch users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setShowPassword(false);
    reset();
  };

  const handleAddUser = async (formData: UserFormData) => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await api.post("/auth/users/", {
        ...formData,
        is_active: true,
      });

      setSuccess("User created successfully.");
      setIsModalOpen(false);
      setShowPassword(false);
      reset();

      await fetchUsers();
    } catch (err: any) {
      const responseData = err.response?.data;

      const message = responseData
        ? Object.entries(responseData)
            .map(([field, value]) => {
              const detail = Array.isArray(value)
                ? value.join(", ")
                : String(value);

              return `${field}: ${detail}`;
            })
            .join(" ")
        : "Unable to create user.";

      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const handleEditUser = (user: User) => {
    if (user.role === "Admin") return;

    setSelectedUser(user);
    setSelectedRole(user.role);
    setError("");
    setSuccess("");
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    if (updatingUserId !== null) return;

    setIsEditModalOpen(false);
    setSelectedUser(null);
  };

  const handleUpdateRole = async () => {
    if (!selectedUser || selectedUser.role === "Admin") return;

    try {
      setUpdatingUserId(selectedUser.id);
      setError("");
      setSuccess("");

      await api.patch(`/auth/users/${selectedUser.id}/`, {
        role: selectedRole,
      });

      setSuccess("User role updated successfully.");
      setIsEditModalOpen(false);
      setSelectedUser(null);

      await fetchUsers();
    } catch {
      setError("Unable to update user role.");
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleStatusChange = async (user: User) => {
    try {
      setUpdatingUserId(user.id);
      setError("");
      setSuccess("");

      await api.patch(`/auth/users/${user.id}/`, {
        is_active: !user.is_active,
      });

      setSuccess("User status updated successfully.");

      await fetchUsers();
    } catch {
      setError("Unable to update user status.");
    } finally {
      setUpdatingUserId(null);
    }
  };

  const visibleUsers = users.filter((user) => user.id !== currentUser?.id);

  const addUserRole = watch("role");

  return (
    <MainLayout>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">User Management</h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage warehouse users, roles, and account status.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add User
        </button>
      </div>

      {error && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <h2 className="font-semibold text-slate-800">
            Registered Users ({visibleUsers.length})
          </h2>

          <button
            onClick={fetchUsers}
            disabled={loading}
            className="flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="p-8 text-center text-sm text-slate-500">
            Loading users...
          </p>
        ) : visibleUsers.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            No users found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-4 font-semibold">Username</th>
                  <th className="px-5 py-4 font-semibold">Email</th>
                  <th className="px-5 py-4 font-semibold">Role</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {visibleUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-medium text-slate-800">
                      {user.username}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {user.email || "-"}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        {user.role}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          user.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {user.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {user.role !== "Admin" && (
                          <button
                            onClick={() => handleEditUser(user)}
                            disabled={updatingUserId === user.id}
                            className="text-sm font-medium text-blue-600 hover:text-blue-700 disabled:opacity-50"
                          >
                            Edit
                          </button>
                        )}

                        <button
                          onClick={() => handleStatusChange(user)}
                          disabled={updatingUserId === user.id}
                          className={`text-sm font-medium disabled:opacity-50 ${
                            user.is_active
                              ? "text-red-600 hover:text-red-700"
                              : "text-green-600 hover:text-green-700"
                          }`}
                        >
                          {updatingUserId === user.id
                            ? "Updating..."
                            : user.is_active
                              ? "Deactivate"
                              : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      <Dialog open={isModalOpen} onClose={closeModal} className="relative z-50">
        <div className="fixed inset-0 bg-black/40" aria-hidden="true" />

        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <DialogTitle className="text-lg font-semibold text-slate-800">
                Add New User
              </DialogTitle>

              <button
                onClick={closeModal}
                disabled={saving}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit(handleAddUser)}
              noValidate
              className="space-y-4"
            >
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Username <span className="text-red-500">*</span>
                </label>

                <input
                  {...register("username")}
                  placeholder="Enter username"
                  maxLength={150}
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none ${
                    errors.username
                      ? "border-red-500 focus:border-red-500"
                      : "border-slate-300 focus:border-blue-500"
                  }`}
                />

                {errors.username && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.username.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Email <span className="text-red-500">*</span>
                </label>

                <input
                  {...register("email")}
                  type="email"
                  placeholder="Enter email"
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none ${
                    errors.email
                      ? "border-red-500 focus:border-red-500"
                      : "border-slate-300 focus:border-blue-500"
                  }`}
                  maxLength={254}
                />

                {errors.email && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Password <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <input
                    {...register("password")}
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter password"
                    className={`w-full rounded-lg border px-3 py-2.5 pr-10 text-sm outline-none ${
                      errors.password
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-300 focus:border-blue-500"
                    }`}
                    maxLength={128}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {errors.password && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Role <span className="text-red-500">*</span>
                </label>

                <Listbox
                  value={addUserRole}
                  onChange={(value: AssignableRole) =>
                    setValue("role", value, {
                      shouldValidate: true,
                      shouldDirty: true,
                    })
                  }
                >
                  <div className="relative">
                    <ListboxButton
                      className={`flex w-full items-center justify-between rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-700 outline-none ${
                        errors.role
                          ? "border-red-500 focus:border-red-500"
                          : "border-slate-300 focus:border-blue-500"
                      }`}
                    >
                      {addUserRole}
                      <ChevronDown size={18} className="text-slate-400" />
                    </ListboxButton>

                    <ListboxOptions
                      anchor="bottom"
                      className="z-50 mt-1 w-[var(--button-width)] rounded-lg border border-slate-200 bg-white p-1 shadow-lg focus:outline-none"
                    >
                      {(["Auditor", "Technician"] as AssignableRole[]).map(
                        (role) => (
                          <ListboxOption
                            key={role}
                            value={role}
                            className="flex cursor-pointer items-center justify-between rounded-md px-3 py-3 text-sm text-slate-700 data-[focus]:bg-blue-50 data-[focus]:text-blue-700"
                          >
                            {({ selected }) => (
                              <>
                                {role}
                                {selected && (
                                  <Check size={16} className="text-blue-600" />
                                )}
                              </>
                            )}
                          </ListboxOption>
                        ),
                      )}
                    </ListboxOptions>
                  </div>
                </Listbox>

                {errors.role && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.role.message}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? "Creating..." : "Create User"}
                </button>
              </div>
            </form>
          </DialogPanel>
        </div>
      </Dialog>

      {/* Edit User Role Modal */}
      <Dialog
        open={isEditModalOpen}
        onClose={closeEditModal}
        className="relative z-50"
      >
        <div className="fixed inset-0 bg-black/40" aria-hidden="true" />

        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <DialogTitle className="text-lg font-semibold text-slate-800">
                Edit User Role
              </DialogTitle>

              <button
                onClick={closeEditModal}
                disabled={updatingUserId !== null}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Username
                </label>

                <input
                  value={selectedUser?.username || ""}
                  readOnly
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Role
                </label>

                <Listbox
                  value={selectedRole}
                  onChange={setSelectedRole}
                  disabled={updatingUserId !== null}
                >
                  <div className="relative">
                    <ListboxButton className="flex w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 disabled:opacity-50">
                      {selectedRole}
                      <ChevronDown size={18} className="text-slate-400" />
                    </ListboxButton>

                    <ListboxOptions
                      anchor="bottom"
                      className="z-50 mt-1 w-[var(--button-width)] rounded-lg border border-slate-200 bg-white p-1 shadow-lg focus:outline-none"
                    >
                      {(["Auditor", "Technician"] as AssignableRole[]).map(
                        (role) => (
                          <ListboxOption
                            key={role}
                            value={role}
                            className="flex cursor-pointer items-center justify-between rounded-md px-3 py-3 text-sm text-slate-700 data-[focus]:bg-blue-50 data-[focus]:text-blue-700"
                          >
                            {({ selected }) => (
                              <>
                                {role}
                                {selected && (
                                  <Check size={16} className="text-blue-600" />
                                )}
                              </>
                            )}
                          </ListboxOption>
                        ),
                      )}
                    </ListboxOptions>
                  </div>
                </Listbox>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={updatingUserId !== null}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleUpdateRole}
                  disabled={
                    updatingUserId !== null ||
                    selectedRole === selectedUser?.role
                  }
                  className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {updatingUserId !== null ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </MainLayout>
  );
}

export default UserManagement;
