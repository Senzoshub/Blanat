"use client";

import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import DealsGrid from "@/components/deals/deals-grid";
import HotList from "@/components/sidebar/hot-list";

type Deal = any;

export default function HomeTabs({
  locale = "fr",
  items = [],
  hot = [],
}: {
  locale?: string;
  items?: Deal[];
  hot?: Deal[];
}) {
  const [tab, setTab] = useState<"hot"|"une"|"tendance"|"tous">("hot");

  return (
    <section className="mt-6">
      <div className="flex items-center justify-between mb-3">
        <div className="hidden xl:block w-80" />
        <Tabs value={tab} onValueChange={(v)=>setTab(v as any)} className="mx-auto">
          <TabsList>
            <TabsTrigger value="une" current={tab} onClick={setTab as any}>À la une</TabsTrigger>
            <TabsTrigger value="hot" current={tab} onClick={setTab as any}>Les + hot</TabsTrigger>
            <TabsTrigger value="tendance" current={tab} onClick={setTab as any}>Tendance</TabsTrigger>
            <TabsTrigger value="tous" current={tab} onClick={setTab as any}>Tous</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="hidden xl:block w-80 text-right text-sm text-white/60">Filtres</div>
      </div>

      {/* Grille + sidebar (client-side) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-9">
          <TabsContent when="hot" current={tab}>
            <DealsGrid items={hot} locale={locale} />
          </TabsContent>
          <TabsContent when="une" current={tab}>
            <DealsGrid items={items} locale={locale} />
          </TabsContent>
          <TabsContent when="tendance" current={tab}>
            <DealsGrid items={items} locale={locale} />
          </TabsContent>
          <TabsContent when="tous" current={tab}>
            <DealsGrid items={items} locale={locale} />
          </TabsContent>
        </div>
        <aside className="hidden xl:block xl:col-span-3">
          <HotList items={hot.slice(0,5)} />
        </aside>
      </div>
    </section>
  );
}

