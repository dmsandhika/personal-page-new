import { Lock } from "lucide-react";
import { login } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next = "/admin", error } = await searchParams;

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-muted/40 px-4">
      <div className="pixel-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden />
      <form
        action={login}
        className="pixel-box relative w-full max-w-sm space-y-5 overflow-hidden p-7"
      >
        <div className="google-strip absolute inset-x-0 top-0 h-1.5" aria-hidden />
        <div className="space-y-2">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/12 text-primary">
            <Lock className="size-5" />
          </span>
          <h1 className="font-display text-2xl">Admin Login</h1>
          <p className="text-sm text-muted-foreground">Masuk untuk mengelola isi halaman.</p>
        </div>

        <input type="hidden" name="next" value={next} />

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoFocus
            required
            aria-invalid={error ? true : undefined}
            className="h-10"
          />
          {error && (
            <p role="alert" className="text-sm text-destructive">
              Password salah, coba lagi.
            </p>
          )}
        </div>

        <Button type="submit" size="lg" className="h-10 w-full">
          Masuk
        </Button>
      </form>
    </div>
  );
}
