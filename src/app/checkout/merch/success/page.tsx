import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CheckCircle2, ShoppingBag } from "lucide-react";

export default function JudahMerchSuccessPage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <Navbar />
      <main className="flex-1 pt-32 pb-20 px-6 flex items-center justify-center">
        <div className="max-w-xl w-full bg-white border-4 border-ink p-8 md:p-10 neo-shadow-lg text-center space-y-6">
          <div className="w-16 h-16 mx-auto bg-tertiary-gold border-2 border-ink flex items-center justify-center neo-shadow-sm">
            <CheckCircle2 className="w-9 h-9 text-ink" />
          </div>
          <span className="inline-block font-mono text-xs font-bold uppercase bg-primary text-white px-3 py-1 border-2 border-ink">
            ORDER CONFIRMED
          </span>
          <h1 className="font-headline text-4xl md:text-5xl text-ink leading-none">
            MERCH PAYMENT SUCCESSFUL
          </h1>
          <p className="font-body text-lg text-gray-700 leading-relaxed">
            Thank you for your JudahFest merch order! Your payment has been confirmed and you&apos;ll receive your order details by email shortly.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white border-2 border-ink font-mono text-xs font-bold uppercase neo-shadow-sm hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              Return to JudahFest
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
