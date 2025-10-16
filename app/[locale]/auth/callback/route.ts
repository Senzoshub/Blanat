import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/fr/account'

  if (code) {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error && data.user) {
      // Create UserProfile if it doesn't exist
      try {
        await prisma.userProfile.upsert({
          where: { userId: data.user.id },
          update: {},
          create: {
            id: crypto.randomUUID(),
            userId: data.user.id,
            displayName: data.user.user_metadata?.full_name || data.user.email?.split('@')[0],
            avatarUrl: data.user.user_metadata?.avatar_url,
          },
        })
      } catch (err) {
        console.error('Failed to create user profile:', err)
      }

      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // Return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/fr/auth/auth-code-error`)
}

