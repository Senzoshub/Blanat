"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Package,
  Link as LinkIcon,
  DollarSign,
  MapPin,
  Tag,
  Image as ImageIcon,
  Upload,
  X,
  Loader2,
  AlertCircle,
  CheckCircle,
  FileText,
} from "lucide-react";

type Category = {
  id: string;
  name: string;
  nameAr?: string | null;
  slug: string;
};

type Merchant = {
  id: string;
  name: string;
  domain: string;
};

type Props = {
  categories: Category[];
  merchants: Merchant[];
  userId: string;
};

export default function SubmitClient({ categories, merchants, userId }: Props) {
  const router = useRouter();

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [link, setLink] = useState("");
  const [priceMAD, setPriceMAD] = useState("");
  const [originalMAD, setOriginalMAD] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [merchantId, setMerchantId] = useState("");
  const [city, setCity] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [isLocal, setIsLocal] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  // Image upload state
  const [images, setImages] = useState<string[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Calculate discount percentage
  const discountPercent =
    priceMAD && originalMAD && parseFloat(originalMAD) > parseFloat(priceMAD)
      ? Math.round(
          ((parseFloat(originalMAD) - parseFloat(priceMAD)) /
            parseFloat(originalMAD)) *
            100
        )
      : 0;

  const handleAddTag = () => {
    if (tagInput.trim() && tags.length < 10 && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(file.type)) {
      setError('Type de fichier invalide. Seuls PNG, JPG et WEBP sont acceptés.');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Fichier trop volumineux. Taille maximale: 5MB');
      return;
    }

    setUploadingImage(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload/image', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      setImages([...images, data.url]);
    } catch (err: any) {
      setError(err.message || "Erreur lors de l'upload de l'image");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = (url: string) => {
    setImages(images.filter((img) => img !== url));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Validate prices
      const price = parseFloat(priceMAD);
      const original = originalMAD ? parseFloat(originalMAD) : null;

      if (isNaN(price) || price < 0) {
        throw new Error("Prix invalide");
      }

      if (original !== null && (isNaN(original) || original < 0)) {
        throw new Error("Prix original invalide");
      }

      // Create deal
      const response = await fetch("/api/deals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          link,
          priceMAD: Math.round(price * 100), // Convert to centimes
          originalMAD: original ? Math.round(original * 100) : null,
          categoryId,
          merchantId: merchantId || null,
          city: city || null,
          tags,
          isLocal,
          couponCode: couponCode || null,
          expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
          images,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erreur lors de la création du deal");
      }

      setSuccess(true);
      setTimeout(() => {
        router.push(`/fr/deals/${data.dealId}`);
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Erreur lors de la soumission");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Partager un deal</h1>
        <p className="text-sm text-white/60 mt-2">
          Partagez une bonne affaire avec la communauté MaroDeals
        </p>
      </div>

      {/* Success Message */}
      {success && (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400">
          <CheckCircle className="w-5 h-5" />
          <span>Deal créé avec succès ! Redirection...</span>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card p-6 space-y-6">
          {/* Title */}
          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium flex items-center gap-2">
              <Package className="w-4 h-4" />
              Titre du deal *
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="ex: iPhone 15 Pro - 30% de réduction chez Amazon"
              required
              minLength={10}
              maxLength={200}
              disabled={loading}
              className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold disabled:opacity-50 transition-all"
            />
            <p className="text-xs text-white/40">
              {title.length}/200 caractères (minimum 10)
            </p>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Description *
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Décrivez le deal en détail..."
              required
              minLength={20}
              maxLength={2000}
              rows={5}
              disabled={loading}
              className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold disabled:opacity-50 resize-none transition-all"
            />
            <p className="text-xs text-white/40">
              {description.length}/2000 caractères (minimum 20)
            </p>
          </div>

          {/* Link */}
          <div className="space-y-2">
            <label htmlFor="link" className="text-sm font-medium flex items-center gap-2">
              <LinkIcon className="w-4 h-4" />
              Lien du deal *
            </label>
            <input
              id="link"
              type="url"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://exemple.com/product"
              required
              disabled={loading}
              className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold disabled:opacity-50 transition-all"
            />
          </div>

          {/* Prices */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="priceMAD" className="text-sm font-medium flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                Prix actuel (MAD) *
              </label>
              <input
                id="priceMAD"
                type="number"
                step="0.01"
                min="0"
                value={priceMAD}
                onChange={(e) => setPriceMAD(e.target.value)}
                placeholder="299.99"
                required
                disabled={loading}
                className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold disabled:opacity-50 transition-all"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="originalMAD" className="text-sm font-medium flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-white/40" />
                Prix original (MAD)
              </label>
              <input
                id="originalMAD"
                type="number"
                step="0.01"
                min="0"
                value={originalMAD}
                onChange={(e) => setOriginalMAD(e.target.value)}
                placeholder="399.99"
                disabled={loading}
                className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold disabled:opacity-50 transition-all"
              />
            </div>
          </div>

          {/* Discount Preview */}
          {discountPercent > 0 && (
            <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-sm">
              💰 Réduction: <strong>-{discountPercent}%</strong>
            </div>
          )}

          {/* Category */}
          <div className="space-y-2">
            <label htmlFor="categoryId" className="text-sm font-medium">
              Catégorie *
            </label>
            <select
              id="categoryId"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              disabled={loading}
              className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold disabled:opacity-50 transition-all"
            >
              <option value="">Sélectionnez une catégorie</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Merchant */}
          <div className="space-y-2">
            <label htmlFor="merchantId" className="text-sm font-medium">
              Marchand (optionnel)
            </label>
            <select
              id="merchantId"
              value={merchantId}
              onChange={(e) => setMerchantId(e.target.value)}
              disabled={loading}
              className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold disabled:opacity-50 transition-all"
            >
              <option value="">Sélectionnez un marchand</option>
              {merchants.map((merchant) => (
                <option key={merchant.id} value={merchant.id}>
                  {merchant.name}
                </option>
              ))}
            </select>
          </div>

          {/* City & Local */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="city" className="text-sm font-medium flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Ville (optionnel)
              </label>
              <input
                id="city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Casablanca"
                disabled={loading}
                className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold disabled:opacity-50 transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Type</label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isLocal}
                  onChange={(e) => setIsLocal(e.target.checked)}
                  disabled={loading}
                  className="w-4 h-4 rounded border-white/10 bg-white/5 text-brand-gold focus:ring-2 focus:ring-brand-gold focus:ring-offset-2 focus:ring-offset-[color:var(--card)]"
                />
                <span className="text-sm">Deal local uniquement</span>
              </label>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <label htmlFor="tagInput" className="text-sm font-medium flex items-center gap-2">
              <Tag className="w-4 h-4" />
              Tags (max 10)
            </label>
            <div className="flex gap-2">
              <input
                id="tagInput"
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="ex: smartphone, promo"
                disabled={loading || tags.length >= 10}
                className="flex-1 px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold disabled:opacity-50 transition-all"
              />
              <Button
                type="button"
                onClick={handleAddTag}
                disabled={loading || tags.length >= 10 || !tagInput.trim()}
                variant="outline"
                className="border-white/10"
              >
                Ajouter
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-sm"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-red-400 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Coupon Code */}
          <div className="space-y-2">
            <label htmlFor="couponCode" className="text-sm font-medium">
              Code promo (optionnel)
            </label>
            <input
              id="couponCode"
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="PROMO2024"
              maxLength={50}
              disabled={loading}
              className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold disabled:opacity-50 transition-all"
            />
          </div>

          {/* Expiration Date */}
          <div className="space-y-2">
            <label htmlFor="expiresAt" className="text-sm font-medium">
              Date d'expiration (optionnel)
            </label>
            <input
              id="expiresAt"
              type="datetime-local"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              disabled={loading}
              className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold disabled:opacity-50 transition-all"
            />
          </div>

          {/* Image Upload */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <ImageIcon className="w-4 h-4" />
              Images (max 5)
            </label>
            <div className="space-y-4">
              {images.length < 5 && (
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/10 rounded-lg cursor-pointer hover:bg-white/5 transition-colors">
                  <div className="flex flex-col items-center justify-center gap-2">
                    {uploadingImage ? (
                      <>
                        <Loader2 className="w-8 h-8 animate-spin text-brand-gold" />
                        <span className="text-sm text-white/60">Upload en cours...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-white/40" />
                        <span className="text-sm text-white/60">
                          Cliquez pour uploader une image
                        </span>
                        <span className="text-xs text-white/40">
                          PNG, JPG, WEBP (max 5MB)
                        </span>
                      </>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    onChange={handleImageUpload}
                    disabled={uploadingImage || loading}
                    className="hidden"
                  />
                </label>
              )}

              {images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {images.map((url, index) => (
                    <div key={url} className="relative group">
                      <img
                        src={url}
                        alt={`Image ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(url)}
                        className="absolute top-2 right-2 p-1 rounded-full bg-red-500 hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <X className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={loading || success}
          className="w-full bg-gradient-to-r from-brand-blue to-brand-teal hover:shadow-lift focus:ring-2 focus:ring-brand-gold focus:ring-offset-2 focus:ring-offset-[color:var(--bg)] transition-all h-12 text-base"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Publication en cours...
            </>
          ) : (
            "Publier le deal"
          )}
        </Button>

        <p className="text-xs text-white/40 text-center">
          En publiant, vous acceptez nos conditions d'utilisation et notre politique de modération.
        </p>
      </form>
    </div>
  );
}

