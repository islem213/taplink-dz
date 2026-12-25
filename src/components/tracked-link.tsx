"use client";

import type { AnchorHTMLAttributes } from "react";
import { trackEvent } from "./tracker";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  slug: string;
  /** Name of the button in the statistics, e.g. "whatsapp". */
  track: string;
};

export default function TrackedLink({ slug, track, onClick, ...rest }: Props) {
  return (
    <a
      {...rest}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          trackEvent(slug, { type: "click", target: track });
        }
      }}
    />
  );
}
