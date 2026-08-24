import Image from "next/image";

/*
 * Faithful recreation of design/fiq-13-design-language.dc.html — the design
 * rationale page. Values are verbatim from the prototype source (inline, not
 * tokens, on purpose: this page documents the tokens; the app consumes them).
 * Parity gate: serve design/ and compare side by side at 1440x900.
 */

export const metadata = { title: "FluidityIQ — Design language" };

const oswald = "var(--font-oswald)";
const mono = "var(--font-source-code-pro)";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontFamily: oswald,
        fontSize: 11,
        letterSpacing: "0.16em",
        textTransform: "uppercase",
        color: "#1D7FB0",
        marginBottom: 8,
      }}
    >
      {children}
    </div>
  );
}

function Micro({
  children,
  marginBottom = 10,
}: {
  children: React.ReactNode;
  marginBottom?: number;
}) {
  return (
    <div
      style={{
        fontFamily: oswald,
        fontSize: 10,
        letterSpacing: "0.16em",
        textTransform: "uppercase",
        color: "#8296AE",
        marginBottom,
      }}
    >
      {children}
    </div>
  );
}

function Mono({
  children,
  size = 12,
}: {
  children: React.ReactNode;
  size?: number;
}) {
  return (
    <span style={{ fontFamily: mono, fontSize: size }}>{children}</span>
  );
}

type Row = {
  role: string;
  today: React.ReactNode;
  redesign: React.ReactNode;
};

function DeltaTable({ firstHeader, rows }: { firstHeader: string; rows: Row[] }) {
  const th: React.CSSProperties = {
    padding: "10px 14px",
    fontWeight: 700,
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
  };
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #E3EAF2",
        borderRadius: 12,
        overflow: "hidden",
      }}
    >
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr
            style={{
              background: "#F8FAFD",
              borderBottom: "1px solid #E3EAF2",
              textAlign: "left",
              color: "#6B7C95",
            }}
          >
            <th style={th}>{firstHeader}</th>
            <th style={th}>Today</th>
            <th style={th}>Redesign</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={r.role}
              style={
                i < rows.length - 1
                  ? { borderBottom: "1px solid #F0F4F9" }
                  : undefined
              }
            >
              <td style={{ padding: "10px 14px", fontWeight: 600 }}>{r.role}</td>
              <td style={{ padding: "10px 14px", color: "#6B7C95" }}>{r.today}</td>
              <td style={{ padding: "10px 14px" }}>{r.redesign}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CardBox({
  children,
  padding = 18,
}: {
  children: React.ReactNode;
  padding?: number;
}) {
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #E3EAF2",
        borderRadius: 12,
        padding,
      }}
    >
      {children}
    </div>
  );
}

function Swatch({
  color,
  name,
  code,
  bordered,
  isNew,
}: {
  color: string;
  name: string;
  code: string;
  bordered?: boolean;
  isNew?: boolean;
}) {
  return (
    <div
      style={{
        border: "1px solid #E3EAF2",
        borderRadius: 10,
        overflow: "hidden",
        background: "#fff",
      }}
    >
      <div
        style={{
          height: 56,
          background: color,
          borderBottom: bordered ? "1px solid #E3EAF2" : undefined,
        }}
      />
      <div style={{ padding: "8px 10px" }}>
        <div style={{ fontSize: 12, fontWeight: 700 }}>
          {name} {isNew && <span style={{ color: "#2E9E63" }}>new</span>}
        </div>
        <div style={{ fontFamily: mono, fontSize: 11, color: "#6B7C95" }}>
          {code}
        </div>
      </div>
    </div>
  );
}

function ScoreBucket({ pct, filled, label }: { pct: string; filled: number; label: string }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
      <span style={{ fontFamily: mono, fontSize: 13, fontWeight: 600 }}>{pct}</span>
      <span style={{ display: "inline-flex", gap: 2, alignItems: "flex-end" }}>
        {[6, 9, 12, 15].map((h, i) => (
          <span
            key={h}
            style={{
              width: 5,
              height: h,
              borderRadius: 2,
              background: i < filled ? "#1D7FB0" : "#D7E1EC",
            }}
          />
        ))}
      </span>
      <span
        style={{
          fontFamily: oswald,
          fontSize: 10,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: "#6B7C95",
        }}
      >
        {label}
      </span>
    </span>
  );
}

