import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function DorsBrandMark({
  size = 28,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <img
      src="/img/profile.svg"
      alt="花野猫的数字花园"
      width={size}
      height={size}
      className={cn("shrink-0 object-contain dark:invert", className)}
    />
  );
}

export default function Logo({
  onClick,
  className,
}: {
  onClick?: () => void;
  className?: string;
}) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2.5 font-medium text-foreground transition-opacity hover:opacity-80",
        className
      )}
      onClick={onClick}
    >
      <DorsBrandMark size={36} />
      <span className="font-semibold text-base tracking-tight">Dors</span>
    </Link>
  );
}
