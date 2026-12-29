"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { giftAPI } from "@/lib/api";
import { Heart, Sparkles, Flame, Music, Users, ArrowRight } from "lucide-react";

interface PresetTier {
  id: string;
  amount: number;
  label: string;
  desc: string;
}

export default function PartnershipPage() {
  const [presets, setPresets] = useState<PresetTier[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [frequency, setFrequency] = useState<"monthly" | "onetime">("monthly");
  const [selectedPreset, setSelectedPreset] = useState<PresetTier | null>(null);
  const [isCustom, setIsCustom] = useState(false);
  const [customAmount, setCustomAmount] = useState("");

  useEffect(() => {
    async function loadGifts() {
      setIsLoading(true);
      const res = await giftAPI.getGifts();
      if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
        const apiPresets: PresetTier[] = res.data.map((g) => ({
          id: String(g.id),
          amount: parseFloat(g.price) || 0,
          label: g.name,
          desc: `${g.name} — your partnership support directly fuels JudahFest and the Antidote Movement.`,
        }));
        setPresets(apiPresets);
        setSelectedPreset(apiPresets[0]);
      } else {
        setPresets([]);
        setIsCustom(true);
      }
      setIsLoading(false);
    }
    loadGifts();
  }, []);

  const activeAmount = isCustom ? Number(customAmount) || 0 : selectedPreset?.amount || 0;

  const currentImpact = isCustom
    ? `Your ${frequency === "monthly" ? "monthly" : "one-time"} seed directly fuels our worship gatherings, creative arts, and outreach in Berlin and beyond.`
    : selectedPreset?.desc || "Directly fuels JudahFest & the Antidote Movement.";

  const checkoutUrl = isCustom
    ? `/checkout/partnership?customAmount=${encodeURIComponent(customAmount)}&frequency=${frequency}`
    : selectedPreset
    ? `/checkout/partnership?giftId=${encodeURIComponent(selectedPreset.id)}&amount=${selectedPreset.amount}&frequency=${frequency}`
    : `/checkout/partnership?frequency=${frequency}`;

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <Navbar />

      <main className="flex-1 pt-28 pb-20 px-6 md:px-12">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Story, Visual & Mission Pillars */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            <div className="space-y-4">
              <span className="inline-block font-mono text-xs font-bold tracking-widest uppercase bg-tertiary-gold border-2 border-ink px-3 py-1 neo-shadow-sm">
                COVENANT OF CREATIVES
              </span>
              <h1 className="font-headline text-5xl md:text-7xl leading-none text-ink">
                FUEL THE MOVEMENT
              </h1>
              <p className="font-body text-xl text-gray-700 leading-relaxed border-l-4 border-primary pl-4 italic">
                &ldquo;Spreading the love of God and the consciousness of His light in a dark world through creative arts and unashamed praise.&rdquo;
              </p>
            </div>

            {/* Visual Card */}
            <div className="bg-surface-high border-4 border-ink neo-shadow overflow-hidden">
              <div className="p-6 md:p-8 bg-ink text-paper flex flex-col gap-3">
                <span className="font-mono text-xs font-bold tracking-widest text-tertiary-gold uppercase">
                  ONE CITY AT A TIME • BERLIN 2026
                </span>
                <p className="font-headline text-2xl md:text-3xl leading-tight">
                  BUILDING AN ALTAR OF PRAISE FOR THOUSANDS
                </p>
                <p className="font-body text-sm text-paper/80">
                  Every contribution — large or small — directly enables us to gather, equip, and release a generation of Christian creatives.
                </p>
              </div>
            </div>

            {/* Mission Pillars */}
            <div className="space-y-4">
              <h2 className="font-headline text-3xl text-ink">
                WHAT YOUR SUPPORT FUELS
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white border-2 border-ink p-5 neo-shadow-sm flex gap-4 items-start">
                  <div className="p-2.5 bg-tertiary-gold border-2 border-ink shrink-0">
                    <Flame className="w-5 h-5 text-ink" />
                  </div>
                  <div>
                    <h3 className="font-headline text-lg text-ink">WORSHIP GATHERINGS</h3>
                    <p className="font-body text-sm text-gray-700 mt-1">
                      Production, sound, and open-air spaces where thousands encounter God in Berlin.
                    </p>
                  </div>
                </div>

                <div className="bg-white border-2 border-ink p-5 neo-shadow-sm flex gap-4 items-start">
                  <div className="p-2.5 bg-primary text-white border-2 border-ink shrink-0">
                    <Music className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-headline text-lg text-ink">GODLY & CLEAN CONTENT</h3>
                    <p className="font-body text-sm text-gray-700 mt-1">
                      Original music, live recordings, and visual storytelling that carry light.
                    </p>
                  </div>
                </div>

                <div className="bg-white border-2 border-ink p-5 neo-shadow-sm flex gap-4 items-start sm:col-span-2">
                  <div className="p-2.5 bg-secondary text-white border-2 border-ink shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-headline text-lg text-ink">CREATIVE COMMUNITY & OUTREACH</h3>
                    <p className="font-body text-sm text-gray-700 mt-1">
                      Equipping artists, musicians, and volunteers across cities to serve with excellence.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Seed / Partnership Card */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="bg-white border-4 border-ink p-6 md:p-8 neo-shadow-lg space-y-6">
              <div className="flex items-center justify-between border-b-2 border-ink pb-4">
                <div>
                  <span className="font-mono text-xs font-bold uppercase text-primary">
                    PARTNERSHIP SEED
                  </span>
                  <h2 className="font-headline text-3xl text-ink">
                    CHOOSE YOUR GIFT
                  </h2>
                </div>
                <Heart className="w-7 h-7 text-primary fill-primary" />
              </div>

              {/* Frequency Toggle */}
              <div className="grid grid-cols-2 border-2 border-ink bg-paper p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setFrequency("monthly")}
                  className={`py-2.5 font-mono text-xs font-bold uppercase transition-colors ${
                    frequency === "monthly"
                      ? "bg-ink text-paper"
                      : "text-ink hover:bg-tertiary-gold/40"
                  }`}
                >
                  Monthly Partner
                </button>
                <button
                  type="button"
                  onClick={() => setFrequency("onetime")}
                  className={`py-2.5 font-mono text-xs font-bold uppercase transition-colors ${
                    frequency === "onetime"
                      ? "bg-ink text-paper"
                      : "text-ink hover:bg-tertiary-gold/40"
                  }`}
                >
                  One-Time Seed
                </button>
              </div>

              {/* Preset Tiers */}
              {isLoading ? (
                <div className="py-8 text-center font-mono text-sm text-gray-600">
                  Loading partnership tiers...
                </div>
              ) : (
                <div className="space-y-3">
                  {presets.length > 0 && (
                    <div className="grid grid-cols-2 gap-3">
                      {presets.map((tier) => {
                        const isSelected = !isCustom && selectedPreset?.id === tier.id;
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            onClick={() => {
                              setIsCustom(false);
                              setSelectedPreset(tier);
                            }}
                            className={`p-3 border-2 border-ink text-left transition-all ${
                              isSelected
                                ? "bg-tertiary-gold neo-shadow-sm"
                                : "bg-paper hover:bg-tertiary-gold/30"
                            }`}
                          >
                            <div className="font-headline text-2xl text-ink">
                              €{tier.amount.toFixed(0)}
                            </div>
                            <div className="font-mono text-xs font-bold text-gray-700 truncate">
                              {tier.label}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Custom Amount Toggle & Input */}
                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsCustom(true)}
                      className={`w-full py-2.5 px-4 border-2 border-ink font-mono text-xs font-bold uppercase text-left flex items-center justify-between ${
                        isCustom
                          ? "bg-tertiary-gold neo-shadow-sm"
                          : "bg-paper hover:bg-tertiary-gold/30"
                      }`}
                    >
                      <span>Custom Amount</span>
                      <Sparkles className="w-4 h-4" />
                    </button>

                    {isCustom && (
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-headline text-xl text-ink">
                          €
                        </span>
                        <input
                          type="number"
                          min="1"
                          step="1"
                          placeholder="Enter amount (e.g. 50)"
                          value={customAmount}
                          onChange={(e) => setCustomAmount(e.target.value)}
                          className="w-full pl-9 pr-4 py-3 border-2 border-ink bg-white font-mono text-base font-bold text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Impact Note */}
              <div className="bg-paper border-2 border-ink p-4 font-body text-sm text-gray-800">
                {currentImpact}
              </div>

              {/* CTA */}
              {activeAmount > 0 ? (
                <Link
                  href={checkoutUrl}
                  className="w-full inline-flex items-center justify-center gap-2 py-4 px-6 bg-primary text-white border-2 border-ink font-headline text-xl tracking-wide neo-shadow hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
                >
                  <span>
                    CONTINUE WITH €{activeAmount.toFixed(0)}{" "}
                    {frequency === "monthly" ? "/ MO" : ""}
                  </span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full py-4 px-6 bg-gray-300 text-gray-600 border-2 border-ink font-headline text-xl tracking-wide cursor-not-allowed"
                >
                  ENTER AN AMOUNT TO CONTINUE
                </button>
              )}

              <p className="font-mono text-[11px] text-gray-600 text-center">
                &ldquo;Give, and it will be given to you.&rdquo; — Luke 6:38
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
