import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import Navbar from "./navbar";

type Props = { locale?: string };

export async function NavbarWrapper({ locale }: Props) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let userProfile = null;
  if (user) {
    const profile = await prisma.userProfile.findUnique({
      where: { userId: user.id },
    });

    if (profile) {
      userProfile = {
        id: user.id,
        email: user.email!,
        displayName: profile.displayName,
        avatarUrl: profile.avatarUrl,
      };
    }
  }

  return <Navbar locale={locale} user={userProfile} />;
}

