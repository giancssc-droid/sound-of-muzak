import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[var(--bg-base)] px-6 text-center text-[var(--text-primary)]">
      <p className="font-mono text-xs tracking-wider text-zinc-400">404</p>
      <h1 className="mt-3 font-serif text-4xl leading-none tracking-tight text-zinc-100 sm:text-5xl">
        Página no encontrada
      </h1>
      <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-400">
        Esta pista no existe en el archivo de Sound of Muzak.
      </p>
      <Link
        href="/"
        className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 py-2.5 font-mono text-xs text-zinc-100 transition-colors hover:border-white/35 hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        ← Volver a la sesión
      </Link>
    </main>
  );
}
