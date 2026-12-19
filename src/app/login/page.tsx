"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Lock, Rocket, User } from "lucide-react";
import {
  loginWithUsernameAction,
  type LoginState,
} from "@/app/actions/auth";

const INITIAL_STATE: LoginState = { error: null };

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(
    loginWithUsernameAction,
    INITIAL_STATE
  );
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#072d6b] via-[#0b4fb8] to-[#1d6ee8] p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-white/20 p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-11 w-11 rounded-xl bg-[#0b4fb8] text-white flex items-center justify-center shadow-md">
            <Rocket className="h-6 w-6 text-amber-300" />
          </div>
          <div>
            <div className="text-xl font-extrabold tracking-tight text-[#072d6b] leading-none">
              ajemedia
            </div>
            <div className="text-[11px] font-semibold tracking-[0.25em] text-[#0b4fb8] uppercase mt-1">
              INTERNAL CRM
            </div>
          </div>
        </div>

        <h1 className="text-lg font-bold text-slate-900 mb-1">
          Login Anggota Tim
        </h1>
        <p className="text-sm text-slate-500 mb-5">
          Masuk menggunakan username nama Anda dan password tim.
        </p>

        <div className="mb-5 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-slate-700 space-y-1.5">
          <div className="font-bold text-[#072d6b]">
            Akun Default Tim Inti:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["ryan", "romi", "fajar"].map((uname) => (
              <button
                key={uname}
                type="button"
                onClick={() => setUsername(uname)}
                className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 font-semibold text-[#0b4fb8] hover:bg-blue-100 transition cursor-pointer"
              >
                {uname}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-500">
            Username = nama (<code>ryan</code>, <code>romi</code>,{" "}
            <code>fajar</code>) · Password awal: <code>admin123</code>
          </p>
        </div>

        {state.error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{state.error}</span>
          </div>
        )}

        <form action={formAction} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
              Username (Nama)
            </label>
            <div className="relative">
              <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                name="username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ryan / romi / fajar"
                className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm outline-none focus:border-[#0b4fb8] focus:ring-2 focus:ring-[#0b4fb8]/15"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm outline-none focus:border-[#0b4fb8] focus:ring-2 focus:ring-[#0b4fb8]/15"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-xl bg-[#0b4fb8] hover:bg-[#072d6b] text-white font-semibold py-2.5 text-sm transition cursor-pointer disabled:opacity-60"
          >
            {pending ? "Memverifikasi..." : "Masuk ke CRM"}
          </button>
        </form>
      </div>
    </div>
  );
}
