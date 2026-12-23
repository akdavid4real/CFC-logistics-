"use client";

import Link from "next/link";
import { useState } from "react";
import { inputClass } from "@/components/ui";

export interface Recipient {
  role: "Receiver" | "Sender";
  name: string;
  phone: string;
  /** International digits for wa.me, or null if the saved phone can't be converted. */
  whatsapp: string | null;
}

/** Opens WhatsApp with the message filled in. Staff still press send there. */
export function NotifyCustomer({
  recipients,
  message,
  editHref,
}: {
  recipients: Recipient[];
  message: string;
  editHref: string;
}) {
  const [text, setText] = useState(message);

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="whatsapp-message" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
          Message
        </label>
        <textarea
          id="whatsapp-message"
          rows={10}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className={`${inputClass} text-sm`}
        />
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {"{name}"} becomes the person&apos;s first name. Nothing is sent until you press send in WhatsApp.
        </p>
      </div>
      <ul className="space-y-3">
        {recipients.map((r) => {
          const firstName = r.name.trim().split(/\s+/)[0];
          const personal = text.replaceAll("{name}", () => firstName);
          return (
            <li key={r.role}>
              {r.whatsapp ? (
                <a
                  href={`https://wa.me/${r.whatsapp}?text=${encodeURIComponent(personal)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col rounded-lg bg-[#075E54] px-4 py-2.5 text-white transition hover:bg-[#064c44] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
                >
                  <span className="font-semibold">
                    WhatsApp {r.role.toLowerCase()}: {firstName}
                  </span>
                  <span className="text-sm">+{r.whatsapp}</span>
                </a>
              ) : (
                <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-inset ring-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:ring-amber-500/30">
                  {r.role}&apos;s number ({r.phone}) needs its country code, e.g. +44.{" "}
                  <Link href={editHref} className="font-semibold underline">
                    Fix it
                  </Link>
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
