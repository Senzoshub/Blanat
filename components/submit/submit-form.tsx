"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { 
  Upload, 
  Link as LinkIcon, 
  Tag, 
  MapPin, 
  DollarSign,
  Percent,
  AlertCircle,
  Loader2,
  Image as ImageIcon
} from "lucide-react";
import { Turnstile, useTurnstile } from "@/components/ui/turnstile";

type Category = { id: string; name: string; slug: string };
type Merchant = { id: string; name: string; slug: string };

type Props = {
  locale: string;
  categories: Category[];
  merchants: Merchant[];
};

export default function SubmitForm({ locale, categories, merchants }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const turnstile = useTurnstile();
  
  // Form state
  const [formData, setFormData] = useState({
    title: "",
    link: "",
    priceMAD: "",
    originalMAD: "",
    merchantId: "",
    newMerchantName: "",
    categoryId: "",
    city: "",
    description: "",
    imageFile: null as File | null,
    imageUrl: "",
    isLocal: false
  });

  // Calculate discount preview
  const discount = formData.originalMAD && formData.priceMAD 
    ? Math.round(((parseFloat(formData.originalMAD) - parseFloat(formData.priceMAD)) / parseFloat(formData.originalMAD)) * 100)
    : 0;

  const handleImageUpload = async (file: File) => {
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/upload/image', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        throw new Error('Erreur lors de l\'upload de l\'image');
      }
      
      const { url } = await response.json();
      setFormData(prev => ({ ...prev, imageUrl: url }));
    } catch (err) {
      setError('Erreur lors de l\'upload de l\'image');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Upload image if present
      if (formData.imageFile) {
        await handleImageUpload(formData.imageFile);
      }

      // Prepare deal data
      const dealData = {
        title: formData.title,
        link: formData.link,
        priceMAD: parseInt(formData.priceMAD),
        originalMAD: formData.originalMAD ? parseInt(formData.originalMAD) : undefined,
        merchantId: formData.merchantId || undefined,
        newMerchantName: formData.newMerchantName || undefined,
        categoryId: formData.categoryId,
        city: formData.city || undefined,
        description: formData.description || undefined,
        imageUrl: formData.imageUrl || undefined,
        isLocal: formData.isLocal
      };

      const response = await fetch('/api/deals', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...(turnstile.token && { 'cf-turnstile-response': turnstile.token })
        },
        body: JSON.stringify(dealData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la création du deal');
      }

      const { id } = await response.json();
      router.push(`/${locale}/deal/${id}`);
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-6 md:p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-token mb-2">
            {locale === "ar" ? "عنوان الصفقة" : "Titre du deal"} *
          </label>
          <input
            id="title"
            type="text"
            required
            className="input-styled"
            placeholder={locale === "ar" ? "iPhone 14 Pro Max - 256GB" : "iPhone 14 Pro Max - 256GB"}
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
          />
        </div>

        {/* Link */}
        <div>
          <label htmlFor="link" className="block text-sm font-medium text-token mb-2">
            {locale === "ar" ? "رابط المنتج" : "Lien du produit"} *
          </label>
          <div className="relative">
            <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              id="link"
              type="url"
              required
              className="input-styled pl-10"
              placeholder="https://www.example.com/product"
              value={formData.link}
              onChange={(e) => setFormData(prev => ({ ...prev, link: e.target.value }))}
            />
          </div>
        </div>

        {/* Prices */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="priceMAD" className="block text-sm font-medium text-token mb-2">
              {locale === "ar" ? "السعر الحالي (MAD)" : "Prix actuel (MAD)"} *
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                id="priceMAD"
                type="number"
                required
                min="0"
                className="input-styled pl-10"
                placeholder="3899"
                value={formData.priceMAD}
                onChange={(e) => setFormData(prev => ({ ...prev, priceMAD: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <label htmlFor="originalMAD" className="block text-sm font-medium text-token mb-2">
              {locale === "ar" ? "السعر الأصلي (MAD)" : "Prix original (MAD)"}
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                id="originalMAD"
                type="number"
                min="0"
                className="input-styled pl-10"
                placeholder="8999"
                value={formData.originalMAD}
                onChange={(e) => setFormData(prev => ({ ...prev, originalMAD: e.target.value }))}
              />
            </div>
            {discount > 0 && (
              <div className="mt-2 flex items-center gap-1 text-green-400 text-sm">
                <Percent className="w-3 h-3" />
                <span>-{discount}%</span>
              </div>
            )}
          </div>
        </div>

        {/* Merchant */}
        <div>
          <label className="block text-sm font-medium text-token mb-2">
            {locale === "ar" ? "التاجر" : "Marchand"}
          </label>
          <div className="space-y-2">
            <select
              className="input-styled"
              value={formData.merchantId}
              onChange={(e) => setFormData(prev => ({ 
                ...prev, 
                merchantId: e.target.value,
                newMerchantName: e.target.value === "new" ? prev.newMerchantName : ""
              }))}
            >
              <option value="">
                {locale === "ar" ? "اختر تاجراً" : "Sélectionner un marchand"}
              </option>
              {merchants.map(merchant => (
                <option key={merchant.id} value={merchant.id}>
                  {merchant.name}
                </option>
              ))}
              <option value="new">
                {locale === "ar" ? "+ إضافة تاجر جديد" : "+ Ajouter un nouveau marchand"}
              </option>
            </select>

            {formData.merchantId === "new" && (
              <div className="space-y-3">
                <input
                  type="text"
                  className="input-styled"
                  placeholder={locale === "ar" ? "اسم التاجر الجديد" : "Nom du nouveau marchand"}
                  value={formData.newMerchantName}
                  onChange={(e) => setFormData(prev => ({ ...prev, newMerchantName: e.target.value }))}
                />
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isLocal"
                    checked={formData.isLocal}
                    onChange={(e) => setFormData(prev => ({ ...prev, isLocal: e.target.checked }))}
                    className="w-4 h-4 text-brand-blue border-token rounded focus:ring-brand-gold"
                  />
                  <label htmlFor="isLocal" className="text-sm text-token">
                    {locale === "ar" ? "تاجر محلي" : "Marchand local"}
                  </label>
                </div>
                <p className="text-xs text-muted">
                  {locale === "ar" 
                    ? "يمكن إنشاء التجار الجدد في وضع التطوير فقط"
                    : "La création de nouveaux marchands n'est autorisée qu'en mode développement"
                  }
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Category */}
        <div>
          <label htmlFor="categoryId" className="block text-sm font-medium text-token mb-2">
            {locale === "ar" ? "الفئة" : "Catégorie"} *
          </label>
          <div className="relative">
            <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <select
              id="categoryId"
              required
              className="input-styled pl-10"
              value={formData.categoryId}
              onChange={(e) => setFormData(prev => ({ ...prev, categoryId: e.target.value }))}
            >
              <option value="">
                {locale === "ar" ? "اختر فئة" : "Sélectionner une catégorie"}
              </option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* City */}
        <div>
          <label htmlFor="city" className="block text-sm font-medium text-token mb-2">
            {locale === "ar" ? "المدينة" : "Ville"}
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              id="city"
              type="text"
              className="input-styled pl-10"
              placeholder={locale === "ar" ? "الرباط" : "Rabat"}
              value={formData.city}
              onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
            />
          </div>
        </div>

        {/* Image Upload */}
        <div>
          <label className="block text-sm font-medium text-token mb-2">
            {locale === "ar" ? "صورة المنتج" : "Image du produit"}
          </label>
          <div className="border-2 border-dashed border-token rounded-xl p-6 text-center">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              id="image"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setFormData(prev => ({ ...prev, imageFile: file }));
                  handleImageUpload(file);
                }
              }}
            />
            <label htmlFor="image" className="cursor-pointer">
              {formData.imageUrl ? (
                <div className="space-y-2">
                  <img 
                    src={formData.imageUrl} 
                    alt="Preview" 
                    className="mx-auto max-h-32 rounded-lg"
                  />
                  <p className="text-sm text-muted">
                    {locale === "ar" ? "انقر لتغيير الصورة" : "Cliquez pour changer l'image"}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {uploadingImage ? (
                    <Loader2 className="w-8 h-8 mx-auto animate-spin text-muted" />
                  ) : (
                    <ImageIcon className="w-8 h-8 mx-auto text-muted" />
                  )}
                  <p className="text-sm text-muted">
                    {uploadingImage 
                      ? (locale === "ar" ? "جاري الرفع..." : "Upload en cours...")
                      : (locale === "ar" ? "انقر لرفع صورة" : "Cliquez pour uploader une image")
                    }
                  </p>
                </div>
              )}
            </label>
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-token mb-2">
            {locale === "ar" ? "وصف الصفقة" : "Description du deal"}
          </label>
          <textarea
            id="description"
            rows={4}
            className="input-styled resize-none"
            placeholder={locale === "ar" 
              ? "وصف مفصل للصفقة والشروط..."
              : "Description détaillée du deal et des conditions..."
            }
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          />
        </div>

        {/* Turnstile Verification */}
        <div className="flex justify-center">
          <Turnstile
            onVerify={turnstile.handleVerify}
            onError={turnstile.handleError}
            onExpire={turnstile.handleExpire}
            theme="auto"
            size="normal"
            locale={locale}
            className="mb-4"
          />
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={loading || !turnstile.isVerified}
          className="w-full bg-gradient-to-r from-brand-blue to-brand-teal hover:shadow-lift focus-visible:ring-2 focus-visible:ring-brand-gold"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {locale === "ar" ? "جاري النشر..." : "Publication..."}
            </>
          ) : (
            locale === "ar" ? "نشر الصفقة" : "Publier le deal"
          )}
        </Button>
      </form>
    </div>
  );
}
