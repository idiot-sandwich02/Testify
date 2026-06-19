import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-4 text-center">
      <h1 className="text-5xl font-bold tracking-tight text-white">Testify</h1>
      <p className="app-muted mt-5 max-w-2xl text-lg">
        A simple interactive platform for generating, editing, saving, and exporting manual test cases from acceptance criteria.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/login" className="app-button">
          Login
        </Link>
        <Link href="/register" className="app-button-secondary">
          Register
        </Link>
      </div>
    </main>
  );
}
