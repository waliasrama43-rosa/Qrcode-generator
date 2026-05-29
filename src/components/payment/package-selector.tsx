"use client";

import * as React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export interface PackageOption {
  id: string;
  name: string;
  description: string;
  priceRange: string;
  basePrice: number;
}

const packages: PackageOption[] = [
  {
    id: "sosmed",
    name: "Sosmed",
    description: "QR Code customization for social media use. Includes color picker, basic shapes, and PNG download.",
    priceRange: "Rp 5,000 - Rp 10,000",
    basePrice: 5000,
  },
  {
    id: "office",
    name: "Office",
    description: "Full QR Engine + Bulk Processor + PDF Signer. Includes all premium features, frames, and export options.",
    priceRange: "Rp 15,000 - Rp 25,000",
    basePrice: 15000,
  },
];

interface PackageSelectorProps {
  onSelect: (pkg: PackageOption) => void;
  selected: string | null;
}

export function PackageSelector({ onSelect, selected }: PackageSelectorProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {packages.map((pkg) => (
        <Card
          key={pkg.id}
          className={cn(
            "cursor-pointer transition-all hover:shadow-md",
            selected === pkg.id && "ring-2 ring-blue-500 border-blue-500"
          )}
          onClick={() => onSelect(pkg)}
        >
          <CardHeader>
            <CardTitle className="text-lg">{pkg.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {pkg.description}
            </p>
            <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
              {pkg.priceRange}
            </p>
            <Button
              variant={selected === pkg.id ? "primary" : "outline"}
              className="w-full"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(pkg);
              }}
            >
              {selected === pkg.id ? "Selected" : "Select Package"}
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
