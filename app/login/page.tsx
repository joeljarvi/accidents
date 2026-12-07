import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, sessionToken } from "@/lib/auth";

async function login(formData: FormData) {
  "use server";
  const token = await sessionToken();
  if (!token || formData.get("password") !== process.env.GALLERY_PASSWORD) {
    redirect("/login?wrong=1");
  }
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  redirect("/");
}

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ wrong?: string }>;
}) {
  const { wrong } = await searchParams;
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <form action={login} className="flex w-full max-w-64 flex-col gap-2">
        <h1>Accidents</h1>
        <input
          type="password"
          name="password"
          autoFocus
          autoComplete="current-password"
          placeholder="Password"
          className="border-b border-foreground bg-transparent py-1 outline-none"
        />
        {wrong && <p className="text-red-600">Wrong password</p>}
        <button className="self-start underline underline-offset-2">Enter</button>
      </form>
    </main>
  );
}
