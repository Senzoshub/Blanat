'use client'

import { useState } from 'react'
import Link from 'next/link'
import { signOut } from '@/app/actions/auth'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { User, Settings, Bell, LogOut, PlusCircle } from 'lucide-react'
import { toast } from 'sonner'

interface UserMenuProps {
  user: {
    email: string
    username: string | null
    avatarUrl: string | null
  }
  locale: 'fr' | 'ar'
}

export function UserMenu({ user, locale }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleSignOut = async () => {
    try {
      await signOut()
      toast.success(
        locale === 'fr'
          ? 'Déconnexion réussie'
          : 'تم تسجيل الخروج بنجاح'
      )
    } catch (error) {
      toast.error(
        locale === 'fr'
          ? 'Erreur lors de la déconnexion'
          : 'خطأ في تسجيل الخروج'
      )
    }
  }

  const initials = user.username 
    ? user.username.substring(0, 2).toUpperCase()
    : user.email.substring(0, 2).toUpperCase()

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
          <Avatar className="h-10 w-10">
            <AvatarImage src={user.avatarUrl || undefined} alt={user.username || user.email} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">
              {user.username || locale === 'fr' ? 'Utilisateur' : 'مستخدم'}
            </p>
            <p className="text-xs leading-none text-muted-foreground truncate">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem asChild>
          <Link href={`/${locale}/account`} className="cursor-pointer">
            <User className="h-4 w-4 me-2" />
            {locale === 'fr' ? 'Mon profil' : 'ملفي الشخصي'}
          </Link>
        </DropdownMenuItem>
        
        <DropdownMenuItem asChild>
          <Link href={`/${locale}/submit`} className="cursor-pointer">
            <PlusCircle className="h-4 w-4 me-2" />
            {locale === 'fr' ? 'Publier un deal' : 'نشر عرض'}
          </Link>
        </DropdownMenuItem>
        
        <DropdownMenuItem asChild>
          <Link href={`/${locale}/account#alerts`} className="cursor-pointer">
            <Bell className="h-4 w-4 me-2" />
            {locale === 'fr' ? 'Alertes' : 'التنبيهات'}
          </Link>
        </DropdownMenuItem>
        
        <DropdownMenuItem asChild>
          <Link href={`/${locale}/account#settings`} className="cursor-pointer">
            <Settings className="h-4 w-4 me-2" />
            {locale === 'fr' ? 'Paramètres' : 'الإعدادات'}
          </Link>
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem 
          onClick={handleSignOut}
          className="cursor-pointer text-destructive focus:text-destructive"
        >
          <LogOut className="h-4 w-4 me-2" />
          {locale === 'fr' ? 'Se déconnecter' : 'تسجيل الخروج'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

