export default function LoginPage() {
  return (
    <main className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="py-12 px-4 sm:px-6 lg:px-8 w-full max-w-md bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-center text-gray-900">Sign In</h2>
        <p className="mt-4 text-center text-sm text-gray-600">
          Login functionality coming soon.
        </p>
        <div className="mt-6 text-center">
          <a href="/auth/register" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
            Don't have an account? Register
          </a>
        </div>
      </div>
    </main>
  );
}
