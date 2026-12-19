"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyPassword } from "@/lib/auth/password";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth/token";
import { getDemoStore } from "@/lib/data/crm-repository";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export interface LoginState {
  error: string | null;
}

export async function loginWithUsernameAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const rawIdentifier = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!rawIdentifier || !password) {
    return { error: "Username dan password wajib diisi." };
  }

  const normalized = rawIdentifier.toLowerCase();

  if (!isSupabaseServerConfigured()) {
    const store = getDemoStore();
    const member = store.team.find(
      (m) =>
        m.isActive &&
        (m.username.toLowerCase() === normalized ||
          m.fullName.toLowerCase() === normalized ||
          m.email.toLowerCase() === normalized)
    );

    if (!member || !member.passwordHash) {
      return { error: "Username tidak ditemukan atau akun nonaktif." };
    }

    const isValid = verifyPassword(password, member.passwordHash);
    if (!isValid) {
      return { error: "Password salah. Gunakan password akun Anda." };
    }

    const token = await signSessionToken({
      userId: member.id,
      username: member.username,
      role: member.role,
    });

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    redirect("/dashboard");
  }

  const supabase = await createServerSupabaseClient();
  let targetEmail = rawIdentifier;

  if (!rawIdentifier.includes("@")) {
    const { data: resolvedEmail } = await supabase.rpc(
      "get_email_by_username",
      { p_username: normalized }
    );
    if (!resolvedEmail) {
      return { error: "Username tidak ditemukan atau akun nonaktif." };
    }
    targetEmail = String(resolvedEmail);
  }

  const { error: authError } = await supabase.auth.signInWithPassword({
    email: targetEmail,
    password,
  });

  if (authError) {
    return { error: "Username atau password tidak sesuai." };
  }

  redirect("/dashboard");
}

export async function logoutAction() {
  if (isSupabaseServerConfigured()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }

  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  redirect("/login");
}
