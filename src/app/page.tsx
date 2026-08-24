import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/*
 * M0 token specimen — a temporary page proving the fiq-13 tokens, type system,
 * and restyled primitives. Replaced by the Libraries home in M3. Compare
 * against design/fiq-13-design-language.dc.html.
 */

const swatches = [
  { name: "background", hex: "#F4F7FA", className: "bg-background" },
  { name: "border", hex: "#E3EAF2", className: "bg-border" },
  { name: "primary", hex: "#1B3150", className: "bg-primary" },
  { name: "accent (state)", hex: "#46C0EC", className: "bg-accent" },
  { name: "link", hex: "#1D7FB0", className: "bg-link" },
  { name: "sidebar", hex: "#0F1C33", className: "bg-sidebar" },
];

function MicroLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-oswald text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
      {children}
    </div>
  );
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 space-y-8 p-8">
      <header className="flex items-center gap-3">
        <Image
          src="/fiq-logo-color.png"
          alt="FluidityIQ"
          width={40}
          height={40}
        />
        <div>
          <h1 className="text-2xl font-extrabold tracking-[-0.01em]">
            FluidityIQ
          </h1>
          <p className="text-[13px] text-muted-foreground">
            M0 scaffold — token specimen. Compare with
            design/fiq-13-design-language.dc.html. Replaced in M3.
          </p>
        </div>
      </header>

      <section className="space-y-3">
        <MicroLabel>Tokens</MicroLabel>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {swatches.map((s) => (
            <div key={s.name} className="space-y-1.5">
              <div
                className={`h-14 rounded-lg border border-border ${s.className}`}
              />
              <div className="text-[12px] font-bold">{s.name}</div>
              <div className="font-mono text-[11px] text-muted-foreground">
                {s.hex}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <MicroLabel>Type system</MicroLabel>
        <Card>
          <CardContent className="space-y-4">
            <div className="text-[24px] font-extrabold tracking-[-0.01em]">
              Urbanist page title 24/800
            </div>
            <div className="text-[15px] font-bold">
              Urbanist row title 15/700 — Hydrofoil Drive Systems
            </div>
            <div className="text-[13.5px]">
              Urbanist body 13.5 — every visual value is read from the .dc.html
              source, never the screenshots.
            </div>
            <div className="font-oswald text-[11px] uppercase tracking-[0.15em]">
              Oswald micro-label 11 / +15%
            </div>
            <div className="font-mono text-[13px] tabular-nums">
              Source Code Pro — US-11842315-B2 · 2026-08-24 · 1,284 · 97%
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-3">
        <MicroLabel>Buttons — 34 / 38 / 42, radius 10, chip stays a pill</MicroLabel>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">Dense 34</Button>
          <Button>Default 38</Button>
          <Button size="lg">Hero 42</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Delete</Button>
          <Button variant="chip">Chip variant</Button>
        </div>
      </section>

      <section className="space-y-3">
        <MicroLabel>Badges</MicroLabel>
        <div className="flex flex-wrap items-center gap-3">
          <Badge>Default slate</Badge>
          <Badge variant="count">1,284</Badge>
          <Badge variant="outline">Outline</Badge>
        </div>
      </section>

      <section className="space-y-3">
        <MicroLabel>Card — 10px radius, border only, no shadow</MicroLabel>
        <Card>
          <CardHeader>
            <CardTitle>Flat bordered card</CardTitle>
            <CardDescription>
              No header band, no hover shadow — rows highlight by background
              tint.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-[13.5px]">
            Links render in <a href="#top">#1D7FB0</a>; selection is #BDE9FA;
            focus rings are brand blue.
          </CardContent>
        </Card>
      </section>

      <section className="space-y-3">
        <MicroLabel>Rail surface — #0F1C33, well, cyan inset</MicroLabel>
        <div className="w-60 space-y-2 rounded-lg bg-sidebar p-3">
          <div className="font-oswald text-[10px] uppercase tracking-[0.16em] text-sidebar-foreground/60">
            Pinned
          </div>
          <div className="rounded-[11px] bg-sidebar-accent p-2 shadow-[inset_2px_0_0_0_var(--accent)]">
            <div className="text-[13px] font-semibold text-sidebar-accent-foreground">
              Hydrofoil Drive Systems
            </div>
            <div className="font-mono text-[11px] text-sidebar-foreground/70">
              20 searches
            </div>
          </div>
          <div className="px-2 text-[13px] text-sidebar-foreground">
            Marine Propulsion
          </div>
        </div>
      </section>
    </main>
  );
}
