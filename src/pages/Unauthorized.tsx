
import { ShieldX } from "lucide-react";
import { useNavigate } from "react-router-dom";

function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md text-center">
        <div className="mb-5 flex justify-center">
          <ShieldX size={64} className="text-red-500" />
        </div>

        <h1 className="text-5xl font-bold text-slate-800">403</h1>

        <h2 className="mt-3 text-xl font-semibold text-slate-700">
          Access Denied
        </h2>

        <p className="mt-3 text-sm text-slate-500">
          You don't have permission to access this page.
          Please contact your administrator if you need access.
        </p>

        <button
          onClick={() => navigate("/warehouse")}
          className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          Back to Warehouse
        </button>
      </div>
    </div>
  );
}

export default Unauthorized;
