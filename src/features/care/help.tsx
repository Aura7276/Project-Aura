"use client";
import { useState } from "react";
import Link from "next/link";
import { Search, ArrowUpRight } from "lucide-react";
import "./care.css";
const topics = [
  [
    "Account access",
    "I can’t sign in",
    "Check the address you registered with. If you use a password, request a fresh reset link. Never send your password or authenticator code to support.",
    "Reset password",
    "/forgot-password",
  ],
  [
    "Verification",
    "What does a verification badge cover?",
    "Each badge confirms a specific check. Social account ownership doesn’t establish audience quality. Review your checks or reply to an information request.",
    "Trust Centre",
    "/trust",
  ],
  [
    "Social connections",
    "How do I stop syncing a social account?",
    "Open Sharing & access, find the connection and choose Disconnect. Check profile visibility separately.",
    "Privacy Centre",
    "/privacy-centre",
  ],
  [
    "AI tools",
    "How do I turn off AI processing?",
    "Withdraw Creator or Brand AI permission in Preferences. Manual drafts remain available. Clear saved personalization separately in Sharing & access.",
    "Privacy Centre",
    "/privacy-centre",
  ],
  [
    "Campaigns",
    "A Brand asked me for a deposit",
    "Don’t send money to get work. Save your conversation and report the request with the campaign reference.",
    "Report a concern",
    "/trust",
  ],
  [
    "Billing",
    "Where can I check my plan?",
    "Select the relevant workspace to inspect its plan, recorded usage and available history.",
    "Plans & usage",
    "/billing",
  ],
  [
    "Privacy",
    "Can I get a copy of my information?",
    "Download a personal summary under Data rights or request additional records.",
    "Privacy Centre",
    "/privacy-centre",
  ],
  [
    "Security",
    "I think someone accessed my account",
    "Secure your email first. Review your sign-ins, change your password and check your authenticator. Send a security ticket if you need help.",
    "Account security",
    "/security",
  ],
  [
    "Technical issues",
    "What should I include in a ticket?",
    "Include the affected page, approximate time and steps that led to the issue. Omit passwords, private links and customer details.",
    "My requests",
    "/account/support",
  ],
];
export function Help() {
  const [query, set] = useState("");
  const rows = topics.filter((row) =>
    row
      .slice(0, 3)
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <section className="care care-help">
      <div className="care-line">
        <h1>How can we help?</h1>
        <Link className="care-btn" href="/account/support">
          My requests <ArrowUpRight size={16} />
        </Link>
      </div>
      <label className="care-search">
        <Search size={19} />
        <input
          type="search"
          value={query}
          onChange={(e) => set(e.target.value)}
          placeholder="Search account, billing, privacy…"
          aria-label="Search help"
        />
      </label>
      {rows.map(([group, title, body, link, path]) => (
        <details key={group}>
          <summary>
            <small>{group}</small>
            {title}
          </summary>
          <p>{body}</p>
          <Link className="care-link" href={path}>
            {link} →
          </Link>
        </details>
      ))}
      {!rows.length && (
        <p role="status">
          No matching articles. Try another search or contact support.
        </p>
      )}
      <div className="care-tools">
        {[
          ["Create an account", "/register"],
          ["Privacy", "/privacy"],
          ["FAQs", "/faq"],
          ["Contact support", "/contact"],
          ["Resources", "/resources"],
        ].map(([name, path]) => (
          <Link href={path} key={path}>
            {name}
          </Link>
        ))}
      </div>
    </section>
  );
}
