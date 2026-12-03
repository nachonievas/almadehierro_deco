import { LoginForm } from "@/components/admin/LoginForm";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm border border-arena bg-crema p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-oxido">Alma de Hierro Deco</p>
        <h1 className="display mt-1 text-4xl font-extrabold">Panel de la tienda</h1>
        <LoginForm />
      </div>
    </main>
  );
}
