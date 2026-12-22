import { Text as RNText, type TextProps as RNTextProps } from "react-native";

import { cn } from "@/lib/utils";

interface TextProps extends RNTextProps {
  variant?: "default" | "title" | "subtitle" | "caption";
}

const variantStyles = {
  default: "font-archivo text-base text-foreground",
  title: "font-archivo-bold text-2xl text-foreground",
  subtitle: "font-archivo-bold text-lg text-foreground",
  caption: "font-archivo text-sm text-muted-foreground",
};

export function Text({ variant = "default", className, ...props }: TextProps) {
  return <RNText className={cn(variantStyles[variant], className)} {...props} />;
}