function TypeChip({
  label,
  border,
  bg,
  color,
}: {
  label: string;
  border: string;
  bg: string;
  color: string;
}) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        borderRadius: 999,
        border: `1px solid ${border}`,
        background: bg,
        color,
        padding: "2px 10px",
        fontSize: 12,
        fontWeight: 600,
      }}
    >
      {label}
    </span>
  );
}

export default function DesignLanguagePage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#F4F7FA",
        color: "#14243D",
        /* Prototype inherits UA default line-height; undo preflight's 1.5 */
        lineHeight: "normal",
      }}
    >
      {/* Dark header band */}
      <div style={{ background: "#0F1C33", color: "#DCE8F7", padding: "40px 40px 36px 40px" }}>
        <div style={{ maxWidth: 1080, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <Image
              src="/fiq-logo-icon-small.png"
              alt="FluidityIQ"
              width={30}
              height={30}
              style={{ objectFit: "contain" }}
            />
            <Image
              src="/fiq-logo.png"
              alt="FluidityIQ"
              width={82}
              height={21}
              style={{ height: 21, width: "auto", objectFit: "contain" }}
            />
            <span
              style={{
                marginLeft: 8,
                border: "1px solid rgba(150,245,241,0.35)",
                background: "rgba(150,245,241,0.1)",
                color: "#96F5F1",
                borderRadius: 8,
                padding: "3px 11px",
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: "0.06em",
              }}
            >
              13 · DESIGN LANGUAGE
            </span>
            <span style={{ flex: 1 }} />
            <a href="#" className="hover:text-white" style={{ color: "#8FA5C4", fontSize: 13 }}>
              ← All screens
            </a>
          </div>
          <h1
            style={{
              margin: "20px 0 0 0",
              fontSize: 30,
              fontWeight: 800,
              color: "#fff",
              letterSpacing: "-0.01em",
              maxWidth: 760,
            }}
          >
            Type, color, and spacing — what changes, and why.
          </h1>
          <p
            style={{
              margin: "10px 0 0 0",
              fontSize: 14.5,
              color: "#9FB2CC",
              lineHeight: 1.65,
              maxWidth: 760,
            }}
          >
            Every value below is old → new, read from{" "}
            <span style={{ fontFamily: mono, fontSize: 12.5, color: "#C9D9EE" }}>globals.css</span>,{" "}
            <span style={{ fontFamily: mono, fontSize: 12.5, color: "#C9D9EE" }}>
              tailwind.config.ts
            </span>{" "}
            and the component classes. Nothing here invents a brand — it redeploys the existing FIQ
            token set with a density and contrast discipline. The Tailwind/ShadCN mapping at the
            bottom is copy-pasteable for Claude Code.
          </p>
        </div>
      </div>

      <div
        style={{
          maxWidth: 1080,
          margin: "0 auto",
          padding: "36px 40px 90px 40px",
          display: "flex",
          flexDirection: "column",
          gap: 44,
        }}
      >
        {/* 01 */}
        <section>
          <SectionLabel>01 · The three problems this fixes</SectionLabel>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
            <CardBox>
              <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 6 }}>
                Chrome eats the work area
              </div>
              <p style={{ margin: 0, fontSize: 13.5, color: "#6B7C95", lineHeight: 1.6 }}>
                The 96px two-row header + per-page toolbars leave a 1080p screen ~810px for a
                10-column patent table. The 56px bar + rail returns ~150px of vertical space to
                every results view.
              </p>
            </CardBox>
            <CardBox>
              <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 6 }}>
                One weight of everything
              </div>
              <p style={{ margin: 0, fontSize: 13.5, color: "#6B7C95", lineHeight: 1.6 }}>
                Today&apos;s UI sets nearly all text at 14–16px medium. Titles, labels, metadata and
                values compete. The new scale separates roles: Oswald micro-labels, Urbanist
                content, mono data.
              </p>
            </CardBox>
            <CardBox>
              <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 6 }}>
                Brand blue fails on white
              </div>
              <p style={{ margin: 0, fontSize: 13.5, color: "#6B7C95", lineHeight: 1.6 }}>
                #46C0EC on white is 2.1:1 — every primary button and filled badge fails WCAG AA
                today. Navy becomes the action color; the blue becomes state: focus, selection,
                active.
              </p>
            </CardBox>
          </div>
        </section>

        {/* 02 */}
        <section>
          <SectionLabel>02 · Typography</SectionLabel>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.15fr 1fr",
              gap: 20,
              alignItems: "start",
            }}
          >
            <DeltaTable
              firstHeader="Role"
              rows={[
                {
                  role: "Page title",
                  today: "20px / 600",
                  redesign: (
                    <>
                      <b>21–24px / 800</b>, tracking −1%
                    </>
                  ),
                },
                {
                  role: "Card / row title",
                  today: "16px / 500, +1.5% tracking",
                  redesign: (
                    <>
                      <b>14.5–15px / 700</b>, normal tracking
                    </>
                  ),
                },
                {
                  role: "Body / cell text",
                  today: "14–16px / 400",
                  redesign: (
                    <>
                      <b>13–13.5px / 400–500</b>, 1.5–1.65 leading
                    </>
                  ),
                },
                {
                  role: "Section label",
                  today: "14px UPPERCASE Urbanist, navy",
                  redesign: (
                    <>
                      <b>Oswald 10–11px</b>, +14–16% tracking, slate
                    </>
                  ),
                },
                {
                  role: "Patent IDs, dates, scores",
                  today: "mono only in the grid id column",
                  redesign: (
                    <>
                      <b>Source Code Pro everywhere data appears</b> — ids, dates, counts, %
                    </>
                  ),
                },
                {
                  role: "Stat numerals",
                  today: "22–30px Urbanist 700",
                  redesign: (
                    <>
                      <b>Oswald 500</b> or mono, tabular
                    </>
                  ),
                },
                {
                  role: "Floors",
                  today: "9px seed-thumb ids exist",
                  redesign: (
                    <>
                      <b>11px minimum</b> anywhere; 12px for interactive text
                    </>
                  ),
                },
              ]}
            />
            <div
              style={{
                background: "#fff",
                border: "1px solid #E3EAF2",
                borderRadius: 12,
                padding: 22,
                display: "flex",
                flexDirection: "column",
                gap: 16,
              }}
            >
              <div>
                <Micro marginBottom={6}>Specimen — the working trio</Micro>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    letterSpacing: "-0.01em",
                    lineHeight: 1.2,
                  }}
                >
                  Urbanist carries the interface
                </div>
                <div
                  style={{
                    fontFamily: oswald,
                    fontSize: 11,
                    letterSpacing: "0.16em",
                    textTransform: "uppercase",
                    color: "#6B7C95",
                    marginTop: 8,
                  }}
                >
                  Oswald marks structure — labels &amp; numerals
                </div>
                <div
                  style={{ fontFamily: mono, fontSize: 13, color: "#14243D", marginTop: 8 }}
                >
                  US-11296550-B2 · 2021-09-03 · <b>92%</b> — Source Code Pro is data
                </div>
              </div>
              <div style={{ borderTop: "1px solid #F0F4F9", paddingTop: 14 }}>
                <Micro marginBottom={8}>Why</Micro>
                <p style={{ margin: 0, fontSize: 13, color: "#6B7C95", lineHeight: 1.65 }}>
                  All three families already ship in <Mono>fonts.ts</Mono> — Oswald is loaded today
                  and used almost nowhere. Giving each family one job creates hierarchy without
                  adding a single font download. Mono for data makes ids scannable and aligns
                  digits in columns.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 03 */}
        <section>
          <SectionLabel>03 · Color</SectionLabel>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(6,1fr)",
              gap: 10,
              marginBottom: 16,
            }}
          >
            <Swatch color="#0F1C33" name="Rail navy" code="#0F1C33" isNew />
            <Swatch color="#1B3150" name="Ink / action" code="#1B3150 · primary-6" />
            <Swatch color="#24397A" name="Navy" code="#24397A · primary-5" />
            <Swatch color="#46C0EC" name="Brand blue" code="#46C0EC · primary-4" />
            <Swatch color="#96F5F1" name="Aqua" code="#96F5F1 · secondary-1" />
            <Swatch color="#F4F7FA" name="Canvas" code="#F4F7FA" bordered />
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 20,
              alignItems: "start",
            }}
          >
            <DeltaTable
              firstHeader="Surface / role"
              rows={[
                {
                  role: "App chrome",
                  today: "96px header #374050 (tertiary-1)",
                  redesign: (
                    <>
                      <b>White 56px bar + #0F1C33 rail</b>; tertiary-1 retired
                    </>
                  ),
                },
                {
                  role: "Primary button",
                  today: "#46C0EC fill, white text (2.1:1 ✗)",
                  redesign: (
                    <>
                      <b>#1B3150 fill, white text (12.6:1 ✓)</b>
                    </>
                  ),
                },
                {
                  role: "Brand blue #46C0EC",
                  today: "buttons, badges, links, fills",
                  redesign: (
                    <>
                      <b>State only</b>: focus rings, active tab, selection, progress
                    </>
                  ),
                },
                {
                  role: "Links / interactive text",
                  today: "#46C0EC (2.1:1 ✗)",
                  redesign: (
                    <>
                      <b>#1D7FB0</b> (4.6:1 ✓) — darkened blue, same hue
                    </>
                  ),
                },
                {
                  role: "Canvas",
                  today: "bg-slate-50 #F8FAFC",
                  redesign: (
                    <>
                      <b>#F4F7FA</b> — one step cooler, cards separate without shadows
                    </>
                  ),
                },
                {
                  role: "Hairlines",
                  today: "#E2E8F0 + drop shadows",
                  redesign: (
                    <>
                      <b>#E3EAF2 borders</b>; shadows only on overlays
                    </>
                  ),
                },
                {
                  role: "Aqua #96F5F1",
                  today: "unused in app UI",
                  redesign: (
                    <>
                      <b>Dark-surface accent only</b> (rail highlights, overview chrome)
                    </>
                  ),
                },
              ]}
            />
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <CardBox>
                <Micro>Similarity — from traffic lights to buckets</Micro>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    marginBottom: 10,
                  }}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      borderRadius: 999,
                      padding: "4px 12px",
                      fontWeight: 600,
                      fontSize: 13,
                      background: "#BBF7D0",
                      color: "#052E16",
                    }}
                  >
                    high ↗
                  </span>
                  <span style={{ color: "#8296AE" }}>→</span>
                  <ScoreBucket pct="92%" filled={4} label="High" />
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    marginBottom: 12,
                  }}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      borderRadius: 999,
                      padding: "4px 12px",
                      fontWeight: 600,
                      fontSize: 13,
                      background: "#FEF08A",
                      color: "#422006",
                    }}
                  >
                    medium —
                  </span>
                  <span style={{ color: "#8296AE" }}>→</span>
                  <ScoreBucket pct="61%" filled={2} label="Med" />
                </div>
                <p style={{ margin: 0, fontSize: 12.5, color: "#6B7C95", lineHeight: 1.6 }}>
                  The exact score was always in the payload — surfacing it adds precision; the
                  4-step bar keeps glanceability; a single hue ramp survives color-blindness and
                  print. Red/green pills stay ONLY for legal status, where they mean something.
                </p>
              </CardBox>
              <CardBox>
                <Micro>Search-type colors — kept</Micro>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <TypeChip label="Utility" border="#BFDBFE" bg="#EFF6FF" color="#1D4ED8" />
                  <TypeChip label="Design" border="#DDD6FE" bg="#F5F3FF" color="#6D28D9" />
                  <TypeChip label="Portfolio" border="#A7F3D0" bg="#ECFDF5" color="#047857" />
                </div>
                <p
                  style={{
                    margin: "10px 0 0 0",
                    fontSize: 12.5,
                    color: "#6B7C95",
                    lineHeight: 1.6,
                  }}
                >
                  Blue/violet/emerald type badges are learned vocabulary — unchanged, reused as the
                  rail&apos;s search-type icons.
                </p>
              </CardBox>
            </div>
          </div>
        </section>

        {/* 04 */}
        <section>
          <SectionLabel>04 · Shape, depth &amp; spacing</SectionLabel>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 20,
              alignItems: "start",
            }}
          >
            <DeltaTable
              firstHeader="Property"
              rows={[
                {
                  role: "Buttons",
                  today: "fully round (999px), h-40",
                  redesign: (
                    <>
                      <b>8–10px radius</b>, h-34 (dense) / h-38 / h-42 (hero)
                    </>
                  ),
                },
                {
                  role: "Cards",
                  today: "16px radius (rounded-2xl) + shadow-sm + tinted header band",
                  redesign: (
                    <>
                      <b>10–12px radius, border only</b>, no header band
                    </>
                  ),
                },
                {
                  role: "--radius token",
                  today: "0.825rem (13.2px)",
                  redesign: (
                    <>
                      <b>0.625rem (10px)</b>; chips/pills keep 999px
                    </>
                  ),
                },
                {
                  role: "Shadows",
                  today: "drop-shadow on header, hover shadow-lg on every card",
                  redesign: (
                    <>
                      <b>Overlays only</b> (menus, drawers, dialogs); rows highlight by bg tint
                    </>
                  ),
                },
                {
                  role: "Page padding",
                  today: "16px everywhere (p-4)",
                  redesign: (
                    <>
                      <b>20px workspace gutter</b>, 8px grid throughout
                    </>
                  ),
                },
                {
                  role: "List density",
                  today: "2-col cards, ~190px per library",
                  redesign: (
                    <>
                      <b>48–56px rows</b> — 4× more items per screen
                    </>
                  ),
                },
                {
                  role: "Table rows",
                  today: "~88px (thumbnail-driven)",
                  redesign: (
                    <>
                      <b>44px default</b>, 88px with thumbnails toggled on
                    </>
                  ),
                },
              ]}
            />
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <CardBox>
                <Micro marginBottom={12}>Button — before / after</Micro>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 18,
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ textAlign: "center" }}>
                    <button
                      style={{
                        height: 40,
                        padding: "0 20px",
                        borderRadius: 999,
                        border: "none",
                        background: "#46C0EC",
                        color: "#fff",
                        fontSize: 14,
                        fontWeight: 500,
                      }}
                    >
                      New Search
                    </button>
                    <div style={{ fontSize: 11, color: "#8296AE", marginTop: 6 }}>
                      today · 2.1:1 ✗
                    </div>
                  </div>
                  <span style={{ color: "#8296AE" }}>→</span>
                  <div style={{ textAlign: "center" }}>
                    <button
                      style={{
                        height: 38,
                        padding: "0 16px",
                        borderRadius: 9,
                        border: "none",
                        background: "#1B3150",
                        color: "#fff",
                        fontSize: 13.5,
                        fontWeight: 700,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 7,
                      }}
                    >
                      New search
                      <span
                        style={{
                          fontFamily: mono,
                          fontSize: 11,
                          background: "rgba(255,255,255,0.16)",
                          borderRadius: 5,
                          padding: "1px 6px",
                        }}
                      >
                        N
                      </span>
                    </button>
                    <div style={{ fontSize: 11, color: "#8296AE", marginTop: 6 }}>
                      redesign · 12.6:1 ✓
                    </div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <button
                      style={{
                        height: 38,
                        padding: "0 16px",
                        borderRadius: 9,
                        border: "1px solid #D7E1EC",
                        background: "#fff",
                        color: "#14243D",
                        fontSize: 13.5,
                        fontWeight: 600,
                      }}
                    >
                      Secondary
                    </button>
                    <div style={{ fontSize: 11, color: "#8296AE", marginTop: 6 }}>outline</div>
                  </div>
                </div>
                <p
                  style={{
                    margin: "12px 0 0 0",
                    fontSize: 12.5,
                    color: "#6B7C95",
                    lineHeight: 1.6,
                  }}
                >
                  Pill buttons read as marketing chrome and waste horizontal space beside 10-column
                  tables. Rectangular buttons pack into toolbars; the full round stays for chips,
                  filters and avatars, where it means &quot;token, not action&quot;.
                </p>
              </CardBox>
              <CardBox>
                <Micro marginBottom={12}>Card — before / after</Micro>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <div
                      style={{
                        border: "1px solid #E2E8F0",
                        borderRadius: 16,
                        boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                        overflow: "hidden",
                        background: "#fff",
                      }}
                    >
                      <div
                        style={{
                          background: "rgba(226,232,240,0.5)",
                          padding: "6px 12px",
                          fontSize: 13,
                          fontWeight: 500,
                        }}
                      >
                        Library name
                      </div>
                      <div style={{ padding: 12, fontSize: 12, color: "#6B7C95" }}>
                        Header band + shadow + 16px radius
                      </div>
                    </div>
                    <div style={{ fontSize: 11, color: "#8296AE", marginTop: 6 }}>today</div>
                  </div>
                  <div>
                    <div
                      style={{
                        border: "1px solid #E3EAF2",
                        borderRadius: 10,
                        background: "#fff",
                        padding: 12,
                      }}
                    >
                      <div style={{ fontSize: 13, fontWeight: 700 }}>Library name</div>
                      <div style={{ fontSize: 12, color: "#6B7C95", marginTop: 2 }}>
                        Flat, border-delimited, 10px radius
                      </div>
                    </div>
                    <div style={{ fontSize: 11, color: "#8296AE", marginTop: 6 }}>redesign</div>
                  </div>
                </div>
              </CardBox>
            </div>
          </div>
        </section>

        {/* 05 */}
        <section>
          <SectionLabel>
            05 · Tailwind / ShadCN token mapping — paste into globals.css
          </SectionLabel>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 20,
              alignItems: "start",
            }}
          >
            <div
              style={{
                background: "#0F1C33",
                borderRadius: 12,
                padding: 20,
                overflowX: "auto",
              }}
            >
              <div
                style={{
                  fontFamily: oswald,
                  fontSize: 10,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "#5D7397",
                  marginBottom: 10,
                }}
              >
                Changed CSS variables (:root)
              </div>
              <pre
                style={{
                  margin: 0,
                  fontFamily: mono,
                  fontSize: 12,
                  lineHeight: 1.75,
                  color: "#C9D9EE",
                }}
              >
                {"--primary:        "}
                <span style={{ color: "#8FA5C4" }}>{"/* was 197 82% 60% */"}</span>{" "}
                <span style={{ color: "#96F5F1" }}>217 50% 21%</span>;{"\n"}
                {"--primary-foreground: 210 40% 98%;\n"}
                {"--accent:         "}
                <span style={{ color: "#8FA5C4" }}>{"/* NEW: brand blue as state */"}</span>{" "}
                <span style={{ color: "#96F5F1" }}>197 82% 60%</span>;{"\n"}
                {"--ring:           "}
                <span style={{ color: "#8FA5C4" }}>{"/* was 222 84% 5% */"}</span>{" "}
                <span style={{ color: "#96F5F1" }}>197 82% 60%</span>;{"\n"}
                {"--link:           "}
                <span style={{ color: "#8FA5C4" }}>{"/* NEW */"}</span>{" "}
                <span style={{ color: "#96F5F1" }}>200 72% 40%</span>;{" "}
                <span style={{ color: "#8FA5C4" }}>{"/* #1D7FB0 */"}</span>
                {"\n"}
                {"--background:     "}
                <span style={{ color: "#8FA5C4" }}>{"/* canvas */"}</span>{" "}
                <span style={{ color: "#96F5F1" }}>210 33% 97%</span>;{" "}
                <span style={{ color: "#8FA5C4" }}>{"/* #F4F7FA */"}</span>
                {"\n"}
                {"--border:         "}
                <span style={{ color: "#96F5F1" }}>213 33% 92%</span>;{" "}
                <span style={{ color: "#8FA5C4" }}>{"/* #E3EAF2 */"}</span>
                {"\n"}
                {"--radius:         "}
                <span style={{ color: "#8FA5C4" }}>{"/* was .825rem */"}</span>{" "}
                <span style={{ color: "#96F5F1" }}>0.625rem</span>;{"\n"}
                {"--sidebar-background: "}
                <span style={{ color: "#96F5F1" }}>217 55% 13%</span>;{" "}
                <span style={{ color: "#8FA5C4" }}>{"/* #0F1C33 */"}</span>
                {"\n"}
                {"--header-height:  "}
                <span style={{ color: "#8FA5C4" }}>{"/* was 6rem */"}</span>{" "}
                <span style={{ color: "#96F5F1" }}>3.5rem</span>;{"\n"}
                <span style={{ color: "#8FA5C4" }}>
                  {"/* retired: --fiq-tertiary-1 as header bg */"}
                </span>
              </pre>
            </div>
            <div
              style={{
                background: "#fff",
                border: "1px solid #E3EAF2",
                borderRadius: 12,
                padding: 20,
              }}
            >
              <Micro>Component-class deltas (for Claude Code)</Micro>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: 18,
                  fontSize: 13,
                  color: "#3D4F66",
                  lineHeight: 2,
                }}
              >
                <li>
                  <Mono>button.tsx</Mono> — <Mono>rounded-full → rounded-lg</Mono>; sizes
                  h-9/h-10/h-11 → h-8.5/h-9.5/h-10.5
                </li>
                <li>
                  <Mono>card.tsx</Mono> —{" "}
                  <Mono>rounded-2xl shadow-sm → rounded-[10px] shadow-none</Mono>
                </li>
                <li>
                  <Mono>info-card.tsx</Mono> — retire the slate header band; title moves inline
                </li>
                <li>
                  <Mono>badge.tsx</Mono> — default variant fill{" "}
                  <Mono>bg-primary → bg-slate-100 text-slate-700</Mono>; add <Mono>mono</Mono>{" "}
                  variant for counts
                </li>
                <li>
                  <Mono>status-pill.tsx</Mono> — similarity variants replaced by{" "}
                  <Mono>&lt;ScoreBucket score /&gt;</Mono> (mono % + 4-bar); keep for legal status
                </li>
                <li>
                  <Mono>top-bar.tsx + sub-nav*</Mono> — replaced by <Mono>app-rail.tsx</Mono> + 56px{" "}
                  <Mono>top-bar.tsx</Mono>
                </li>
                <li>
                  AG Grid theme — <Mono>themeQuartz.withParams</Mono>: rowHeight 44, headerHeight
                  36, fontFamily Urbanist, headers stay uppercase
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 06 */}
        <section>
          <SectionLabel>06 · Rules of thumb</SectionLabel>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 14 }}>
            <CardBox>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 14,
                  fontWeight: 800,
                  color: "#2E9E63",
                  marginBottom: 8,
                }}
              >
                Do
              </div>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: 18,
                  fontSize: 13,
                  color: "#3D4F66",
                  lineHeight: 1.95,
                }}
              >
                <li>Navy for actions, blue for state, aqua only on dark</li>
                <li>Mono for every id, date, count and percentage</li>
                <li>Oswald caps for section labels — 10–11px, wide tracking</li>
                <li>Borders to separate; shadows to float (menus, drawers)</li>
                <li>One accent moment per view (the gradient Refine CTA earns it)</li>
              </ul>
            </CardBox>
            <CardBox>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 14,
                  fontWeight: 800,
                  color: "#B4232A",
                  marginBottom: 8,
                }}
              >
                Don&apos;t
              </div>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: 18,
                  fontSize: 13,
                  color: "#3D4F66",
                  lineHeight: 1.95,
                }}
              >
                <li>White text on #46C0EC — anywhere, ever (2.1:1)</li>
                <li>Pill-shaped action buttons in toolbars</li>
                <li>Tinted card header bands (the old InfoCard pattern)</li>
                <li>Red/green for anything that isn&apos;t legal status or destructive</li>
                <li>Uppercase 14px Urbanist labels — that job moved to Oswald</li>
              </ul>
            </CardBox>
          </div>
        </section>

        <div
          style={{
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
            borderTop: "1px solid #E3EAF2",
            paddingTop: 24,
          }}
        >
          <a
            href="#"
            className="hover:bg-[#24397A]"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              height: 40,
              padding: "0 18px",
              borderRadius: 9,
              background: "#1B3150",
              color: "#fff",
              fontSize: 13.5,
              fontWeight: 700,
            }}
          >
            ← Before / after overview
          </a>
          <a
            href="#"
            className="hover:bg-[#F8FAFD]"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              height: 40,
              padding: "0 18px",
              borderRadius: 9,
              border: "1px solid #D7E1EC",
              background: "#fff",
              color: "#14243D",
              fontSize: 13.5,
              fontWeight: 600,
            }}
          >
            Open the clickable prototype
          </a>
        </div>
      </div>
    </div>
  );
}
