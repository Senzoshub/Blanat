"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import {
  EyeOff,
  RotateCcw,
  Loader2,
  AlertCircle,
  Eye,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";

type Comment = {
  id: string;
  body: string;
  status: string;
  score: number;
  createdAt: Date;
  user: {
    email: string;
    profile: {
      displayName: string | null;
    } | null;
  };
  deal: {
    id: string;
    title: string;
  };
};

type Props = {
  locale: string;
  comments: Comment[];
  statusCounts: {
    OK: number;
    FLAGGED: number;
    REMOVED: number;
    ALL: number;
  };
  currentStatus: string;
  currentPage: number;
  totalPages: number;
  totalComments: number;
};

export default function CommentsAdminClient({
  locale,
  comments,
  statusCounts,
  currentStatus,
  currentPage,
  totalPages,
  totalComments,
}: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStatusChange = (status: string) => {
    router.push(`/${locale}/admin/comments?status=${status}`);
  };

  const handleSelectAll = () => {
    if (selected.length === comments.length) {
      setSelected([]);
    } else {
      setSelected(comments.map((c) => c.id));
    }
  };

  const handleSelect = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleBulkAction = async (action: "REMOVED" | "OK") => {
    if (selected.length === 0) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/admin/comments/bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commentIds: selected, status: action }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Action failed");
      }

      setSelected([]);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const statusColors: Record<string, string> = {
    OK: "bg-green-500/20 text-green-400 border-green-500/30",
    FLAGGED: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    REMOVED: "bg-red-500/20 text-red-400 border-red-500/30",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold mb-2">Gestion des Commentaires</h2>
        <p className="text-white/60">
          Modérer les commentaires signalés par les utilisateurs
        </p>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {(["ALL", "FLAGGED", "REMOVED", "OK"] as const).map((status) => (
          <button
            key={status}
            onClick={() => handleStatusChange(status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              currentStatus === status
                ? "bg-brand-gold text-white"
                : "bg-white/5 text-white/70 hover:bg-white/10"
            }`}
          >
            {status === "ALL"
              ? "Tous"
              : status === "FLAGGED"
              ? "Signalés"
              : status === "REMOVED"
              ? "Masqués"
              : "OK"}{" "}
            <span className="ml-1 opacity-60">({statusCounts[status]})</span>
          </button>
        ))}
      </div>

      {/* Bulk Actions */}
      {selected.length > 0 && (
        <div className="card p-4 flex items-center justify-between">
          <div className="text-sm">
            <span className="font-semibold">{selected.length}</span>{" "}
            commentaire(s) sélectionné(s)
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => handleBulkAction("REMOVED")}
              disabled={loading}
              variant="outline"
              className="border-red-500/40 text-red-400 hover:bg-red-500/10"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <EyeOff className="w-4 h-4 mr-2" />
              )}
              Masquer
            </Button>
            <Button
              onClick={() => handleBulkAction("OK")}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RotateCcw className="w-4 h-4 mr-2" />
              )}
              Restaurer
            </Button>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-4">
        {comments.length > 0 ? (
          comments.map((comment) => (
            <div key={comment.id} className="card p-4">
              <div className="flex gap-4">
                <div className="flex-shrink-0 pt-1">
                  <Checkbox
                    checked={selected.includes(comment.id)}
                    onCheckedChange={() => handleSelect(comment.id)}
                  />
                </div>

                <div className="flex-1 space-y-3">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-medium">
                          {comment.user.profile?.displayName ||
                            comment.user.email}
                        </span>
                        <span className="text-white/40">•</span>
                        <span className="text-white/60">
                          {formatDistanceToNow(new Date(comment.createdAt), {
                            addSuffix: true,
                            locale: fr,
                          })}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium border ${
                            statusColors[comment.status]
                          }`}
                        >
                          {comment.status === "FLAGGED"
                            ? "Signalé"
                            : comment.status === "REMOVED"
                            ? "Masqué"
                            : "OK"}
                        </span>
                      </div>
                      <Link
                        href={`/${locale}/deal/${comment.deal.id}`}
                        target="_blank"
                        className="text-xs text-brand-gold hover:underline flex items-center gap-1 mt-1"
                      >
                        {comment.deal.title}
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="text-sm whitespace-pre-wrap bg-white/5 rounded-lg p-3 border border-white/10">
                    {comment.body}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-white/60">
                      Score: {comment.score}
                    </div>
                    <div className="flex gap-2">
                      <Link
                        href={`/${locale}/deal/${comment.deal.id}#comment-${comment.id}`}
                        target="_blank"
                      >
                        <Button
                          variant="outline"
                          className="flex items-center gap-1 px-3 py-1 text-sm"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Voir
                        </Button>
                      </Link>
                      {comment.status === "REMOVED" ? (
                        <Button
                          onClick={() => handleBulkAction("OK")}
                          className="bg-green-600 hover:bg-green-700 px-3 py-1 text-sm"
                        >
                          <RotateCcw className="w-4 h-4 mr-2" />
                          Restaurer
                        </Button>
                      ) : (
                        <Button
                          onClick={() => handleBulkAction("REMOVED")}
                          variant="outline"
                          className="px-3 py-1 text-sm border-red-500/40 text-red-400 hover:bg-red-500/10"
                        >
                          <EyeOff className="w-4 h-4 mr-2" />
                          Masquer
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="card p-12 text-center">
            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-white/20" />
            <h3 className="text-xl font-semibold mb-2">Aucun commentaire</h3>
            <p className="text-white/60">
              Aucun commentaire trouvé avec ce statut
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-white/60">
            Page {currentPage} sur {totalPages} ({totalComments} commentaires)
          </div>
          <div className="flex gap-2">
            {currentPage > 1 && (
              <Button
                onClick={() =>
                  router.push(
                    `/${locale}/admin/comments?status=${currentStatus}&page=${
                      currentPage - 1
                    }`
                  )
                }
                variant="outline"
              >
                Précédent
              </Button>
            )}
            {currentPage < totalPages && (
              <Button
                onClick={() =>
                  router.push(
                    `/${locale}/admin/comments?status=${currentStatus}&page=${
                      currentPage + 1
                    }`
                  )
                }
                variant="outline"
              >
                Suivant
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
