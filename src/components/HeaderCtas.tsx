"use client";

import { useState } from "react";
import { NewsletterSignupModal } from "@/components/NewsletterSignupModal";
import { SubmitMakerModal } from "@/components/SubmitMakerModal";

type OpenModal = "newsletter" | "maker" | null;

export function HeaderCtas() {
  const [openModal, setOpenModal] = useState<OpenModal>(null);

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
      />
      <SubmitMakerModal
        open={openModal === "maker"}
        onClose={() => setOpenModal(null)}
      />
    </div>
  );
}
