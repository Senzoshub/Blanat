'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'

export interface AlertResult {
  success: boolean
  error?: string
  alertId?: string
}

/**
 * Create a new alert
 */
export async function createAlert(formData: FormData): Promise<AlertResult> {
  try {
    // Authenticate
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'You must be signed in to create alerts' }
    }

    // Get user from database
    const dbUser = await prisma.user.findUnique({
      where: { email: user.email! },
      select: { id: true },
    })

    if (!dbUser) {
      return { success: false, error: 'User not found' }
    }

    // Parse form data
    const name = (formData.get('name') as string)?.trim()
    const queryInput = (formData.get('keyword') ?? formData.get('query')) as string | null
    const query = queryInput?.trim() || ''

    if (!name) {
      return { success: false, error: 'Alert name is required' }
    }

    if (!query) {
      return { success: false, error: 'Alert query is required' }
    }

    // Create alert
    const alert = await prisma.alert.create({
      data: {
        name,
        query,
        userId: dbUser.id,
      },
    })

    revalidatePath('/account')
    
    return { success: true, alertId: alert.id }
  } catch (error) {
    console.error('Create alert error:', error)
    return { success: false, error: 'Failed to create alert' }
  }
}

/**
 * Delete an alert
 */
export async function deleteAlert(alertId: string): Promise<AlertResult> {
  try {
    // Authenticate
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Unauthorized' }
    }

    // Get user from database
    const dbUser = await prisma.user.findUnique({
      where: { email: user.email! },
      select: { id: true },
    })

    if (!dbUser) {
      return { success: false, error: 'User not found' }
    }

    // Verify ownership
    const alert = await prisma.alert.findUnique({
      where: { id: alertId },
      select: { userId: true },
    })

    if (!alert) {
      return { success: false, error: 'Alert not found' }
    }

    if (alert.userId !== dbUser.id) {
      return { success: false, error: 'Unauthorized' }
    }

    // Delete alert
    await prisma.alert.delete({
      where: { id: alertId },
    })

    revalidatePath('/account')

    return { success: true }
  } catch (error) {
    console.error('Delete alert error:', error)
    return { success: false, error: 'Failed to delete alert' }
  }
}

/**
 * Toggle alert active status
 */
export async function toggleAlert(alertId: string): Promise<AlertResult> {
  try {
    // Authenticate
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { success: false, error: 'Unauthorized' }
    }

    // Get user from database
    const dbUser = await prisma.user.findUnique({
      where: { email: user.email! },
      select: { id: true },
    })

    if (!dbUser) {
      return { success: false, error: 'User not found' }
    }

    // Verify ownership and toggle
    const alert = await prisma.alert.findUnique({
      where: { id: alertId },
      select: { userId: true, isActive: true },
    })

    if (!alert) {
      return { success: false, error: 'Alert not found' }
    }

    if (alert.userId !== dbUser.id) {
      return { success: false, error: 'Unauthorized' }
    }

    // Toggle status
    await prisma.alert.update({
      where: { id: alertId },
      data: { isActive: !alert.isActive },
    })

    revalidatePath('/account')

    return { success: true }
  } catch (error) {
    console.error('Toggle alert error:', error)
    return { success: false, error: 'Failed to toggle alert' }
  }
}
