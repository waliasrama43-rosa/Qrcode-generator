import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QrCode, FileText, CreditCard } from "lucide-react";

const pricingTiers = [
  {
    name: "Guest",
    price: "Free",
    period: "",
    description: "Basic QR code generation for personal use",
    features: [
      "Single QR code generation",
      "Standard black & white design",
      "PNG download",
      "No account required",
    ],
    cta: "Get Started",
    href: "/qr-generator",
    highlight: false,
  },
  {
    name: "Sosmed",
    price: "Rp 5,000 - 10,000",
    period: "/month",
    description: "Custom QR codes for social media creators",
    features: [
      "Unlimited QR generation",
      "Custom colors & gradients",
      "Logo embedding",
      "SVG & PNG export",
      "Social media templates",
    ],
    cta: "Subscribe",
    href: "/payment",
    highlight: true,
  },
  {
    name: "Office",
    price: "Rp 15,000 - 25,000",
    period: "/month",
    description: "Bulk processing & document signing for businesses",
    features: [
      "Bulk QR generation (CSV)",
      "PDF document signing",
      "ZIP batch download",
      "Custom branding",
      "Priority support",
    ],
    cta: "Subscribe",
    href: "/payment",
    highlight: false,
  },
];

export default function Home() {
  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <section className="w-full bg-gradient-to-b from-blue-50 to-white px-4 py-20 text-center dark:from-gray-900 dark:to-gray-950">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl dark:text-white">
            QR Engine & Document Signer
          </h1>
          <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300">
            Generate stunning QR codes, process bulk data, sign PDF documents, and manage QRIS payments - all in one platform.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/qr-generator">
              <Button variant="primary" size="lg">
                <QrCode className="mr-2 h-5 w-5" />
                QR Generator
              </Button>
            </Link>
            <Link href="/bulk-processor">
              <Button variant="outline" size="lg">
                <FileText className="mr-2 h-5 w-5" />
                Bulk Processor
              </Button>
            </Link>
            <Link href="/payment">
              <Button variant="secondary" size="lg">
                <CreditCard className="mr-2 h-5 w-5" />
                Payment
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="w-full px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-bold text-gray-900 dark:text-white">
            Choose Your Plan
          </h2>
          <p className="mt-4 text-center text-gray-600 dark:text-gray-400">
            From free personal use to full business solutions
          </p>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {pricingTiers.map((tier) => (
              <Card
                key={tier.name}
                className={
                  tier.highlight
                    ? "relative border-blue-500 ring-2 ring-blue-500"
                    : ""
                }
              >
                {tier.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-3 py-1 text-xs font-medium text-white">
                    Popular
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-xl">{tier.name}</CardTitle>
                  <div className="mt-2">
                    <span className="text-3xl font-bold text-gray-900 dark:text-white">
                      {tier.price}
                    </span>
                    {tier.period && (
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {tier.period}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    {tier.description}
                  </p>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {tier.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start text-sm text-gray-600 dark:text-gray-300"
                      >
                        <span className="mr-2 text-green-500">&#10003;</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Link href={tier.href} className="w-full">
                    <Button
                      variant={tier.highlight ? "primary" : "outline"}
                      className="w-full"
                    >
                      {tier.cta}
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
