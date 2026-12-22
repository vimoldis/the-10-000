import { Pressable, type PressableProps, Text } from "react-native";

import { cn } from "@/lib/utils";

type BtnProps = Omit<PressableProps, "children"> & {
  label: string;
  /** solid: the one primary action on a screen, in ivory. line: every other action, a thin outline. lime: "Choose editions". */
  variant?: "solid" | "line" | "lime";
  className?: string;
  /** Extra classes for the label, e.g. to keep a handle in lower case. */
  labelClassName?: string;
};

const shell = {
  solid: "bg-foreground active:opacity-80",
  line: "border-hairline border-foreground/50 active:bg-secondary",
  lime: "border-hairline border-accent bg-accent active:opacity-80",
};

const label = {
  solid: "text-background",
  line: "text-foreground",
  lime: "text-accent-foreground",
};

export function Btn({ label: text, variant = "line", className, labelClassName, disabled, ...props }: BtnProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      className={cn(
        "min-h-[52px] items-center justify-center rounded-full px-[20px] py-[12px]",
        shell[variant],
        disabled && "opacity-40",
        className,
      )}
      {...props}
    >
      <Text
        className={cn("text-center font-archivo-md text-[13px] uppercase leading-[18px]", label[variant], labelClassName)}
        style={{ letterSpacing: 1.4 }}
      >
        {text}
      </Text>
    </Pressable>
  );
}
