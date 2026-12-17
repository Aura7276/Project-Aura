"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Flag,
  Handshake,
  LayoutDashboard,
  LineChart,
  Settings2,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import "./brand-dashboard.css";
import { brandSections } from "./model";
export type BrandSection = (typeof brandSections)[number];
export function BrandFrame({
  workspace,
  current,
  preview = false,
  open = 0,
  onSection,
  children,
}: {
  workspace: { id: string; name: string };
  current: BrandSection | "Discover" | "Finance";
  preview?: boolean;
  open?: number;
  onSection?: (s: BrandSection) => void;
  children: ReactNode;
}) {
  const base = preview
    ? "/dev/brand-dashboard"
    : "/brand/workspaces/" + workspace.id;
  const finance = preview ? "/dev/brand-finance" : base + "/finance";
  const icons = [LayoutDashboard, Flag, LineChart, Handshake, Settings2];
  return (
    <div className="bh">
      <aside className="bh-sidebar">
        <Link href={base} className="bh-logo">
          aura<span>Brand Studio</span>
        </Link>
        <Link href="/workspaces" className="bh-workspace">
          <span className="bh-monogram">{workspace.name.slice(0, 1)}</span>
          <span>
            <strong>{workspace.name}</strong>
            <small>Brand workspace</small>
          </span>
          <ChevronDown size={13} />
        </Link>
        <nav aria-label="Brand workspace">
          {brandSections.map((s, i) => {
            const Icon = icons[i];
            return (
              <div key={s}>
                {onSection ? (
                  <button
                    aria-current={current === s ? "page" : undefined}
                    onClick={() => onSection(s)}
                  >
                    <Icon size={17} />
                    {s}
                    {s === "Priorities" && open > 0 && <small>{open}</small>}
                  </button>
                ) : (
                  <Link href={base + "?section=" + s} className="bh-nav-link">
                    <Icon size={17} />
                    {s}
                  </Link>
                )}
                {s === "Home" && (
                  <Link
                    href={finance}
                    className="bh-nav-link"
                    aria-current={current === "Finance" ? "page" : undefined}
                  >
                    <Wallet size={17} />
                    Finance
                  </Link>
                )}
              </div>
            );
          })}
        </nav>
        {!preview && (
          <nav className="bh-business" aria-label="Business">
            <Link href={"/brand?w=" + workspace.id}>Setup</Link>
            <Link href={"/billing?w=" + workspace.id}>Plan &amp; usage</Link>
            <Link href={"/trust?w=" + workspace.id}>Trust Centre</Link>
            <Link href="/privacy-centre">Privacy &amp; support</Link>
            <Link href={"/brand/campaigns?w=" + workspace.id}>Campaigns</Link>
            <Link href={"/brand/inbox?w=" + workspace.id}>Inbox</Link>
            <Link href={"/notifications?w=" + workspace.id}>Notifications</Link>
            <Link href={"/team?w=" + workspace.id}>Team access</Link>
            <Link href={"/brand/content?w=" + workspace.id}>Content</Link>
            <Link href={"/brand/agencies?w=" + workspace.id}>
              Agency access
            </Link>
            <Link href={"/brand/assistant?w=" + workspace.id}>Assistant</Link>
            <Link href={"/brand/verification?w=" + workspace.id}>
              Verification
            </Link>
          </nav>
        )}
        <div className="bh-sidebar-bottom">
          <div className="bh-guide">
            <BookOpen />
            <h3>
              A little direction
              <br />
              goes a long way.
            </h3>
            <Link href="/resources">
              Explore Brand resources
              <ArrowUpRight size={14} />
            </Link>
          </div>
          <Link href="/workspaces">
            <Settings2 size={16} />
            Manage workspaces
          </Link>
        </div>
      </aside>
      <div className="bh-body">
        <header className="bh-top">
          <span>
            Workspace
            <ChevronRight size={12} />
            <strong>{current}</strong>
          </span>
          <div>
            <ShieldCheck size={14} />
            <span>Private by default</span>
            <Link
              href="/workspaces"
              aria-label="Switch workspace"
              className="bh-avatar"
            >
              {workspace.name.slice(0, 1)}
            </Link>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
