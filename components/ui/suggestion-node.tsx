"use client";

import { cva } from "class-variance-authority";
import type { TSuggestionText } from "platejs";
import type { PlateLeafProps } from "platejs/react";
import { PlateLeaf } from "platejs/react";

import { cn } from "@/lib/utils";

const suggestionVariants = cva("no-underline transition-colors duration-200", {
  defaultVariants: {
    remove: false,
  },
  variants: {
    remove: {
      false: "border-b-2 border-b-emerald-300 bg-emerald-100 text-emerald-800",
      true: "bg-rose-100 text-rose-700 line-through",
    },
  },
});

export function SuggestionLeaf(props: PlateLeafProps<TSuggestionText>) {
  const leaf = props.leaf;
  const remove = Object.keys(leaf).some((key) => key.startsWith("suggestion_") && key.includes("remove"));

  return (
    <PlateLeaf {...props} as={remove ? "del" : "ins"} className={cn(suggestionVariants({ remove }))}>
      {props.children}
    </PlateLeaf>
  );
}
