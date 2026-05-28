import { RegistrationForm } from "@/components/auth/RegistrationForm";

export default function RegisterPage() {
  return (
    <main className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="py-12 px-4 sm:px-6 lg:px-8 w-full max-w-md">
        <RegistrationForm />
        <div className="mt-4 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <a href="/auth/login" className="font-medium text-indigo-600 hover:text-indigo-500">
            Sign in
          </a>
        </div>
      </div>
    </main>
  );
}
