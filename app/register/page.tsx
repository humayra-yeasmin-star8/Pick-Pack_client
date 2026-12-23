import { RegisterForm } from "@/components/auth/register-form";

export default function RegisterPage() {
  return (
    <main className="min-h-[calc(100vh-10rem)] bg-[radial-gradient(circle_at_top,#f0fdf4_0%,#fffdf8_45%,#ffffff_100%)] px-4 py-10 sm:py-14">
      <RegisterForm />
    </main>
  );
}
