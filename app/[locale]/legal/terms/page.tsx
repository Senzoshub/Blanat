import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Conditions d'Utilisation | MaroDeals",
  description: "Conditions d'utilisation du service MaroDeals",
};

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="prose prose-invert max-w-none">
        <h1 className="text-3xl md:text-4xl font-bold mb-6">
          {locale === 'ar' ? 'شروط الاستخدام' : "Conditions d'Utilisation"}
        </h1>

        <p className="text-muted-foreground mb-8">
          {locale === 'ar'
            ? 'آخر تحديث: 6 أكتوبر 2025'
            : 'Dernière mise à jour : 6 octobre 2025'}
        </p>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '1. قبول الشروط' : '1. Acceptation des Conditions'}
          </h2>
          <p className="mb-4">
            {locale === 'ar'
              ? 'باستخدامك لـ MaroDeals، فإنك توافق على الالتزام بهذه الشروط. إذا كنت لا توافق على هذه الشروط، يرجى عدم استخدام الخدمة.'
              : "En utilisant MaroDeals, vous acceptez d'être lié par ces conditions. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser le service."}
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '2. الخدمة' : '2. Le Service'}
          </h2>
          <p className="mb-4">
            {locale === 'ar'
              ? 'MaroDeals هو منصة مجتمعية لمشاركة واكتشاف الصفقات والعروض والكوبونات في المغرب.'
              : 'MaroDeals est une plateforme communautaire pour partager et découvrir des deals, offres et codes promo au Maroc.'}
          </p>
          <p className="mb-4">
            {locale === 'ar' ? 'نحتفظ بالحق في:' : 'Nous nous réservons le droit de :'}
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-2">
            <li>
              {locale === 'ar'
                ? 'تعديل أو إيقاف الخدمة في أي وقت'
                : "Modifier ou interrompre le service à tout moment"}
            </li>
            <li>
              {locale === 'ar'
                ? 'رفض الخدمة لأي شخص لأي سبب'
                : "Refuser le service à toute personne pour quelque raison que ce soit"}
            </li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '3. حساب المستخدم' : '3. Compte Utilisateur'}
          </h2>
          <p className="mb-4">
            {locale === 'ar' ? 'أنت مسؤول عن:' : 'Vous êtes responsable de :'}
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-2">
            <li>
              {locale === 'ar'
                ? 'الحفاظ على سرية بيانات اعتماد حسابك'
                : "Maintenir la confidentialité de vos identifiants de compte"}
            </li>
            <li>
              {locale === 'ar'
                ? 'جميع الأنشطة التي تحدث تحت حسابك'
                : "Toutes les activités qui se produisent sous votre compte"}
            </li>
            <li>
              {locale === 'ar'
                ? 'إخطارنا فورًا بأي استخدام غير مصرح به'
                : 'Nous informer immédiatement de toute utilisation non autorisée'}
            </li>
          </ul>
          <p className="mb-4">
            {locale === 'ar'
              ? 'يجب أن يكون عمرك 18 عامًا على الأقل لإنشاء حساب.'
              : 'Vous devez avoir au moins 18 ans pour créer un compte.'}
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '4. السلوك المقبول' : '4. Conduite Acceptable'}
          </h2>
          <p className="mb-4">
            {locale === 'ar' ? 'أنت توافق على عدم:' : "Vous acceptez de ne pas :"}
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-2">
            <li>
              {locale === 'ar'
                ? 'نشر محتوى مسيء أو غير قانوني أو مضلل'
                : 'Publier du contenu offensant, illégal ou trompeur'}
            </li>
            <li>
              {locale === 'ar'
                ? 'إرسال رسائل غير مرغوب فيها أو إعلانات غير مصرح بها'
                : 'Envoyer du spam ou de la publicité non sollicitée'}
            </li>
            <li>
              {locale === 'ar'
                ? 'انتحال شخصية الآخرين'
                : "Usurper l'identité d'autrui"}
            </li>
            <li>
              {locale === 'ar'
                ? 'التلاعب بالأصوات أو التقييمات'
                : 'Manipuler les votes ou les évaluations'}
            </li>
            <li>
              {locale === 'ar'
                ? 'استخدام روبوتات أو برامج آلية'
                : 'Utiliser des bots ou des scripts automatisés'}
            </li>
            <li>
              {locale === 'ar'
                ? 'استخراج أو نسخ المحتوى بشكل جماعي'
                : 'Extraire ou copier du contenu en masse'}
            </li>
            <li>
              {locale === 'ar'
                ? 'نشر روابط تابعة دون إفصاح'
                : "Publier des liens d'affiliation sans divulgation"}
            </li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '5. المحتوى' : '5. Contenu'}
          </h2>
          <h3 className="text-xl font-semibold mb-3">
            {locale === 'ar' ? 'محتوى المستخدم' : 'Contenu Utilisateur'}
          </h3>
          <p className="mb-4">
            {locale === 'ar'
              ? 'أنت تحتفظ بملكية المحتوى الذي تنشره. ومع ذلك، فإنك تمنحنا ترخيصًا عالميًا وغير حصري لاستخدام وعرض وتوزيع المحتوى الخاص بك على المنصة.'
              : 'Vous conservez la propriété du contenu que vous publiez. Cependant, vous nous accordez une licence mondiale, non exclusive pour utiliser, afficher et distribuer votre contenu sur la plateforme.'}
          </p>

          <h3 className="text-xl font-semibold mb-3 mt-6">
            {locale === 'ar' ? 'الإشراف' : 'Modération'}
          </h3>
          <p className="mb-4">
            {locale === 'ar' ? 'نحتفظ بالحق في:' : 'Nous nous réservons le droit de :'}
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-2">
            <li>
              {locale === 'ar'
                ? 'مراجعة والموافقة على أو رفض أي محتوى'
                : "Réviser, approuver ou rejeter tout contenu"}
            </li>
            <li>
              {locale === 'ar'
                ? 'حذف المحتوى الذي ينتهك هذه الشروط'
                : 'Supprimer le contenu qui viole ces conditions'}
            </li>
            <li>
              {locale === 'ar'
                ? 'تعليق أو إنهاء الحسابات المخالفة'
                : 'Suspendre ou résilier les comptes en infraction'}
            </li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '6. الملكية الفكرية' : '6. Propriété Intellectuelle'}
          </h2>
          <p className="mb-4">
            {locale === 'ar'
              ? 'المنصة وجميع محتوياتها (باستثناء محتوى المستخدم) مملوكة لـ MaroDeals ومحمية بموجب قوانين حقوق الطبع والنشر والعلامات التجارية.'
              : 'La plateforme et tout son contenu (à l\'exception du contenu utilisateur) sont la propriété de MaroDeals et sont protégés par les lois sur le droit d\'auteur et les marques.'}
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '7. إخلاء المسؤولية' : '7. Disclaimer'}
          </h2>
          <p className="mb-4">
            {locale === 'ar'
              ? 'يتم توفير الخدمة "كما هي" دون أي ضمانات. لا نضمن:'
              : 'Le service est fourni "tel quel" sans garanties. Nous ne garantissons pas :'}
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-2">
            <li>
              {locale === 'ar'
                ? 'دقة أو موثوقية الصفقات المنشورة'
                : "L'exactitude ou la fiabilité des deals publiés"}
            </li>
            <li>
              {locale === 'ar'
                ? 'توفر المنتجات أو صحة الأسعار'
                : 'La disponibilité des produits ou la validité des prix'}
            </li>
            <li>
              {locale === 'ar'
                ? 'خدمة دون انقطاع أو خالية من الأخطاء'
                : 'Un service ininterrompu ou exempt d\'erreurs'}
            </li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '8. حدود المسؤولية' : '8. Limitation de Responsabilité'}
          </h2>
          <p className="mb-4">
            {locale === 'ar'
              ? 'لن يكون MaroDeals مسؤولاً عن أي أضرار مباشرة أو غير مباشرة أو عرضية أو خاصة أو تبعية ناتجة عن استخدامك للخدمة.'
              : "MaroDeals ne sera pas responsable des dommages directs, indirects, accessoires, spéciaux ou consécutifs résultant de votre utilisation du service."}
          </p>
          <p className="mb-4">
            {locale === 'ar'
              ? 'أنت مسؤول بالكامل عن المعاملات التي تجريها مع التجار.'
              : 'Vous êtes entièrement responsable des transactions que vous effectuez avec les marchands.'}
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '9. الروابط إلى مواقع خارجية' : '9. Liens vers des Sites Tiers'}
          </h2>
          <p className="mb-4">
            {locale === 'ar'
              ? 'قد تحتوي المنصة على روابط لمواقع خارجية. نحن لسنا مسؤولين عن محتوى أو ممارسات الخصوصية لهذه المواقع.'
              : "La plateforme peut contenir des liens vers des sites tiers. Nous ne sommes pas responsables du contenu ou des pratiques de confidentialité de ces sites."}
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '10. الإنهاء' : '10. Résiliation'}
          </h2>
          <p className="mb-4">
            {locale === 'ar'
              ? 'نحتفظ بالحق في تعليق أو إنهاء حسابك في أي وقت لأي سبب، بما في ذلك انتهاك هذه الشروط.'
              : "Nous nous réservons le droit de suspendre ou de résilier votre compte à tout moment pour quelque raison que ce soit, y compris la violation de ces conditions."}
          </p>
          <p className="mb-4">
            {locale === 'ar'
              ? 'يمكنك إغلاق حسابك في أي وقت عن طريق الاتصال بنا.'
              : 'Vous pouvez fermer votre compte à tout moment en nous contactant.'}
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '11. القانون المعمول به' : '11. Loi Applicable'}
          </h2>
          <p className="mb-4">
            {locale === 'ar'
              ? 'تخضع هذه الشروط لقوانين المملكة المغربية.'
              : 'Ces conditions sont régies par les lois du Royaume du Maroc.'}
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '12. التغييرات' : '12. Modifications'}
          </h2>
          <p className="mb-4">
            {locale === 'ar'
              ? 'نحتفظ بالحق في تحديث هذه الشروط في أي وقت. سيتم نشر التغييرات على هذه الصفحة مع تاريخ "آخر تحديث" محدث.'
              : 'Nous nous réservons le droit de modifier ces conditions à tout moment. Les modifications seront publiées sur cette page avec une date de "dernière mise à jour" actualisée.'}
          </p>
          <p className="mb-4">
            {locale === 'ar'
              ? 'استمرارك في استخدام الخدمة بعد التغييرات يشكل قبولك للشروط الجديدة.'
              : "Votre utilisation continue du service après les modifications constitue votre acceptation des nouvelles conditions."}
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            {locale === 'ar' ? '13. الاتصال' : '13. Contact'}
          </h2>
          <p className="mb-4">
            {locale === 'ar'
              ? 'لأي أسئلة حول هذه الشروط، اتصل بنا:'
              : 'Pour toute question concernant ces conditions, contactez-nous :'}
          </p>
          <ul className="list-none mb-4 space-y-2">
            <li>
              <strong>{locale === 'ar' ? 'البريد الإلكتروني:' : 'Email :'}</strong>{' '}
              legal@marodeals.ma
            </li>
            <li>
              <strong>{locale === 'ar' ? 'الموقع:' : 'Site :'}</strong>{' '}
              marodeals.ma
            </li>
          </ul>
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

