"use client"

import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react"
import {
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react"

import { cn } from "@/lib/utils"

interface NumberTickerProps extends ComponentPropsWithoutRef<"span"> {
  value: number
  startValue?: number
  direction?: "up" | "down"
  delay?: number
  decimalPlaces?: number
}

function formatTickerNumber(num: number, decimalPlaces: number): string {
  return Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  }).format(Number(num.toFixed(decimalPlaces)))
}

export function NumberTicker({
  value,
  startValue = 0,
  direction = "up",
  delay = 0,
  className,
  decimalPlaces = 0,
  ...props
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const prefersReducedMotion = useReducedMotion()
  const motionValue = useMotionValue(direction === "down" ? value : startValue)
  const springValue = useSpring(motionValue, {
    damping: 30,
    stiffness: 180,
  })
  const isInView = useInView(ref, { once: true, margin: "0px" })

  useEffect(() => {
    if (prefersReducedMotion) return

    let timer: ReturnType<typeof setTimeout> | null = null

    if (isInView) {
      timer = setTimeout(() => {
        motionValue.set(direction === "down" ? startValue : value)
      }, delay * 1000)
    }

    return () => {
      if (timer !== null) {
        clearTimeout(timer)
      }
    }
  }, [motionValue, isInView, delay, value, direction, startValue, prefersReducedMotion])

  useEffect(() => {
    if (prefersReducedMotion) return

    return springValue.on("change", (latest) => {
      if (ref.current) {
        ref.current.textContent = formatTickerNumber(latest, decimalPlaces)
      }
    })
  }, [springValue, decimalPlaces, prefersReducedMotion])

  useEffect(() => {
    if (prefersReducedMotion && ref.current) {
      ref.current.textContent = formatTickerNumber(value, decimalPlaces)
    }
  }, [prefersReducedMotion, value, decimalPlaces])

  const [initialText] = useState(() =>
    prefersReducedMotion
      ? formatTickerNumber(value, decimalPlaces)
      : formatTickerNumber(direction === "down" ? value : startValue, decimalPlaces)
  )

  return (
    <span
      ref={ref}
      className={cn("inline-block tabular-nums", className)}
      {...props}
    >
      {initialText}
    </span>
  )
}
