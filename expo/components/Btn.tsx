import { Pressable, type PressableProps, Text } from "react-native";

import { cn } from "@/lib/utils";

type BtnProps = Omit<PressableProps, "children"> & {
  label: string;
  /** lime: the one chosen or primary thing on a screen. ink: a firm action. quiet: everything else. */
  variant?: "lime" | "ink" | "quiet";
  className?: string;
};

const shell = {
  lime: "bg-[#CDE05F] active:bg-[#BDD04C] dark:bg-[#CDE05F] dark:active:bg-[#BDD04C]",
  ink: "bg-foreground active:opacity-80",
  quiet: "bg-secondary active:bg-border",
};

const label = {
  lime: "text-[#1A1714] dark:text-[#1A1714]",
  ink: "text-background",
  quiet: "text-foreground",
};

export function Btn({ label: text, variant = "quiet", className, disabled, ...props }: BtnProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      className={cn(
        "min-h-[52px] items-center justify-center rounded-control px-4 py-3",
        shell[variant],
        disabled && "opacity-40",
        className,
      )}
      {...props}
    >
      <Text className={cn("text-center font-archivo-bold text-[17px] leading-[22px]", label[variant])}>{text}</Text>
    </Pressable>
  );
}
