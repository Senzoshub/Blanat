import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Politique de Confidentialité | MaroDeals',
  description: 'Politique de confidentialité et protection des données de MaroDeals',
};

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="prose prose-invert max-w-none">
        <h1 className="text-3xl md:text-4xl font-bold mb-6">
          {locale === 'ar' ? 'سياسة الخصوصية' : 'Politique de Confidentialité'}
        </h1>

        <p className="text-muted-foreground mb-8">
          {locale === 'ar'
            ? 'آخر تحديث: 6 أكتوبر 2025'
            : 'Dernière mise à jour : 6 octobre 2025'}
        </p>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '1. مقدمة' : '1. Introduction'}
          </h2>
          <p className="mb-4">
            {locale === 'ar'
              ? 'مرحبًا بك في MaroDeals. نحن نحترم خصوصيتك ونلتزم بحماية بياناتك الشخصية. توضح هذه السياسة كيفية جمع بياناتك واستخدامها وحمايتها.'
              : "Bienvenue sur MaroDeals. Nous respectons votre vie privée et nous nous engageons à protéger vos données personnelles. Cette politique explique comment nous collectons, utilisons et protégeons vos données."}
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '2. البيانات التي نجمعها' : '2. Données Collectées'}
          </h2>
          <p className="mb-4">
            {locale === 'ar' ? 'نقوم بجمع الأنواع التالية من البيانات:' : 'Nous collectons les types de données suivants :'}
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-2">
            <li>
              {locale === 'ar'
                ? 'معلومات الحساب: البريد الإلكتروني، اسم المستخدم، الصورة الرمزية'
                : "Informations de compte : email, nom d'utilisateur, avatar"}
            </li>
            <li>
              {locale === 'ar'
                ? 'محتوى المستخدم: الصفقات، التعليقات، الأصوات'
                : 'Contenu utilisateur : deals, commentaires, votes'}
            </li>
            <li>
              {locale === 'ar'
                ? 'بيانات التصفح: عنوان IP، نوع المتصفح، صفحات مُشاهدة'
                : 'Données de navigation : adresse IP, type de navigateur, pages consultées'}
            </li>
            <li>
              {locale === 'ar'
                ? 'الكوكيز: تفضيلات المستخدم، الجلسة'
                : "Cookies : préférences utilisateur, session"}
            </li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '3. استخدام البيانات' : '3. Utilisation des Données'}
          </h2>
          <p className="mb-4">
            {locale === 'ar' ? 'نستخدم بياناتك من أجل:' : 'Nous utilisons vos données pour :'}
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-2">
            <li>
              {locale === 'ar'
                ? 'تقديم وتحسين خدماتنا'
                : 'Fournir et améliorer nos services'}
            </li>
            <li>
              {locale === 'ar'
                ? 'التواصل معك بخصوص حسابك'
                : 'Communiquer avec vous concernant votre compte'}
            </li>
            <li>
              {locale === 'ar'
                ? 'إرسال إشعارات الصفقات (إذا اشتركت)'
                : "Envoyer des alertes de deals (si vous vous êtes abonné)"}
            </li>
            <li>
              {locale === 'ar'
                ? 'منع الاحتيال وإساءة الاستخدام'
                : "Prévenir la fraude et les abus"}
            </li>
            <li>
              {locale === 'ar'
                ? 'الامتثال للالتزامات القانونية'
                : 'Respecter nos obligations légales'}
            </li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '4. مشاركة البيانات' : '4. Partage des Données'}
          </h2>
          <p className="mb-4">
            {locale === 'ar'
              ? 'لا نبيع بياناتك الشخصية. قد نشارك بياناتك مع:'
              : 'Nous ne vendons pas vos données personnelles. Nous pouvons partager vos données avec :'}
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-2">
            <li>
              {locale === 'ar'
                ? 'مزودي الخدمات: Supabase (قاعدة البيانات)، Vercel (الاستضافة)، Resend (البريد الإلكتروني)'
                : 'Prestataires de services : Supabase (base de données), Vercel (hébergement), Resend (email)'}
            </li>
            <li>
              {locale === 'ar'
                ? 'السلطات القانونية: إذا طُلب ذلك بموجب القانون'
                : 'Autorités légales : si requis par la loi'}
            </li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '5. حقوقك' : '5. Vos Droits'}
          </h2>
          <p className="mb-4">
            {locale === 'ar' ? 'لديك الحق في:' : 'Vous avez le droit de :'}
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-2">
            <li>
              {locale === 'ar'
                ? 'الوصول إلى بياناتك الشخصية'
                : 'Accéder à vos données personnelles'}
            </li>
            <li>
              {locale === 'ar'
                ? 'تصحيح البيانات غير الدقيقة'
                : 'Corriger les données inexactes'}
            </li>
            <li>
              {locale === 'ar'
                ? 'طلب حذف بياناتك'
                : 'Demander la suppression de vos données'}
            </li>
            <li>
              {locale === 'ar'
                ? 'الاعتراض على معالجة بياناتك'
                : "S'opposer au traitement de vos données"}
            </li>
            <li>
              {locale === 'ar'
                ? 'تصدير بياناتك (قابلية النقل)'
                : 'Exporter vos données (portabilité)'}
            </li>
          </ul>
          <p className="mb-4">
            {locale === 'ar'
              ? 'لممارسة حقوقك، اتصل بنا على: privacy@marodeals.ma'
              : 'Pour exercer vos droits, contactez-nous à : privacy@marodeals.ma'}
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '6. أمن البيانات' : '6. Sécurité des Données'}
          </h2>
          <p className="mb-4">
            {locale === 'ar'
              ? 'نطبق تدابير أمنية تقنية وتنظيمية لحماية بياناتك من الوصول غير المصرح به والكشف والتعديل والإتلاف.'
              : "Nous mettons en œuvre des mesures de sécurité techniques et organisationnelles pour protéger vos données contre l'accès non autorisé, la divulgation, la modification et la destruction."}
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-2">
            <li>
              {locale === 'ar' ? 'تشفير SSL/TLS' : 'Chiffrement SSL/TLS'}
            </li>
            <li>
              {locale === 'ar'
                ? 'مصادقة آمنة (Supabase Auth)'
                : 'Authentification sécurisée (Supabase Auth)'}
            </li>
            <li>
              {locale === 'ar'
                ? 'نسخ احتياطية منتظمة'
                : 'Sauvegardes régulières'}
            </li>
            <li>
              {locale === 'ar'
                ? 'حماية من الروبوتات (Cloudflare Turnstile)'
                : 'Protection contre les bots (Cloudflare Turnstile)'}
            </li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '7. الكوكيز' : '7. Cookies'}
          </h2>
          <p className="mb-4">
            {locale === 'ar'
              ? 'نستخدم الكوكيز لتحسين تجربتك. يمكنك التحكم في الكوكيز من خلال إعدادات متصفحك.'
              : "Nous utilisons des cookies pour améliorer votre expérience. Vous pouvez contrôler les cookies via les paramètres de votre navigateur."}
          </p>
          <p className="mb-4">
            {locale === 'ar' ? 'أنواع الكوكيز المستخدمة:' : 'Types de cookies utilisés :'}
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-2">
            <li>
              {locale === 'ar'
                ? 'الكوكيز الأساسية: مطلوبة لعمل الموقع'
                : 'Cookies essentiels : nécessaires au fonctionnement du site'}
            </li>
            <li>
              {locale === 'ar'
                ? 'كوكيز التفضيلات: تذكر إعداداتك (اللغة، الموضوع)'
                : 'Cookies de préférences : mémorisent vos paramètres (langue, thème)'}
            </li>
            <li>
              {locale === 'ar'
                ? 'كوكيز التحليلات: تساعد في تحسين الموقع'
                : "Cookies d'analyse : aident à améliorer le site"}
            </li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '8. الاتصال' : '8. Contact'}
          </h2>
          <p className="mb-4">
            {locale === 'ar'
              ? 'لأي أسئلة حول هذه السياسة، اتصل بنا:'
              : 'Pour toute question concernant cette politique, contactez-nous :'}
          </p>
          <ul className="list-none mb-4 space-y-2">
            <li>
              <strong>{locale === 'ar' ? 'البريد الإلكتروني:' : 'Email :'}</strong>{' '}
              privacy@marodeals.ma
            </li>
            <li>
              <strong>{locale === 'ar' ? 'الموقع:' : 'Site :'}</strong>{' '}
              marodeals.ma
            </li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '9. التغييرات' : '9. Modifications'}
          </h2>
          <p className="mb-4">
            {locale === 'ar'
              ? 'نحتفظ بالحق في تحديث هذه السياسة في أي وقت. سنقوم بإخطارك بالتغييرات المهمة عبر البريد الإلكتروني أو إشعار على الموقع.'
              : "Nous nous réservons le droit de modifier cette politique à tout moment. Nous vous informerons des changements importants par email ou via un avis sur le site."}
          </p>
        </section>

        <div className="mt-12 p-6 bg-muted/20 rounded-xl border border-muted">
          <p className="text-sm text-muted-foreground">
            {locale === 'ar'
              ? '© 2025 MaroDeals. جميع الحقوق محفوظة.'
              : '© 2025 MaroDeals. Tous droits réservés.'}
          </p>
        </div>
      </div>
    </div>
  );
}

