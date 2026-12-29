"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { giftAPI, paymentAPI } from "@/lib/api";
import { ArrowLeft, Lock, Heart } from "lucide-react";

interface Tier {
  id: string;
  name: string;
  amount: number;
}

function PartnershipCheckoutContent() {
  const searchParams = useSearchParams();
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [loadingTiers, setLoadingTiers] = useState(true);
  const [frequency, setFrequency] = useState<"monthly" | "onetime">("monthly");
  const [selectedTierId, setSelectedTierId] = useState("");
  const [customAmount, setCustomAmount] = useState("");
  const [useCustom, setUseCustom] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState("");

  useEffect(() => {
    async function loadGifts() {
      setLoadingTiers(true);
      const res = await giftAPI.getGifts();
      if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
        setTiers(
          res.data.map((g) => ({
            id: String(g.id),
            name: g.name,
            amount: parseFloat(g.price) || 0,
          }))
        );
      } else {
        setTiers([]);
      }
      setLoadingTiers(false);
    }
    loadGifts();
  }, []);

  useEffect(() => {
    const giftId = searchParams.get("giftId");
    const customAmt = searchParams.get("customAmount");
    const freq = searchParams.get("frequency");

    if (freq === "onetime" || freq === "monthly") {
      setFrequency(freq);
    }

    if (customAmt) {
      setCustomAmount(customAmt);
      setUseCustom(true);
    } else if (giftId) {
      setSelectedTierId(giftId);
      setUseCustom(false);
    }
  }, [searchParams]);

  const activeTier = tiers.find((t) => t.id === selectedTierId);
  const finalAmount = useCustom
    ? Number(customAmount) || 0
    : activeTier?.amount || Number(searchParams.get("amount")) || 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setGeneralError("");
    const newErrors: Record<string, string> = {};

    if (!firstName.trim()) newErrors.firstName = "First name is required.";
    if (!lastName.trim()) newErrors.lastName = "Last name is required.";
    if (!email.trim() || !email.includes("@")) {
      newErrors.email = "A valid email address is required.";
    }
    if (finalAmount <= 0) {
      newErrors.amount = "Please select a valid partnership amount.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const res = await paymentAPI.initiatePartnerPayment({
      gift: useCustom ? undefined : selectedTierId || undefined,
      custom_amount: useCustom ? customAmount : undefined,
      first_name: firstName,
      last_name: lastName,
      email,
      recurrent_type: frequency === "monthly" ? "monthly" : "oneoff",
    });

    setIsSubmitting(false);

    if (!res.ok) {
      setGeneralError(res.error || "Unable to initiate payment. Please try again.");
      return;
    }

    const redirectUrl =
      res.data?.checkout_url ||
      res.data?.url ||
      res.data?.payment_url ||
      res.data?.authorization_url;

    if (redirectUrl) {
      window.location.href = redirectUrl;
    } else {
      window.location.href = "/checkout/partnership/success";
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <Link
        href="/partnership"
        className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase text-ink hover:text-primary mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Partnership
      </Link>

      <div className="bg-white border-4 border-ink p-6 md:p-10 neo-shadow-lg space-y-6">
        <div className="border-b-2 border-ink pb-4 flex items-center justify-between">
          <div>
            <span className="font-mono text-xs font-bold uppercase text-primary">
              JUDAHFEST PARTNERSHIP
            </span>
            <h1 className="font-headline text-4xl text-ink">
              COMPLETE YOUR SEED
            </h1>
          </div>
          <Heart className="w-8 h-8 text-primary fill-primary" />
        </div>

        {/* Summary Banner */}
        <div className="bg-tertiary-gold/40 border-2 border-ink p-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-mono text-xs font-bold uppercase text-gray-700">
              {frequency === "monthly" ? "Monthly Partnership" : "One-Time Seed"}
            </div>
            <div className="font-headline text-3xl text-ink">
              {loadingTiers && !useCustom && !searchParams.get("amount")
                ? "Loading..."
                : `€${finalAmount.toFixed(2)}`}
            </div>
          </div>
          {activeTier && !useCustom && (
            <span className="font-mono text-xs font-bold uppercase bg-white border-2 border-ink px-3 py-1">
              {activeTier.name}
            </span>
          )}
        </div>

        {generalError && (
          <div className="p-4 bg-red-50 border-2 border-red-600 font-mono text-xs text-red-700 font-bold">
            {generalError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-xs font-bold uppercase mb-1.5">
                First Name *
              </label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full px-3.5 py-2.5 border-2 border-ink bg-paper font-body text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="John"
              />
              {errors.firstName && (
                <p className="font-mono text-xs text-red-600 mt-1">{errors.firstName}</p>
              )}
            </div>

            <div>
              <label className="block font-mono text-xs font-bold uppercase mb-1.5">
                Last Name *
              </label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full px-3.5 py-2.5 border-2 border-ink bg-paper font-body text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Doe"
              />
              {errors.lastName && (
                <p className="font-mono text-xs text-red-600 mt-1">{errors.lastName}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs font-bold uppercase mb-1.5">
              Email Address *
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 border-2 border-ink bg-paper font-body text-ink focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="you@example.com"
            />
            {errors.email && (
              <p className="font-mono text-xs text-red-600 mt-1">{errors.email}</p>
            )}
          </div>

          {errors.amount && (
            <p className="font-mono text-xs text-red-600">{errors.amount}</p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 px-6 bg-primary text-white border-2 border-ink font-headline text-xl tracking-wide neo-shadow hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all disabled:opacity-60 flex items-center justify-center gap-2"
          >
            <Lock className="w-5 h-5" />
            <span>
              {isSubmitting
                ? "PROCESSING..."
                : `PROCEED TO PAYMENT (€${finalAmount.toFixed(2)})`}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}

export default function PartnershipCheckoutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <Navbar />
      <main className="flex-1 pt-28 pb-20 px-6 md:px-12">
        <Suspense
          fallback={
            <div className="max-w-3xl mx-auto font-mono text-sm">
              Loading checkout...
            </div>
          }
        >
          <PartnershipCheckoutContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
