"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import {
  CheckCircle,
  XCircle,
  Clock,
  Loader2,
  AlertCircle,
  Eye,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";

type Deal = {
  id: string;
  title: string;
  priceMAD: number;
  originalMAD: number | null;
  status: string;
  createdAt: Date;
  user: {
    email: string;
    profile: {
      displayName: string | null;
    } | null;
  };
  category: {
    name: string;
  };
  merchant: {
    name: string;
  } | null;
  _count: {
    comments: number;
    votes: number;
  };
};

type Props = {
  locale: string;
  deals: Deal[];
  statusCounts: {
    PENDING: number;
    APPROVED: number;
    REJECTED: number;
    EXPIRED: number;
    ALL: number;
  };
  currentStatus: string;
  currentPage: number;
  totalPages: number;
  totalDeals: number;
};

export default function DealsAdminClient({
  locale,
  deals,
  statusCounts,
  currentStatus,
  currentPage,
  totalPages,
  totalDeals,
}: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStatusChange = (status: string) => {
    router.push(`/${locale}/admin/deals?status=${status}`);
  };

  const handleSelectAll = () => {
    if (selected.length === deals.length) {
      setSelected([]);
    } else {
      setSelected(deals.map((d) => d.id));
    }
  };

  const handleSelect = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleBulkAction = async (action: "APPROVED" | "REJECTED") => {
    if (selected.length === 0) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/admin/deals/bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dealIds: selected, status: action }),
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
    PENDING: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    APPROVED: "bg-green-500/20 text-green-400 border-green-500/30",
    REJECTED: "bg-red-500/20 text-red-400 border-red-500/30",
    EXPIRED: "bg-gray-500/20 text-gray-400 border-gray-500/30",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold mb-2">Gestion des Deals</h2>
        <p className="text-white/60">
          Modérer et gérer les deals soumis par les utilisateurs
        </p>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {(["ALL", "PENDING", "APPROVED", "REJECTED", "EXPIRED"] as const).map(
          (status) => (
            <button
              key={status}
              onClick={() => handleStatusChange(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                currentStatus === status
                  ? "bg-brand-gold text-white"
                  : "bg-white/5 text-white/70 hover:bg-white/10"
              }`}
            >
              {status === "ALL" ? "Tous" : status}{" "}
              <span className="ml-1 opacity-60">({statusCounts[status]})</span>
            </button>
          )
        )}
      </div>

      {/* Bulk Actions */}
      {selected.length > 0 && (
        <div className="card p-4 flex items-center justify-between">
          <div className="text-sm">
            <span className="font-semibold">{selected.length}</span> deal(s)
            sélectionné(s)
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => handleBulkAction("APPROVED")}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle className="w-4 h-4 mr-2" />
              )}
              Approuver
            </Button>
            <Button
              onClick={() => handleBulkAction("REJECTED")}
              disabled={loading}
              variant="outline"
              className="border-red-500/40 text-red-400 hover:bg-red-500/10"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <XCircle className="w-4 h-4 mr-2" />
              )}
              Rejeter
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

      {/* Deals Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-white/10">
              <tr className="bg-white/5">
                <th className="px-4 py-3 text-left">
                  <Checkbox
                    checked={
                      deals.length > 0 && selected.length === deals.length
                    }
                    onCheckedChange={handleSelectAll}
                  />
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-white/60">
                  Deal
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-white/60">
                  Utilisateur
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-white/60">
                  Prix
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-white/60">
                  Statut
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-white/60">
                  Date
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-white/60">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {deals.length > 0 ? (
                deals.map((deal) => (
                  <tr key={deal.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3">
                      <Checkbox
                        checked={selected.includes(deal.id)}
                        onCheckedChange={() => handleSelect(deal.id)}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="max-w-xs">
                        <div className="font-medium line-clamp-1">
                          {deal.title}
                        </div>
                        <div className="text-xs text-white/60 mt-1 flex items-center gap-2">
                          <span>{deal.category.name}</span>
                          {deal.merchant && (
                            <>
                              <span>•</span>
                              <span>{deal.merchant.name}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm">
                        {deal.user.profile?.displayName || deal.user.email}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm">
                        {(deal.priceMAD / 100).toFixed(2)} MAD
                      </div>
                      {deal.originalMAD && (
                        <div className="text-xs text-white/40 line-through">
                          {(deal.originalMAD / 100).toFixed(2)} MAD
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium border ${
                          statusColors[deal.status]
                        }`}
                      >
                        {deal.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-white/60">
                      {formatDistanceToNow(new Date(deal.createdAt), {
                        addSuffix: true,
                        locale: fr,
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Link
                          href={`/${locale}/deal/${deal.id}`}
                          target="_blank"
                          className="p-1 hover:bg-white/10 rounded transition-colors"
                          title="Voir"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-white/60">
                    Aucun deal trouvé
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-white/60">
            Page {currentPage} sur {totalPages} ({totalDeals} deals)
          </div>
          <div className="flex gap-2">
            {currentPage > 1 && (
              <Button
                onClick={() =>
                  router.push(
                    `/${locale}/admin/deals?status=${currentStatus}&page=${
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
                    `/${locale}/admin/deals?status=${currentStatus}&page=${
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
