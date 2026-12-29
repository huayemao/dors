"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@astryxdesign/core/Button";
import type { MouseEvent, ReactNode } from "react";

interface Props {
  children?: ReactNode;
  label?: string;
}

export const BackButton = ({ children, label }: Props) => {
  const router = useRouter();
  const resolvedLabel =
    label || (typeof children === "string" ? children : "返回");

  const handleClick = (e: MouseEvent) => {
    e.preventDefault();
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      label={resolvedLabel}
      icon={<ArrowLeft className="size-4" />}
      onClick={handleClick}
    />
  );
};
