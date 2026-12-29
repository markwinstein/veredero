"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { NewsletterSignupModal } from "@/components/NewsletterSignupModal";
import { SubmitMakerModal } from "@/components/SubmitMakerModal";

type OpenModal = "newsletter" | "maker" | null;

export function HeaderCtas() {
  const pathname = usePathname();
  const [session, setSession] = useState<{
    path: string;
    modal: OpenModal;
  }>({ path: pathname, modal: null });

  const openModal = session.path === pathname ? session.modal : null;

  function setOpenModal(modal: OpenModal) {
    setSession({ path: pathname, modal });
  }

  return (
    <div className="header-ctas">
      <button
        type="button"
        className="btn-accent header-cta"
        onClick={() => setOpenModal("newsletter")}
      >
        Get Tuesday&apos;s picks
      </button>
      <button
        type="button"
        className="btn-outline header-cta"
        onClick={() => setOpenModal("maker")}
      >
        Submit a maker
      </button>
      <NewsletterSignupModal
        open={openModal === "newsletter"}
        onClose={() => setOpenModal(null)}
        source="tuesday_picks_modal"
      />
      <SubmitMakerModal
        open={openModal === "maker"}
        onClose={() => setOpenModal(null)}
      />
    </div>
  );
}
