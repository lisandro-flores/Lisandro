import {
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type FC,
} from "react"

import { cn } from "@/lib/utils"

export interface AnimatedShinyTextProps extends ComponentPropsWithoutRef<"span"> {
  shimmerWidth?: number
  glareColorClassName?: string
}

export const AnimatedShinyText: FC<AnimatedShinyTextProps> = ({
  children,
  className,
  shimmerWidth = 100,
  glareColorClassName = "via-[#3694ff] dark:via-[#c8ff00]",
  style,
  ...props
}) => {
  return (
    <span
      style={
        {
          "--shiny-width": `${shimmerWidth}px`,
          ...style,
        } as CSSProperties
      }
      className={cn("relative inline-block text-current", className)}
      {...props}
    >
      <span>{children}</span>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 select-none text-transparent",
          "animate-shiny-text bg-size-[var(--shiny-width)_100%] bg-clip-text bg-position-[0_0] bg-no-repeat",
          "bg-linear-to-r from-transparent via-50% to-transparent",
          glareColorClassName
        )}
      >
        {children}
      </span>
    </span>
  )
}
