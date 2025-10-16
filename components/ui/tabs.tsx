"use client";

import * as React from "react";
import clsx from "clsx";

// ─────────────────────────────────────────────────────────────────────
// Tabs Components (Segmented Control Style)
// ─────────────────────────────────────────────────────────────────────

export function Tabs({ 
  value, 
  onValueChange, 
  children, 
  className 
}: {
  value: string;
  onValueChange: (v: string) => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div data-value={value} className={className}>
      {children}
    </div>
  );
}

export function TabsList({ 
  children, 
  className 
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div 
      className={clsx(
        "inline-flex items-center rounded-xl bg-surface p-1 border border-token",
        className
      )}
      role="tablist"
    >
      {children}
    </div>
  );
}

export function TabsTrigger({ 
  value, 
  current, 
  onClick, 
  children 
}: {
  value: string;
  current: string;
  onClick: (v: string) => void;
  children: React.ReactNode;
}) {
  const active = current === value;
  
  return (
    <button
      onClick={() => onClick(value)}
      role="tab"
      aria-selected={active}
      aria-controls={`panel-${value}`}
      className={clsx(
        "px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200",
        "focus:outline-none focus:ring-2 focus:ring-brand-gold focus:ring-offset-2 focus:ring-offset-[color:var(--surface)]",
        active
          ? "bg-card text-token shadow-soft"
          : "text-muted hover:bg-card hover:text-token"
      )}
    >
      {children}
    </button>
  );
}

export function TabsContent({ 
  when, 
  current, 
  children 
}: {
  when: string;
  current: string;
  children: React.ReactNode;
}) {
  if (current !== when) return null;
  
  return (
    <div 
      role="tabpanel"
      id={`panel-${when}`}
      className="mt-4"
    >
      {children}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Client Wrapper with Local State
// ─────────────────────────────────────────────────────────────────────

type TabItem = {
  value: string;
  label: string;
  content: React.ReactNode;
};

export function TabsWrapper({
  items,
  defaultValue,
  className,
}: {
  items: TabItem[];
  defaultValue?: string;
  className?: string;
}) {
  const [currentTab, setCurrentTab] = React.useState(
    defaultValue || items[0]?.value || ""
  );

  return (
    <Tabs value={currentTab} onValueChange={setCurrentTab} className={className}>
      <TabsList>
        {items.map((item) => (
          <TabsTrigger
            key={item.value}
            value={item.value}
            current={currentTab}
            onClick={setCurrentTab}
          >
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>

      {items.map((item) => (
        <TabsContent key={item.value} when={item.value} current={currentTab}>
          {item.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}