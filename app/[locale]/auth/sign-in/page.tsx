import { safeNext } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import SignInForm from "@/components/auth/sign-in-form";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<{ next?: string }>;
};

export default async function SignInPage({ params, searchParams }: Props) {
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
  
  // Render readable form: dark background + contrasted card
  return (
    <main className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-10 bg-[#0F1115]">
      <SignInForm next={next} locale={locale} />
    </main>
  );
}

