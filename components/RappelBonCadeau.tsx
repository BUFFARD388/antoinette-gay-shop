"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

// Rappel cadeau sous le texte de reservation de l'accueil. Disparait apres le 31/12/2026, comme le bandeau.
const FIN_AFFICHAGE = new Date("2027-01-01T00:00:00+01:00");

export default function RappelBonCadeau() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(new Date() < FIN_AFFICHAGE);
  }, []);

  if (!visible) return null;

  return (
    <p style={{ margin: "14px auto 0", textAlign: "center", fontSize: 15, lineHeight: 1.5, color: "#F3ECDA" }}>
      Pour Noël&nbsp;: offrez une bouteille réservée à 0&nbsp;€.{" "}
      <Link
        href="/bon-cadeau"
        style={{ color: "#E6C35C", fontWeight: 600, textDecoration: "underline", whiteSpace: "nowrap" }}
      >
        Découvrir le bon cadeau&nbsp;→
      </Link>
    </p>
  );
}
