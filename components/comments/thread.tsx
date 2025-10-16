"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserBadge } from "@/components/ui/user-badge";
import { ReportButton } from "@/components/ui/report-button";
import { Turnstile, useTurnstile } from "@/components/ui/turnstile";
import { 
  MessageCircle, 
  Reply, 
  Flag, 
  MoreHorizontal,
  Send,
  Loader2,
  AlertCircle,
  CheckCircle
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

type Comment = {
  id: string;
  body: string;
  createdAt: string;
  updatedAt: string;
  status: 'OK' | 'FLAGGED' | 'REMOVED';
  score: number;
  user: {
    id: string;
    displayName: string;
    avatarUrl?: string;
  };
  replies?: Comment[];
  repliesCount: number;
};

export type CommentThreadProps = {
  dealId: string;
  initialComments?: Comment[];
  locale?: string;
};

export function CommentThread({ dealId, initialComments = [], locale = "fr" }: CommentThreadProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [newComment, setNewComment] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [flaggingComment, setFlaggingComment] = useState<string | null>(null);
  const turnstile = useTurnstile();
  
  const router = useRouter();
  const supabase = createClient();

  const MIN_COMMENT_LENGTH = 3;
  const MAX_COMMENT_LENGTH = 1000;

  // Get user's display name from avatar
  const getUserInitials = (displayName: string) => {
    return displayName
      .split(' ')
      .map(name => name[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return formatDistanceToNow(date, { 
        addSuffix: true, 
        locale: locale === "fr" ? fr : undefined 
      });
    } catch {
      return "il y a un moment";
    }
  };

  // Submit new comment
  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newComment.trim().length < MIN_COMMENT_LENGTH) {
      setError(`Le commentaire doit contenir au moins ${MIN_COMMENT_LENGTH} caractères.`);
      return;
    }

    if (newComment.trim().length > MAX_COMMENT_LENGTH) {
      setError(`Le commentaire ne peut pas dépasser ${MAX_COMMENT_LENGTH} caractères.`);
      return;
    }

    setError(null);
    setSuccess(null);

    startTransition(async () => {
      try {
        const response = await fetch('/api/comments', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            ...(turnstile.token && { 'cf-turnstile-response': turnstile.token })
          },
          body: JSON.stringify({
            body: newComment.trim(),
            dealId
          })
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Erreur lors de la création du commentaire');
        }

        const result = await response.json();
        
        // Add new comment to the list
        setComments(prev => [result.comment, ...prev]);
        setNewComment("");
        setSuccess("Commentaire publié avec succès !");
        
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(null), 3000);

      } catch (err: any) {
        setError(err.message || 'Erreur lors de la publication');
      }
    });
  };

  // Submit reply
  const handleSubmitReply = async (parentId: string, e: React.FormEvent) => {
    e.preventDefault();
    
    if (replyText.trim().length < MIN_COMMENT_LENGTH) {
      setError(`La réponse doit contenir au moins ${MIN_COMMENT_LENGTH} caractères.`);
      return;
    }

    if (replyText.trim().length > MAX_COMMENT_LENGTH) {
      setError(`La réponse ne peut pas dépasser ${MAX_COMMENT_LENGTH} caractères.`);
      return;
    }

    setError(null);
    setSuccess(null);

    startTransition(async () => {
      try {
        const response = await fetch('/api/comments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            body: replyText.trim(),
            dealId,
            parentId
          })
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Erreur lors de la création de la réponse');
        }

        const result = await response.json();
        
        // Add reply to the parent comment
        setComments(prev => prev.map(comment => 
          comment.id === parentId 
            ? { 
                ...comment, 
                replies: [...(comment.replies || []), result.comment],
                repliesCount: comment.repliesCount + 1
              }
            : comment
        ));
        
        setReplyText("");
        setReplyingTo(null);
        setSuccess("Réponse publiée avec succès !");
        
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(null), 3000);

      } catch (err: any) {
        setError(err.message || 'Erreur lors de la publication de la réponse');
      }
    });
  };

  // Flag a comment
  const handleFlagComment = async (commentId: string) => {
    setFlaggingComment(commentId);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push(`/${locale}/auth/sign-in?next=${encodeURIComponent(`/${locale}/deal/${dealId}`)}`);
        return;
      }

      const response = await fetch(`/api/comments/${commentId}/flag`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: "Contenu inapproprié"
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors du signalement');
      }

      // Update comment status in UI
      setComments(prev => prev.map(comment => 
        comment.id === commentId 
          ? { ...comment, status: 'FLAGGED' as const }
          : {
              ...comment,
              replies: comment.replies?.map(reply => 
                reply.id === commentId 
                  ? { ...reply, status: 'FLAGGED' as const }
                  : reply
              )
            }
      ));

      setSuccess("Commentaire signalé avec succès !");
      setTimeout(() => setSuccess(null), 3000);

    } catch (err: any) {
      setError(err.message || 'Erreur lors du signalement');
    } finally {
      setFlaggingComment(null);
    }
  };

  // Render a single comment
  const renderComment = (comment: Comment, isReply = false) => {
    const isFlagged = comment.status === 'FLAGGED';
    const isRemoved = comment.status === 'REMOVED';

    return (
      <div key={comment.id} className={`${isReply ? 'ml-8 mt-3' : 'mb-4'}`}>
        <div className="flex gap-3">
          {/* Avatar */}
          <Avatar className="w-8 h-8 flex-shrink-0">
            <AvatarImage src={comment.user.avatarUrl} alt={comment.user.displayName} />
            <AvatarFallback className="text-xs">
              {getUserInitials(comment.user.displayName)}
            </AvatarFallback>
          </Avatar>

          {/* Comment Content */}
          <div className="flex-1 min-w-0">
            {/* Comment Header */}
            <div className="flex items-center gap-2 mb-1">
              <span className="font-medium text-sm text-token">
                {comment.user.displayName}
              </span>
              <UserBadge 
                karma={comment.user.karma || 0} 
                locale={locale}
                size="sm"
                showText={false}
              />
              <span className="text-xs text-muted">
                {formatDate(comment.createdAt)}
              </span>
              {isFlagged && (
                <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded">
                  Signalé
                </span>
              )}
            </div>

            {/* Comment Body */}
            <div className="text-sm text-token mb-2">
              {isRemoved ? (
                <div className="text-muted italic">
                  Ce commentaire a été supprimé par un modérateur.
                </div>
              ) : (
                <div className="whitespace-pre-wrap break-words">
                  {comment.body}
                </div>
              )}
            </div>

            {/* Comment Actions */}
            {!isRemoved && (
              <div className="flex items-center gap-4 text-xs">
                <button
                  onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                  className="flex items-center gap-1 text-muted hover:text-token transition-colors"
                  disabled={isPending}
                >
                  <Reply className="w-3 h-3" />
                  Répondre
                </button>
                
                <ReportButton
                  type="comment"
                  targetId={comment.id}
                  locale={locale}
                  size="sm"
                />
              </div>
            )}

            {/* Reply Form */}
            {replyingTo === comment.id && (
              <form 
                onSubmit={(e) => handleSubmitReply(comment.id, e)}
                className="mt-3 space-y-2"
              >
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Écrivez votre réponse..."
                  className="w-full p-3 text-sm bg-card border border-token rounded-lg text-token placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-gold resize-none"
                  rows={3}
                  disabled={isPending}
                  maxLength={MAX_COMMENT_LENGTH}
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted">
                    {replyText.length}/{MAX_COMMENT_LENGTH}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setReplyingTo(null);
                        setReplyText("");
                      }}
                      disabled={isPending}
                    >
                      Annuler
                    </Button>
                    <Button
                      type="submit"
                      size="sm"
                      disabled={isPending || replyText.trim().length < MIN_COMMENT_LENGTH}
                      className="bg-gradient-to-r from-brand-blue to-brand-teal hover:shadow-lift"
                    >
                      {isPending ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Send className="w-3 h-3" />
                      )}
                    </Button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Render replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-3 space-y-3">
            {comment.replies.map(reply => renderComment(reply, true))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <MessageCircle className="w-5 h-5 text-token" />
        <h3 className="text-lg font-semibold text-token">
          Commentaires ({comments.length})
        </h3>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-sm">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* New Comment Form */}
      <form onSubmit={handleSubmitComment} className="space-y-3">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Partagez votre avis sur ce deal..."
          className="w-full p-4 text-sm bg-card border border-token rounded-lg text-token placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-gold resize-none"
          rows={4}
          disabled={isPending}
          maxLength={MAX_COMMENT_LENGTH}
        />
        <div className="space-y-3">
          <div className="flex justify-center">
            <Turnstile
              onVerify={turnstile.handleVerify}
              onError={turnstile.handleError}
              onExpire={turnstile.handleExpire}
              theme="auto"
              size="compact"
              locale={locale}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted">
              {newComment.length}/{MAX_COMMENT_LENGTH}
            </span>
            <Button
              type="submit"
              disabled={isPending || newComment.trim().length < MIN_COMMENT_LENGTH || !turnstile.isVerified}
              className="bg-gradient-to-r from-brand-blue to-brand-teal hover:shadow-lift"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Publication...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Publier
                </>
              )}
            </Button>
          </div>
        </div>
      </form>

      {/* Comments List */}
      {comments.length === 0 ? (
        <div className="text-center py-8 text-muted">
          <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>Aucun commentaire pour le moment.</p>
          <p className="text-sm">Soyez le premier à partager votre avis !</p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map(comment => renderComment(comment))}
        </div>
      )}
    </div>
  );
}

export default CommentThread;
