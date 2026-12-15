import Image from "next/image";
import { redirect } from "next/navigation";
import { getStaff } from "@/lib/auth/dal";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  if (await getStaff()) redirect("/admin");
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-lg ring-1 ring-slate-200">
        <Image src="/logo.png" alt="CFC Logistics Limited" width={170} height={75} className="mx-auto mb-6 h-14 w-auto" priority />
        <h1 className="mb-6 text-center text-xl font-bold text-brand-900">Staff sign in</h1>
        <LoginForm />
      </div>
    </div>
  );
}
