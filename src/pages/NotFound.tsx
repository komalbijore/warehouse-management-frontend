
import { FileQuestion } from "lucide-react";
import { useNavigate } from "react-router-dom";

function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md text-center">
        <div className="mb-5 flex justify-center">
          <FileQuestion size={64} className="text-slate-400" />
        </div>

        <h1 className="text-5xl font-bold text-slate-800">404</h1>

        <h2 className="mt-3 text-xl font-semibold text-slate-700">
          Page Not Found
        </h2>

        <p className="mt-3 text-sm text-slate-500">
          The page you're looking for doesn't exist or may have been moved.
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

export default NotFound;
