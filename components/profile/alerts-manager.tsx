"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Trash2, 
  Bell, 
  BellOff, 
  Search,
  Clock,
  CheckCircle,
  AlertCircle
} from "lucide-react";

type Alert = {
  id: string;
  name: string;
  query: string;
  isActive: boolean;
  createdAt: string;
  lastRunAt?: string | null;
};

type Props = {
  userId: string;
  initialAlerts: Alert[];
  locale: string;
};

export function AlertsManager({ userId, initialAlerts, locale }: Props) {
  const [alerts, setAlerts] = useState(initialAlerts);
  const [newAlertName, setNewAlertName] = useState("");
  const [newAlertQuery, setNewAlertQuery] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isRTL = locale === "ar";

  const createAlert = async () => {
    if (!newAlertName.trim() || !newAlertQuery.trim()) {
      setError(isRTL ? 'يرجى ملء جميع الحقول' : 'Veuillez remplir tous les champs');
      return;
    }

    setError(null);
    setSuccess(null);

    startTransition(async () => {
      try {
        const response = await fetch('/api/alerts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: newAlertName.trim(),
            query: newAlertQuery.trim()
          })
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Erreur lors de la création de l\'alerte');
        }

        const result = await response.json();
        
        // Add new alert to the list
        setAlerts(prev => [result.alert, ...prev]);
        setNewAlertName("");
        setNewAlertQuery("");
        setSuccess(isRTL ? 'تم إنشاء التنبيه بنجاح!' : 'Alerte créée avec succès !');
        
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(null), 3000);

      } catch (err: any) {
        setError(err.message || 'Erreur lors de la création');
      }
    });
  };

  const deleteAlert = async (alertId: string) => {
    setError(null);

    startTransition(async () => {
      try {
        const response = await fetch(`/api/alerts/${alertId}`, {
          method: 'DELETE'
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Erreur lors de la suppression');
        }

        // Remove alert from the list
        setAlerts(prev => prev.filter(alert => alert.id !== alertId));
        setSuccess(isRTL ? 'تم حذف التنبيه بنجاح!' : 'Alerte supprimée avec succès !');
        
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(null), 3000);

      } catch (err: any) {
        setError(err.message || 'Erreur lors de la suppression');
      }
    });
  };

  const toggleAlert = async (alertId: string) => {
    setError(null);

    startTransition(async () => {
      try {
        const response = await fetch(`/api/alerts/${alertId}`, {
          method: 'PATCH'
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Erreur lors de la modification');
        }

        const result = await response.json();
        
        // Update alert in the list
        setAlerts(prev => prev.map(alert => 
          alert.id === alertId ? result.alert : alert
        ));

      } catch (err: any) {
        setError(err.message || 'Erreur lors de la modification');
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Create New Alert */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-token mb-4">
          {isRTL ? 'إنشاء تنبيه جديد' : 'Créer une nouvelle alerte'}
        </h2>
        
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-token mb-2">
                {isRTL ? 'اسم التنبيه' : 'Nom de l\'alerte'}
              </label>
              <Input
                type="text"
                placeholder={isRTL ? 'مثال: صفقات الهواتف' : 'Ex: Deals smartphones'}
                value={newAlertName}
                onChange={(e) => setNewAlertName(e.target.value)}
                disabled={isPending}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-token mb-2">
                {isRTL ? 'الكلمات المفتاحية' : 'Mots-clés'}
              </label>
              <Input
                type="text"
                placeholder={isRTL ? 'مثال: iPhone، Samsung، هاتف' : 'Ex: iPhone, Samsung, smartphone'}
                value={newAlertQuery}
                onChange={(e) => setNewAlertQuery(e.target.value)}
                disabled={isPending}
              />
            </div>
          </div>
          
          <Button 
            onClick={createAlert}
            disabled={isPending || !newAlertName.trim() || !newAlertQuery.trim()}
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            {isPending 
              ? (isRTL ? 'جاري الإنشاء...' : 'Création...')
              : (isRTL ? 'إنشاء التنبيه' : 'Créer l\'alerte')
            }
          </Button>
        </div>
      </Card>

      {/* Success/Error Messages */}
      {success && (
        <div className="flex items-center gap-2 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-green-700 dark:text-green-300">
          <CheckCircle className="w-5 h-5" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      {/* Alerts List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-token">
          {isRTL ? 'تنبيهاتك' : 'Vos alertes'} ({alerts.length})
        </h2>

        {alerts.length === 0 ? (
          <Card className="p-12 text-center">
            <Bell className="w-16 h-16 mx-auto mb-4 text-muted opacity-50" />
            <h3 className="text-xl font-semibold text-token mb-2">
              {isRTL ? 'لا توجد تنبيهات' : 'Aucune alerte'}
            </h3>
            <p className="text-muted">
              {isRTL 
                ? 'أنشئ تنبيهاتك الأولى لتصلك إشعارات عن الصفقات الجديدة'
                : 'Créez vos premières alertes pour être notifié des nouveaux deals'
              }
            </p>
          </Card>
        ) : (
          <div className="grid gap-4">
            {alerts.map((alert) => (
              <Card key={alert.id} className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-token">{alert.name}</h3>
                      <Badge variant={alert.isActive ? "default" : "secondary"}>
                        {alert.isActive 
                          ? (isRTL ? 'نشط' : 'Actif')
                          : (isRTL ? 'معطل' : 'Inactif')
                        }
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-muted mb-2">
                      <Search className="w-4 h-4" />
                      <span>{alert.query}</span>
                    </div>
                    
                    <div className="flex items-center gap-4 text-xs text-muted">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>
                          {isRTL ? 'أنشئ في' : 'Créé le'} {new Date(alert.createdAt).toLocaleDateString(locale)}
                        </span>
                      </div>
                      {alert.lastRunAt && (
                        <div className="flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          <span>
                            {isRTL ? 'آخر فحص' : 'Dernier scan'} {new Date(alert.lastRunAt).toLocaleDateString(locale)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleAlert(alert.id)}
                      disabled={isPending}
                      className="gap-1"
                    >
                      {alert.isActive ? (
                        <BellOff className="w-4 h-4" />
                      ) : (
                        <Bell className="w-4 h-4" />
                      )}
                      {alert.isActive 
                        ? (isRTL ? 'إيقاف' : 'Désactiver')
                        : (isRTL ? 'تفعيل' : 'Activer')
                      }
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteAlert(alert.id)}
                      disabled={isPending}
                      className="gap-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                      {isRTL ? 'حذف' : 'Supprimer'}
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
