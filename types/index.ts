import { Deal, User, Vote, Comment, Category } from '@prisma/client'

export type DealWithRelations = Deal & {
  user: Pick<User, 'id' | 'username' | 'avatarUrl'>
  category: Category
  votes: Vote[]
  _count: {
    comments: number
  }
}

export type CommentWithRelations = Comment & {
  user: Pick<User, 'id' | 'username' | 'avatarUrl'>
  replies: CommentWithRelations[]
}

export interface HotScoreParams {
  upvotes: number
  downvotes: number
  createdAt: Date
}

export interface SearchFilters {
  category?: string
  minTemperature?: number
  maxPrice?: number
  merchantOnly?: string
}

