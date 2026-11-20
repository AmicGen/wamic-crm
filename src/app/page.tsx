import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { ProductTour } from "@/components/landing/product-tour";
import {
  ArrowRight,
  Check,
  CircleDollarSign,
  Headphones,
  Megaphone,
  ShieldCheck,
  Send,
  Lock,
  ArrowUpRight,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Wamic — Run your WhatsApp business from one inbox",
  description:
    "A shared inbox, contacts, pipelines, broadcasts and automations for WhatsApp by AmicGen Inc. Official Meta WhatsApp Business API integration.",
  robots: {
    index: true,
    follow: true,
  },
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#07080a] text-zinc-100 flex flex-col selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-[#07080a]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <Logo size="md" forceMode="dark" priority />
            </Link>
            <a
              href="https://amicgen.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-zinc-900/90 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700 transition-colors"
            >
              <span>by AmicGen</span>
              <ArrowUpRight className="h-3 w-3 text-zinc-500" />
            </a>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm text-zinc-400">
            <a href="#replace" className="hover:text-white transition-colors">
              Solutions
            </a>
            <a href="#product-tour" className="hover:text-white transition-colors">
              Product Tour
            </a>
            <a href="#compliance" className="hover:text-white transition-colors">
              Security
            </a>
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button
                variant="ghost"
                size="sm"
                className="text-zinc-400 hover:text-white hover:bg-zinc-800/60"
              >
                Sign in
              </Button>
            </Link>
            <Link href="/signup">
              <Button
                size="sm"
                className="gap-1.5 bg-emerald-500 font-semibold text-zinc-950 hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20"
              >
                <span>Get started</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-zinc-800/80 pt-20 pb-16 px-6 sm:pt-28 sm:pb-24">
        {/* Top Emerald Gradient Line (Lakeer) under Navbar */}
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[1px] w-3/4 max-w-4xl bg-gradient-to-r from-transparent via-emerald-500/60 to-transparent" />
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-32 w-[600px] bg-emerald-500/10 blur-3xl rounded-full" />

        {/* Subtle Grid Pattern across Hero with radial fade */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.035] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"
          style={{
            backgroundImage: `linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)`,
            backgroundSize: "32px 32px",
          }}
        />

        <div className="relative mx-auto max-w-4xl text-center space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-950/40 px-3.5 py-1 text-xs font-mono font-medium text-emerald-400 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span>Official Meta WhatsApp Business Cloud API</span>
          </div>

          {/* Main Hero Headline */}
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl text-white font-sans leading-[1.15]">
            Run your WhatsApp business from one inbox.
          </h1>

          {/* Subtitle */}
          <p className="mx-auto max-w-2xl text-lg text-zinc-400 sm:text-xl leading-relaxed">
            A shared inbox, contacts, pipelines, broadcasts and automations for WhatsApp. Built by <strong>AmicGen Inc.</strong> for high-performance sales, support, and marketing teams.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link href="/signup">
              <Button
                size="lg"
                className="gap-2 bg-emerald-500 font-semibold text-zinc-950 hover:bg-emerald-400 h-12 px-8 text-base shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02]"
              >
                <span>Get started</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button
                size="lg"
                variant="outline"
                className="border-zinc-800 bg-zinc-900/60 text-zinc-200 hover:bg-zinc-800/80 hover:text-white h-12 px-8 text-base"
              >
                Sign in to account
              </Button>
            </Link>
          </div>

          {/* Hero Mockup Preview */}
          <div className="mx-auto max-w-3xl pt-12">
            <div className="relative overflow-hidden rounded-xl border border-zinc-800 bg-[#121316] shadow-2xl text-left">
              {/* Top Emerald Glow Line on Window */}
              <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[1px] w-2/3 bg-gradient-to-r from-transparent via-emerald-500/60 to-transparent" />
              <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-14 w-60 bg-emerald-500/10 blur-xl rounded-full" />

              {/* Window Bar */}
              <div className="flex items-center gap-2 border-b border-zinc-800/80 bg-zinc-900/60 px-4 py-3 text-xs text-zinc-400">
                <div className="flex gap-1.5">
                  <div className="h-3 w-3 rounded-full bg-red-500/80" />
                  <div className="h-3 w-3 rounded-full bg-amber-500/80" />
                  <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
                </div>
                <span className="ml-2 font-mono text-zinc-500">Inbox · wacrm</span>
              </div>

              {/* Chat Window Frame */}
              <div className="grid grid-cols-12 min-h-[300px]">
                {/* Contact List */}
                <div className="col-span-5 border-r border-zinc-800/80 bg-zinc-950/40 p-3 space-y-2">
                  <div className="rounded border border-zinc-800 bg-zinc-900/60 px-2.5 py-1.5 text-xs text-zinc-500">
                    Search conversations...
                  </div>

                  <div className="space-y-1">
                    <div className="rounded-lg border-l-2 border-emerald-500 bg-zinc-800/40 p-2.5 text-xs">
                      <div className="flex items-center justify-between font-medium text-white">
                        <span>Aisha</span>
                        <span className="text-[10px] text-zinc-400">09:41</span>
                      </div>
                      <p className="mt-1 truncate text-zinc-400">Thanks! Received it.</p>
                    </div>

                    <div className="rounded-lg p-2.5 text-xs text-zinc-400">
                      <div className="flex items-center justify-between text-zinc-300">
                        <span className="flex items-center gap-1.5">
                          <span>Diego</span>
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        </span>
                        <span className="text-[10px] text-zinc-500">09:38</span>
                      </div>
                      <p className="mt-1 truncate text-zinc-500">Do you ship to Brazil?</p>
                    </div>
                  </div>
                </div>

                {/* Active Chat */}
                <div className="col-span-7 flex flex-col justify-between p-4 bg-zinc-950/20">
                  <div>
                    <div className="flex items-center justify-between border-b border-zinc-800/60 pb-3">
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-800 text-xs font-semibold text-zinc-300">
                          A
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-white">Aisha</div>
                          <div className="text-[10px] text-zinc-500">+44 7700 900123</div>
                        </div>
                      </div>
                      <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-400 border border-emerald-500/20">
                        ● Open
                      </span>
                    </div>

                    <div className="space-y-3 pt-4 text-xs">
                      <div className="max-w-[85%] rounded-xl rounded-tl-sm bg-zinc-800/80 p-2.5 text-zinc-200">
                        Hi! Is the kit available in large?
                      </div>
                      <div className="ml-auto max-w-[85%] rounded-xl rounded-tr-sm bg-emerald-600/25 border border-emerald-500/30 p-2.5 text-emerald-100">
                        Yes — shipping today 📦
                      </div>
                      <div className="max-w-[85%] rounded-xl rounded-tl-sm bg-zinc-800/80 p-2.5 text-zinc-200">
                        Thanks! Received it.
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2">
                    <span className="text-xs text-zinc-500 flex-1">Type a message...</span>
                    <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-500 text-zinc-950">
                      <Send className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 01: WHAT YOU REPLACE */}
      <section id="replace" className="border-b border-zinc-800/80 bg-[#0a0b0e] py-20 px-6">
        <div className="mx-auto max-w-6xl space-y-12">
          {/* Section Header */}
          <div className="space-y-3">
            <p className="text-xs font-mono font-semibold uppercase tracking-widest text-emerald-400">
              01 —— What You Replace
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-white">
              One place for every WhatsApp conversation
            </h2>
            <p className="text-zinc-400 text-base">
              Stop stitching an inbox, a spreadsheet and a broadcast tool together.
            </p>
          </div>

          {/* 3 Replacement Columns */}
          <div className="grid gap-6 md:grid-cols-3">
            {/* Column 1: Sales */}
            <div className="flex flex-col justify-between rounded-2xl border border-zinc-800/80 bg-zinc-900/30 p-7 hover:border-zinc-700/80 transition-colors">
              <div className="space-y-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-800/80 text-zinc-300">
                  <CircleDollarSign className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Sales</h3>
                  <p className="text-sm text-zinc-400">Turn chats into deals.</p>
                </div>

                <ul className="space-y-3 text-sm text-zinc-300 pt-2">
                  <li className="flex items-start gap-2.5">
                    <span className="text-zinc-500">—</span>
                    <span>Pipelines with your own stages and drag-and-drop</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-zinc-500">—</span>
                    <span>Every deal one click from its WhatsApp thread</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-zinc-500">—</span>
                    <span>A contact hub with tags, custom fields and CSV import</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6">
                <a
                  href="#product-tour"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300 hover:text-white"
                >
                  <span>See it in the tour</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Column 2: Support */}
            <div className="flex flex-col justify-between rounded-2xl border border-zinc-800/80 bg-zinc-900/30 p-7 hover:border-zinc-700/80 transition-colors">
              <div className="space-y-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-800/80 text-zinc-300">
                  <Headphones className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Support</h3>
                  <p className="text-sm text-zinc-400">Answer as a team.</p>
                </div>

                <ul className="space-y-3 text-sm text-zinc-300 pt-2">
                  <li className="flex items-start gap-2.5">
                    <span className="text-zinc-500">—</span>
                    <span>One shared inbox with assignment and internal notes</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-zinc-500">—</span>
                    <span>Unread indicators so nothing slips</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-zinc-500">—</span>
                    <span>AI-drafted replies with your own OpenAI or Anthropic key</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6">
                <a
                  href="#product-tour"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300 hover:text-white"
                >
                  <span>See it in the tour</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Column 3: Marketing */}
            <div className="flex flex-col justify-between rounded-2xl border border-zinc-800/80 bg-zinc-900/30 p-7 hover:border-zinc-700/80 transition-colors">
              <div className="space-y-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-800/80 text-zinc-300">
                  <Megaphone className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Marketing</h3>
                  <p className="text-sm text-zinc-400">Reach the right people.</p>
                </div>

                <ul className="space-y-3 text-sm text-zinc-300 pt-2">
                  <li className="flex items-start gap-2.5">
                    <span className="text-zinc-500">—</span>
                    <span>Broadcasts with Meta-approved templates</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-zinc-500">—</span>
                    <span>Delivery, read and reply tracking</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-zinc-500">—</span>
                    <span>No-code automations that welcome, chase and route</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6">
                <a
                  href="#product-tour"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300 hover:text-white"
                >
                  <span>See it in the tour</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 02: PRODUCT TOUR */}
      <ProductTour />

      {/* Sleek, Non-cluttered, Ultra-Minimalist Security & Trust Bar */}
      <section id="compliance" className="border-b border-zinc-800/80 bg-[#07080a] py-12 px-6">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-5 rounded-2xl border border-zinc-800/80 bg-zinc-900/25 px-6 py-5 backdrop-blur-sm">
            <div className="flex items-center gap-3.5 text-left">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">Enterprise Security &amp; AI Safety</div>
                <div className="text-xs text-zinc-400">
                  Google APIs verified · Zero AI NCII tolerance · Isolated multi-tenant databases
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1 text-xs text-zinc-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Google Verified
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1 text-xs text-zinc-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Meta Cloud API
              </span>
            </div>
          </div>

          <p className="mt-3 text-center text-[11px] text-zinc-600">
            Wamic CRM by AmicGen Inc. strictly complies with Google APIs Terms of Service and Meta WhatsApp Business Policies.
          </p>
        </div>
      </section>

      {/* Ultra-Premium Hero CTA Card (Exact Reference Image 2 Style) */}
      <section className="py-20 px-6 bg-[#07080a]">
        <div className="mx-auto max-w-5xl">
          <div className="relative overflow-hidden rounded-3xl border border-zinc-800/80 bg-zinc-950/90 px-8 py-20 text-center shadow-2xl backdrop-blur-xl">
            {/* Top Emerald Gradient Glow Line */}
            <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[1px] w-3/4 bg-gradient-to-r from-transparent via-emerald-500/60 to-transparent" />
            <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-28 w-96 bg-emerald-500/10 blur-3xl rounded-full" />

            {/* Subtle Grid Pattern inside */}
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.035]"
              style={{
                backgroundImage: `linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)`,
                backgroundSize: "32px 32px",
              }}
            />

            <div className="relative z-10 mx-auto max-w-3xl space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/90 px-3.5 py-1 text-xs font-mono font-medium text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>READY WHEN YOU ARE</span>
              </div>

              {/* Title */}
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl text-white font-sans leading-tight">
                Ready to run your WhatsApp business from one inbox?
              </h2>

              {/* Subtitle */}
              <p className="mx-auto max-w-2xl text-base text-zinc-400 sm:text-lg">
                Scale customer conversations, automate support, and close deals faster. Powered by AmicGen.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
                <Link href="/signup">
                  <Button
                    size="lg"
                    className="gap-2 bg-emerald-500 font-semibold text-zinc-950 hover:bg-emerald-400 h-12 px-8 text-base shadow-xl shadow-emerald-500/25 transition-all hover:scale-[1.02]"
                  >
                    <span>Get started free</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-zinc-800 bg-zinc-900/80 text-zinc-200 hover:bg-zinc-800 hover:text-white h-12 px-8 text-base"
                  >
                    Sign in to account
                  </Button>
                </Link>
              </div>

              {/* Micro Trust Proof */}
              <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-500">
                <span className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-400" /> Official WhatsApp Cloud API
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-400" /> Instant Team Onboarding
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-400" /> Enterprise Google Sign-In
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-zinc-800/80 bg-[#050608] py-10 px-6">
        <div className="mx-auto max-w-6xl flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-zinc-500">
          <div className="flex flex-col items-center md:items-start gap-2">
            <Logo size="md" forceMode="dark" />
            <p>© {new Date().getFullYear()} <a href="https://amicgen.com" target="_blank" rel="noopener noreferrer" className="text-zinc-400 hover:text-zinc-200 hover:underline">AmicGen Inc.</a> All rights reserved.</p>
            <p>
              Support: <a href="mailto:amicgen.com@gmail.com" className="text-zinc-400 hover:underline">amicgen.com@gmail.com</a>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6">
            <a href="https://amicgen.com" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:text-emerald-300 hover:underline">
              AmicGen Agency
            </a>
            <Link href="/privacy" className="hover:text-zinc-300 hover:underline">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-zinc-300 hover:underline">
              Terms of Service
            </Link>
            <Link href="/login" className="hover:text-zinc-300 hover:underline">
              Login
            </Link>
            <Link href="/signup" className="hover:text-zinc-300 hover:underline">
              Create Account
            </Link>
            <a href="https://wamic.amicgen.com" className="hover:text-zinc-300 hover:underline">
              wamic.amicgen.com
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
