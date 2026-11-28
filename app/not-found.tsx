import Link from "next/link";

// "/" is role-aware (middleware): admins land on Settings, employees on their dashboard.
export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-6">
      <div className="text-center max-w-md">
        <p className="text-sm font-semibold text-brand-700">404</p>
        <h1 className="text-2xl font-semibold text-gray-900 mt-2">Page not found</h1>
        <p className="text-sm text-gray-500 mt-2">The page you are looking for does not exist or has moved.</p>
        <Link
          href="/"
          className="inline-block mt-6 px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
