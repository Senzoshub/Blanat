import { safeNext } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import SignUpForm from "@/components/auth/sign-up-form";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<{ next?: string }>;
};

export default async function SignUpPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const sp = await searchParams;
  
  // Check if user is already authenticated
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  
  const next = safeNext(sp?.next, locale);
  
  // If user is already authenticated, redirect to next or fallback
  if (user) {
    redirect(next);
  }
  
  return (
    <main className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-10 bg-bg">
      <SignUpForm locale={locale} next={next} />
    </main>
  );
}