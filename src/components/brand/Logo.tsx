import { useId } from "react";

import { cn } from "@/lib/utils";

/** Monograma LS: L em prata metálico, S em azul elétrico, letras geométricas inclinadas. */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 74 40"
      className={cn("h-8 w-auto", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <linearGradient id={`${id}-silver`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4F6F9" />
          <stop offset="0.55" stopColor="#C6CBD2" />
          <stop offset="1" stopColor="#8D949E" />
        </linearGradient>
        <linearGradient id={`${id}-blue`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2A8DFF" />
          <stop offset="1" stopColor="#087BFF" />
        </linearGradient>
      </defs>
      <g transform="translate(13 0) skewX(-18)">
        <path d="M4 4h9v23h15v9H4z" fill={`url(#${id}-silver)`} />
        <path d="M30 4h30v9H39v2.5h21V36H30v-9h21v-2.5H30z" fill={`url(#${id}-blue)`} />
      </g>
    </svg>
  );
}

export function Logo({
  name,
  signature,
  className,
  showSignature = true,
}: {
  name: string;
  signature: string;
  className?: string;
  showSignature?: boolean;
}) {
  const [first, ...rest] = name.split(" ");
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <LogoMark className="h-7 sm:h-8" />
      <span className="h-8 w-px bg-border" aria-hidden />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[0.95rem] font-semibold tracking-[0.18em] text-foreground">
          {first}
          {rest.length > 0 && (
            <span className="ml-1.5 font-normal text-silver">{rest.join(" ")}</span>
          )}
        </span>
        {showSignature && signature && (
          <span className="mt-1.5 text-[0.55rem] font-medium tracking-[0.32em] text-muted-foreground">
            {signature}
          </span>
        )}
      </span>
    </span>
  );
}

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={cn("size-4", className)} aria-hidden>
      <path d="M12.04 2a9.93 9.93 0 0 0-8.44 15.17L2 22l4.96-1.56A9.94 9.94 0 1 0 12.04 2Zm0 1.8a8.13 8.13 0 1 1-4.3 15.04l-.31-.19-2.74.86.88-2.66-.2-.33A8.13 8.13 0 0 1 12.04 3.8Zm-3.2 3.9c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1s.9 2.43 1.03 2.6c.13.17 1.75 2.8 4.32 3.81 2.13.84 2.57.67 3.03.63.46-.04 1.5-.61 1.71-1.2.21-.6.21-1.1.15-1.21-.06-.1-.23-.17-.48-.3-.25-.12-1.5-.74-1.73-.82-.23-.09-.4-.13-.57.12-.17.25-.65.82-.8.99-.15.17-.3.19-.55.06-.25-.12-1.06-.39-2.02-1.25-.75-.66-1.25-1.48-1.4-1.73-.15-.25-.02-.39.11-.51.11-.11.25-.3.38-.44.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.12-.56-1.37-.78-1.87-.2-.48-.41-.42-.57-.43h-.51Z" />
    </svg>
  );
}
