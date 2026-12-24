import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center p-6 text-center">
      <h1 className="text-[26px] font-bold text-teal">Page not found</h1>
      <Link href="/home" className="mt-4 font-semibold text-teal underline">Back to home</Link>
    </main>
  );
}
