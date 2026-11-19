import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import {
  MessageSquare,
  Bot,
  Zap,
  ShieldCheck,
  Users,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  Lock,
  Globe,
  Radio,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Wamic — AI WhatsApp CRM by AmicGen",
  description:
    "Enterprise AI WhatsApp CRM by AmicGen Inc. Unified shared team inbox, official Meta WhatsApp Cloud API integration, broadcast campaigns, and automated sales pipelines.",
  robots: {
    index: true,
    follow: true,
  },
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <Logo size="md" priority />
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">
              Features
            </a>
            <a href="#purpose" className="hover:text-foreground transition-colors">
              Application Purpose
            </a>
            <a href="#compliance" className="hover:text-foreground transition-colors">
              Google &amp; Safety Compliance
            </a>
            <Link href="/privacy" className="hover:text-foreground transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">
              Terms of Service
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                Sign in
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-muted/20 via-background to-background py-20 px-6 sm:py-28">
        <div className="mx-auto max-w-4xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Official Meta WhatsApp Cloud API &amp; Google Partner Ready</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl text-foreground">
            Scale Customer Conversations on WhatsApp with{" "}
            <span className="text-primary">Wamic CRM</span>
          </h1>

          <p className="mx-auto max-w-2xl text-lg text-muted-foreground sm:text-xl leading-relaxed">
            Wamic CRM by <strong>AmicGen Inc.</strong> is a high-performance Customer Relationship Management platform designed for modern businesses to manage customer support, automated marketing, and sales pipelines on WhatsApp.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link href="/signup">
              <Button size="lg" className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-8 text-base">
                <span>Start Free Trial</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="border-border text-foreground hover:bg-muted h-12 px-8 text-base">
                Sign in to Account
              </Button>
            </Link>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>Official WhatsApp Business API</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>Multi-Agent Shared Inbox</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>Enterprise Google OAuth 2.0 Security</span>
            </div>
          </div>
        </div>
      </section>

      {/* Dedicated Section: Application Purpose (Required by Google APIs Terms of Service) */}
      <section id="purpose" className="border-b border-border bg-card/40 py-16 px-6">
        <div className="mx-auto max-w-5xl space-y-8">
          <div className="text-center space-y-3">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Application Purpose &amp; Intended Use
            </h2>
            <p className="mx-auto max-w-2xl text-sm text-muted-foreground">
              A transparent overview of what Wamic CRM is built for, how it serves enterprise organizations, and the technologies it integrates with.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-6 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <MessageSquare className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">
                B2B Customer Support &amp; Messaging
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Wamic CRM connects directly with the Meta WhatsApp Cloud API so verified businesses can respond to inbound customer questions, assign chats to human support agents, and automate operational alerts (order confirmations, delivery updates, and appointment reminders).
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-6 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <BarChart3 className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">
                Sales Pipeline &amp; CRM Contact Management
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Organizations maintain customer records, tag contacts by lifecycle stages, track deals across Kanban pipelines, and monitor team response performance in a unified, multi-tenant workspace with strict data isolation.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-6 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Zap className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">
                Interactive Automation &amp; Flows
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Visual drag-and-drop conversational builders allow companies to configure keyword routing, automatic welcome replies, out-of-office notices, and interactive button menus in strict compliance with WhatsApp commerce rules.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-6 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Lock className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">
                Google Authentication &amp; Identity Verification
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                We integrate Google Sign-In via OAuth 2.0 strictly for user authentication. This provides account owners and team members with seamless, passwordless login to their Wamic CRM dashboards without accessing sensitive Google services.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Crucial Section: Google APIs Terms of Service & AI NCII Compliance Notice */}
      <section id="compliance" className="border-b border-border bg-muted/30 py-16 px-6">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="rounded-2xl border border-primary/30 bg-primary/5 p-8 space-y-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground">
                  Google APIs Terms of Service &amp; AI Safety Compliance
                </h3>
                <p className="text-xs text-primary font-medium">
                  Official Statement of Compliance by AmicGen Inc.
                </p>
              </div>
            </div>

            <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
              <p className="text-foreground font-medium">
                Wamic CRM strictly complies with the <strong>Google APIs Terms of Service</strong> and <strong>Google API Services User Data Policy</strong>.
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <strong className="text-foreground">Strict Prohibition of AI NCII:</strong> In compliance with Google safety requirements, Wamic CRM does <strong>NOT</strong> generate, process, host, facilitate, or distribute AI-generated non-consensual intimate imagery (AI NCII), sexually explicit material, child sexual abuse material (CSAM), or non-consensual personal media.
                </li>
                <li>
                  <strong className="text-foreground">Limited Google API Scope:</strong> Google APIs are utilized exclusively for identity authentication (<code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">openid</code>, <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">email</code>, <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">profile</code>). Wamic CRM never requests access to Google Drive, Gmail content, Google Photos, or user files.
                </li>
                <li>
                  <strong className="text-foreground">No Advertising or Data Selling:</strong> We do not sell user data to data brokers or third parties, nor do we use Google user data to serve targeted advertisements.
                </li>
                <li>
                  <strong className="text-foreground">Enterprise Security:</strong> All user sessions, tokens, and communications are encrypted in transit via TLS 1.3 and at rest with multi-tenant database Row Level Security.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features Overview */}
      <section id="features" className="py-16 px-6">
        <div className="mx-auto max-w-5xl space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Built for Modern Customer Operations
            </h2>
            <p className="mx-auto max-w-2xl text-sm text-muted-foreground">
              Everything your team needs to provide fast, reliable, and compliant customer service on WhatsApp.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-6 space-y-3">
              <Users className="h-6 w-6 text-primary" />
              <h3 className="font-semibold text-foreground">Shared Team Inbox</h3>
              <p className="text-xs text-muted-foreground">
                Multiple agents can respond to WhatsApp chats from a single business number with collision detection and agent assignment.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-6 space-y-3">
              <Radio className="h-6 w-6 text-primary" />
              <h3 className="font-semibold text-foreground">Verified Broadcasts</h3>
              <p className="text-xs text-muted-foreground">
                Send pre-approved WhatsApp template notifications to segmented customer lists with real-time delivery tracking.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-6 space-y-3">
              <Bot className="h-6 w-6 text-primary" />
              <h3 className="font-semibold text-foreground">AI Customer Support</h3>
              <p className="text-xs text-muted-foreground">
                Intelligent conversational assistant that answers customer FAQs 24/7 based on your approved business knowledge base.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-6 space-y-3">
              <BarChart3 className="h-6 w-6 text-primary" />
              <h3 className="font-semibold text-foreground">Visual Pipelines</h3>
              <p className="text-xs text-muted-foreground">
                Track leads and customer opportunities through customizable stages to keep your sales workflow organized.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-6 space-y-3">
              <ShieldCheck className="h-6 w-6 text-primary" />
              <h3 className="font-semibold text-foreground">Meta Cloud API Certified</h3>
              <p className="text-xs text-muted-foreground">
                Direct integration with Meta Cloud API infrastructure guarantees 99.9% message uptime and zero risk of unofficial account bans.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-6 space-y-3">
              <Globe className="h-6 w-6 text-primary" />
              <h3 className="font-semibold text-foreground">Multi-Language Ready</h3>
              <p className="text-xs text-muted-foreground">
                Fully localized in English, Spanish, Korean, and Portuguese with automatic timezone and currency formatting.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer Section */}
      <section className="border-t border-border bg-card/60 py-16 px-6 text-center">
        <div className="mx-auto max-w-3xl space-y-6">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl text-foreground">
            Ready to upgrade your WhatsApp communication?
          </h2>
          <p className="text-sm text-muted-foreground">
            Join growing businesses using Wamic CRM to deliver fast, verified customer support.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/signup">
              <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                Get Started Today
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="border-border">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Main Footer */}
      <footer className="mt-auto border-t border-border bg-background py-10 px-6">
        <div className="mx-auto max-w-6xl flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-muted-foreground">
          <div className="flex flex-col items-center md:items-start gap-2">
            <Logo size="sm" />
            <p className="text-xs">
              © {new Date().getFullYear()} AmicGen Inc. All rights reserved.
            </p>
            <p className="text-xs">
              Contact: <a href="mailto:amicgen.com@gmail.com" className="text-primary hover:underline">amicgen.com@gmail.com</a>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs">
            <Link href="/privacy" className="hover:text-foreground hover:underline">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-foreground hover:underline">
              Terms of Service
            </Link>
            <Link href="/login" className="hover:text-foreground hover:underline">
              Login
            </Link>
            <Link href="/signup" className="hover:text-foreground hover:underline">
              Create Account
            </Link>
            <a href="https://wamic.amicgen.com" className="hover:text-foreground hover:underline">
              https://wamic.amicgen.com
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
