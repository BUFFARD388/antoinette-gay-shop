"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Produit } from "@/lib/produits";
import CarteProduit from "@/components/CarteProduit";
import PhotoZoom from "@/components/PhotoZoom";
import { suivreConversionPrecommande } from "@/lib/googleAds";
import { SOURCES_PRECOMMANDE, REGEX_REF_PARRAIN } from "@/lib/sourcesPrecommande";
import { NOM_MAISON, DATE_LIVRAISON_PREVUE, FRAIS_PORT, SEUIL_PORT_GRATUIT } from "@/lib/config";

type LigneConfirmee = { slug: string; nom: string; quantite: number; numeros: number[] };

type Props = {
  produits: Produit[];
  compteursInitiaux: Record<string, number>;
};

const ETAPES = [
  {
    periode: "Les 6 derniers mois",
    titre: "Recherche & création",
    texte: "Mise au point des recettes, conception du packaging et de l'identité de la Maison, avant l'ouverture de la précommande.",
  },
  {
    periode: "Aujourd'hui",
    titre: "Précommande",
    texte: "Vous réservez votre bouteille numérotée, sans paiement — juste votre email et votre choix de cuvée.",
  },
  {
    periode: "2026 — début 2027",
    titre: "Agrément & atelier",
    texte: "Statut d'entrepositaire agréé obtenu et autorisation d'achat de l'alambic accordée (novembre 2026) : reste à recevoir l'alambic et à aménager l'atelier de production.",
  },
  {
    periode: "Début 2027",
    titre: "Distillation",
    texte: "Première distillation et mise en bouteille des cuvées précommandées.",
  },
  {
    periode: `Livraison ${DATE_LIVRAISON_PREVUE}`,
    titre: "Expédition",
    texte: "Vous êtes contacté·e par email pour finaliser et régler votre commande avant expédition.",
  },
];

// Sélection pour le bandeau défilant (26/09/2026) : 2 photos par produit
// (la photo principale + un détail), parmi les vraies photos déjà en place
// sur les fiches produit depuis le même jour (voir lib/produits.ts). Le
// 26/09/2026 (2), sur demande de Laurent, 3 photos d'archive (déjà présentes
// dans la galerie de app/notre-histoire/page.tsx depuis le 21/09/2026) ont
// été intercalées régulièrement parmi les photos produit, pour relier
// visuellement l'histoire familiale (Passage Gay, Tour Métallique de
// Fourvière) à la création du gin. Complété le 26/09/2026 (3) avec 2 photos
// d'archive supplémentaires (le portail du Passage Gay, le bâtiment de
// l'Observatoire — déjà présentes dans la galerie Notre Histoire depuis le
// 23/08/2026, mais pas encore reprises dans ce bandeau), 5 au total.
// Complété le 26/09/2026 (4) avec 3 photos du chantier de construction de la
// Tour (1892-1894, nouvellement ajoutées à la galerie Notre Histoire), sur
// demande de Laurent — 8 photos d'archive au total, soit autant que de
// photos produit. La cadence est donc passée d'une alternance irrégulière à
// une stricte alternance produit/archive sur tout le bandeau. Ces photos ont
// un traitement visuel distinct (teinte sépia, légende différente) et
// renvoient vers /notre-histoire plutôt que vers une fiche produit — champ
// `archive: true` et `href` dédié, au lieu du `slug` utilisé pour les
// photos produit.
const PHOTOS_BANDEAU = [
  {
    slug: "fragola",
    nom: "Le Jardin de l'Angélique",
    href: "/produits/fragola",
    src: "/images/fragola-1.jpg",
    alt: "Bouteille 70cl du Jardin de l'Angélique, de face",
  },
  {
    archive: true,
    nom: "Depuis 1861 — La Tour Métallique",
    href: "/notre-histoire",
    src: "/images/histoire-photo-tour-metallique.jpg",
    alt: "Photo d'époque de la Tour Métallique de Fourvière, telle que la connaissaient Pierre et Antoinette Gay",
  },
  {
    slug: "fragola",
    nom: "Le Jardin de l'Angélique",
    href: "/produits/fragola",
    src: "/images/fragola-3.jpg",
    alt: "Détail du cachet de cire du Jardin de l'Angélique",
  },
  {
    archive: true,
    nom: "Le portail du Passage Gay",
    href: "/notre-histoire",
    src: "/images/histoire-entree.jpg",
    alt: "Photo d'époque de l'entrée du Passage Gay — restaurant, observatoire, vue merveilleuse",
  },
  {
    archive: true,
    nom: "La Tour en miniature",
    href: "/notre-histoire",
    src: "/images/histoire-miniature-tour-4-faces.jpg",
    alt: "Miniature de la Tour Métallique de Fourvière, vendue autrefois dans le magasin de souvenirs de la famille, vue sous ses quatre faces",
  },
  {
    archive: true,
    nom: "Pierre Gay, le Passage Gay",
    href: "/notre-histoire",
    src: "/images/histoire-pierre-gay-bandeau.jpg",
    alt: "Portrait d'époque de Pierre Gay, carte de visite annotée « Le propriétaire, Mr Gay »",
  },
  {
    archive: true,
    nom: "Antoinette Gay, la propriétaire",
    href: "/notre-histoire",
    src: "/images/histoire-antoinette-gay-bandeau.jpg",
    alt: "Portrait d'époque d'Antoinette Gay, carte de visite annotée « La propriétaire, Madame Gay »",
  },
  {
    slug: "rhubarbe",
    nom: "Le Secret d'Antoinette",
    href: "/produits/rhubarbe",
    src: "/images/rhubarbe-1.jpg",
    alt: "Bouteille 70cl du Secret d'Antoinette, de face",
  },
  {
    archive: true,
    nom: "Passage Gay, à Fourvière",
    href: "/notre-histoire",
    src: "/images/histoire-gravure-observatoire.jpg",
    alt: "Gravure d'époque « Observatoire & Passage Gay », annonçant le plus riche des panoramas",
  },
  {
    slug: "rhubarbe",
    nom: "Le Secret d'Antoinette",
    href: "/produits/rhubarbe",
    src: "/images/rhubarbe-3.jpg",
    alt: "Détail du cachet de cire du Secret d'Antoinette",
  },
  {
    archive: true,
    nom: "Le bâtiment de l'Observatoire",
    href: "/notre-histoire",
    src: "/images/histoire-batiment.jpg",
    alt: "Photo d'époque de l'entrée principale de la Tour Métallique, avec ses tourelles et sa véranda",
  },
  {
    slug: "decembre",
    nom: "Le Vœu d'Antoinette",
    href: "/produits/decembre",
    src: "/images/decembre-1.jpg",
    alt: "Bouteille 70cl du Vœu d'Antoinette, de face",
  },
  {
    archive: true,
    nom: "Notre histoire familiale",
    href: "/notre-histoire",
    src: "/images/histoire-carte-buchin-gay.jpg",
    alt: "Carte d'époque de la Tour Métallique au nom de Buchin-Gay, le même nom que Pauline Gay Bûchin",
  },
  {
    slug: "decembre",
    nom: "Le Vœu d'Antoinette",
    href: "/produits/decembre",
    src: "/images/decembre-3.jpg",
    alt: "Détail du cachet de cire du Vœu d'Antoinette",
  },
  {
    archive: true,
    nom: "1892 — La Tour en chantier",
    href: "/notre-histoire",
    src: "/images/histoire-chantier-base.jpg",
    alt: "Photo d'époque de la base de la Tour Métallique en construction, sous son échafaudage",
  },
  {
    slug: "coffret-decouverte",
    nom: "Coffret Découverte",
    href: "/produits/coffret-decouverte",
    src: "/images/coffret-decouverte-1.jpg",
    alt: "Coffret Découverte avec ses 3 mignonnettes 20cl",
  },
  {
    archive: true,
    nom: "Le pavillon en construction",
    href: "/notre-histoire",
    src: "/images/histoire-chantier-pavillon.jpg",
    alt: "Photo d'époque du pavillon d'entrée de la Tour Métallique en cours de construction",
  },
  {
    slug: "coffret-decouverte",
    nom: "Coffret Découverte",
    href: "/produits/coffret-decouverte",
    src: "/images/coffret-decouverte-3.jpg",
    alt: "Détail des 3 cachets de cire du Coffret Découverte",
  },
  {
    archive: true,
    nom: "La Tour, encore en chantier",
    href: "/notre-histoire",
    src: "/images/histoire-chantier-rue.jpg",
    alt: "Photo d'époque de la Tour Métallique presque achevée, encore cernée d'échafaudages",
  },
];

const FAQ = [
  {
    q: "Est-ce que je suis débité·e maintenant ?",
    r: "Non. Cette précommande ne prend aucun paiement. Elle sert à réserver votre place et à mesurer l'intérêt pour chaque cuvée avant le vrai lancement.",
  },
  {
    q: "Quand vais-je payer ?",
    r: `Vous serez recontacté·e par email avant l'expédition (${DATE_LIVRAISON_PREVUE}) pour confirmer et régler votre commande. Aucun engagement ferme à ce stade.`,
  },
  {
    q: "Le numéro de série m'engage-t-il à acheter ?",
    r: "Non, c'est une réservation de priorité, pas un achat. Vous restez libre de ne pas donner suite au moment du vrai lancement.",
  },
  {
    q: "Quels sont les frais de port ?",
    r: `Compter environ ${(FRAIS_PORT / 100).toFixed(2)} € en point relais. Livraison offerte à partir de ${SEUIL_PORT_GRATUIT} produits précommandés.`,
  },
];

export default function CampagnePrecommande({ produits, compteursInitiaux }: Props) {
  const [panier, setPanier] = useState<Record<string, number>>({});
  const [compteurs, setCompteurs] = useState<Record<string, number>>(compteursInitiaux);
  const [email, setEmail] = useState("");
  const [prenom, setPrenom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [ageConfirme, setAgeConfirme] = useState(false);
  const [accepteContact, setAccepteContact] = useState(true);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState<LigneConfirmee[] | null>(null);
  // "Comment avez-vous connu la Maison ?" + identifiant de parrainage (?ref=prenom
  // dans le lien reçu), ajoutés le 18/10/2026. Le ref est gardé le temps de
  // l'onglet (sessionStorage) pour survivre à un détour par une autre page ;
  // il n'est envoyé qu'avec la précommande, sur validation du formulaire.
  // Message d'erreur du formulaire : mis en évidence et amené à l'écran quand
  // il apparaît (ajouté le 19/10/2026 : arrivé depuis "Notre histoire" sans
  // cuvée choisie, un visiteur ne voyait pas pourquoi la validation échouait).
  const boiteErreurRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (erreur) boiteErreurRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [erreur]);
  const [source, setSource] = useState("");
  const [parrain, setParrain] = useState("");
  // Option "C'est un cadeau" (bon cadeau, 02/11/2026) : la bouteille numérotée est
  // réservée par l'offrant, avec le nom du destinataire et le choix de livraison.
  // Le lien /?cadeau=1#formulaire (depuis la page /bon-cadeau) coche la case d'office.
  const [cadeau, setCadeau] = useState(false);
  const [destinataireNom, setDestinataireNom] = useState("");
  const [livraisonDestinataire, setLivraisonDestinataire] = useState(false);
  useEffect(() => {
    try {
      if (new URLSearchParams(window.location.search).get("cadeau") === "1") setCadeau(true);
    } catch {
      // sans importance : la case reste décochée
    }
  }, []);
  useEffect(() => {
    try {
      const depuisUrl = (new URLSearchParams(window.location.search).get("ref") || "").trim().toLowerCase();
      if (REGEX_REF_PARRAIN.test(depuisUrl)) {
        sessionStorage.setItem("ref_parrain", depuisUrl);
        setParrain(depuisUrl);
      } else {
        const stocke = sessionStorage.getItem("ref_parrain");
        if (stocke && REGEX_REF_PARRAIN.test(stocke)) setParrain(stocke);
      }
    } catch {
      // navigation privée / stockage bloqué : sans importance, le ref est facultatif
    }
  }, []);

  function ajouter(slug: string) {
    setPanier((p) => ({ ...p, [slug]: (p[slug] || 0) + 1 }));
  }

  function retirer(slug: string) {
    setPanier((p) => {
      const copie = { ...p };
      if (copie[slug] > 1) copie[slug] -= 1;
      else delete copie[slug];
      return copie;
    });
  }

  const totalArticles = Object.values(panier).reduce((a, b) => a + b, 0);
  const totalPrix = Object.entries(panier).reduce((sum, [slug, qte]) => {
    const p = produits.find((x) => x.slug === slug);
    return sum + (p ? p.prix * qte : 0);
  }, 0);
  const portOffert = totalArticles >= SEUIL_PORT_GRATUIT;
  const fraisPort = totalArticles > 0 && !portOffert ? FRAIS_PORT : 0;
  const totalAvecPort = totalPrix + fraisPort;

  function texteRecap() {
    const base = `${totalArticles} article${totalArticles > 1 ? "s" : ""} sélectionné${totalArticles > 1 ? "s" : ""} — ${(totalAvecPort / 100).toFixed(2)} € indicatif`;
    return base + (portOffert ? " (port offert)" : ` (dont ${(fraisPort / 100).toFixed(2)} € de port estimé)`);
  }

  async function soumettre(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);

    if (totalArticles === 0) {
      setErreur("Choisissez au moins une cuvée avant de valider votre précommande.");
      return;
    }
    if (!ageConfirme) {
      setErreur("Merci de confirmer que vous avez 18 ans ou plus.");
      return;
    }
    if (cadeau && !destinataireNom.trim()) {
      setErreur("Indiquez le prénom ou le nom de la personne à qui vous offrez la bouteille.");
      return;
    }

    setEnvoiEnCours(true);
    try {
      const res = await fetch("/api/precommande", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          prenom,
          telephone,
          ageConfirme,
          accepteContact,
          source: source || undefined,
          ref: parrain || undefined,
          cadeau: cadeau || undefined,
          destinataireNom: cadeau ? destinataireNom.trim() : undefined,
          livraisonDestinataire: cadeau ? livraisonDestinataire : undefined,
          panier: Object.entries(panier).map(([slug, quantite]) => ({ slug, quantite })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErreur(data.error || "Une erreur est survenue, réessaie dans un instant.");
        return;
      }
      setSucces(data.lignes);
      suivreConversionPrecommande(); // conversion Google Ads (12/10/2026)
      setCompteurs((c) => {
        const copie = { ...c };
        for (const ligne of data.lignes as LigneConfirmee[]) {
          copie[ligne.slug] = (copie[ligne.slug] || 0) + ligne.quantite;
        }
        return copie;
      });
      setPanier({});
    } catch {
      setErreur("Impossible de contacter le serveur. Vérifiez votre connexion et réessayez.");
    } finally {
      setEnvoiEnCours(false);
    }
  }

  return (
    <main style={{ maxWidth: 1000, margin: "0 auto", padding: "0 20px 80px" }}>
      {/* Héro — photo d'archive du vrai Passage Gay en fond, sous une teinte vert bouteille. */}
      <header style={heroSection}>
        <span style={badgePrecommande}>Précommande ouverte — livraison {DATE_LIVRAISON_PREVUE}</span>
        <h1
          style={{
            fontFamily: "var(--font-display), Georgia, serif",
            fontStyle: "italic",
            fontSize: 44,
            margin: "20px 0 8px",
            letterSpacing: 1,
            color: "#F3ECDA",
          }}
        >
          {NOM_MAISON}
          {/* Sous-titre SEO ajouté le 21/09/2026, dans le H1 lui-même (même
              principe que sousTitreSEO sur les produits, voir
              CarteProduit.tsx) : le H1 ne portait jusque-là que le nom de la
              marque, sans indiquer l'activité — mot-clé réel et visible. */}
          <span style={heroSousTitreH1}>Distillerie indépendante de Gin et de Pastis au nord de Lyon</span>
        </h1>

        <div style={{ marginTop: 10 }}>
          {/* Passé de <p> à <h2> le 21/09/2026 : c'est la phrase la plus
              riche en mots-clés réels de la page (Lyon, gins) —
              lui donner un vrai poids de sous-titre plutôt qu'un simple
              paragraphe. Style visuel inchangé (heroSousTitreLigne fixe déjà
              taille/graisse/marge en inline, donc aucun changement d'affichage
              en passant de <p> à <h2>). */}
          <h2 style={heroSousTitreLigne}>Gins locaux, élaborés et distillés au nord de Lyon.</h2>
          <p style={{ ...heroSousTitreLigne, margin: "4px 0 0" }}>
            Distillés avec du genièvre et des fruits frais.
          </p>
        </div>

        <p style={heroNouveaute}>
          Nouveau :{" "}
          <Link href="/produits/pastis" style={heroNouveauteLien}>
            L&apos;Apéro du Passage
          </Link>
          , notre pastis (100 bouteilles numérotées).
        </p>

        <div style={heroReassurance}>
          <p style={{ color: "#F3ECDA", fontWeight: 600, fontSize: 15.5, margin: "0 0 10px" }}>
            La toute première série est ouverte à la précommande !
          </p>
          <ul style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 6 }}>
            <li style={heroReassuranceItem}>Vos bouteilles sont limitées et numérotées.</li>
            <li style={heroReassuranceItem}>Zéro paiement aujourd&apos;hui : aucune carte bancaire demandée.</li>
            <li style={heroReassuranceItem}>
              Vous réservez votre place, nous vous recontactons avant l&apos;expédition.
            </li>
          </ul>
        </div>

        <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap", marginTop: 28 }}>
          <a href="#formulaire" style={btnHeroPrincipal}>
            Réserver ma bouteille (Gratuit)
          </a>
          <a href="#cuvees" style={btnHeroSecondaire}>
            Découvrir nos cuvées
          </a>
        </div>

        {/* Précision sous le bouton principal, ajoutée le 16/10/2026 à la
            demande de Laurent : ce que reçoit la personne qui réserve. */}
        <p style={heroNoteReservation}>
          Réservez à 0 € et recevez votre invitation exclusive pour la récupérer à la distillerie lors de notre
          soirée de lancement début 2027. (Option de livraison à domicile disponible).
        </p>
      </header>

      {/* Timeline */}
      <section style={timelineGrille}>
        {ETAPES.map((etape, i) => (
          <div key={etape.titre} style={etapeCarte}>
            <p style={{ fontSize: 12, letterSpacing: 1, color: "#C9971F", margin: 0, textTransform: "uppercase" }}>
              {String(i + 1).padStart(2, "0")} — {etape.periode}
            </p>
            <h3 style={{ fontFamily: "var(--font-display), Georgia, serif", margin: "6px 0" }}>
              {etape.titre}
            </h3>
            <p style={{ fontSize: 13, lineHeight: 1.5, margin: 0, color: "#3f5346" }}>{etape.texte}</p>
          </div>
        ))}
      </section>

      {/* Bandeau photos qui défile — remplace le 26/09/2026 le visuel IA de
          mise en situation, à la demande de Laurent, qui a maintenant de
          vraies photos pour les 4 produits. Bande continue façon "photomaton"
          (2 photos par produit : la photo principale + un détail), boucle
          CSS pure via app/globals.css (@keyframes bandeau-defile), en pause
          au survol et désactivée si `prefers-reduced-motion` est demandé.
          Chaque photo produit renvoie vers sa fiche produit. Depuis le
          26/09/2026 (2), 3 photos d'archive (Passage Gay, Tour Métallique,
          carte de famille) sont intercalées régulièrement, avec un léger
          traitement sépia et une légende différente, et renvoient vers
          /notre-histoire — pour relier visuellement l'histoire familiale à
          la création du gin. Le second jeu de photos (nécessaire pour
          boucler sans coupure) est masqué aux lecteurs d'écran (aria-hidden
          + tabIndex -1) pour ne pas dupliquer les liens perçus au
          clavier/lecteur d'écran. */}
      <div className="bandeauDefile" style={bandeauDefileConteneur}>
        <div className="bandeauDefileTrack" style={bandeauDefileTrack}>
          {[...PHOTOS_BANDEAU, ...PHOTOS_BANDEAU].map((photo, i) => {
            const dupliquee = i >= PHOTOS_BANDEAU.length;
            return (
              <Link
                key={`${photo.href}-${photo.src}-${i}`}
                href={photo.href}
                style={bandeauDefileItem}
                aria-hidden={dupliquee ? true : undefined}
                tabIndex={dupliquee ? -1 : undefined}
                aria-label={
                  dupliquee ? undefined : photo.archive ? `Découvrir notre histoire — ${photo.nom}` : `Découvrir ${photo.nom}`
                }
              >
                <img
                  src={photo.src}
                  alt={dupliquee ? "" : photo.alt}
                  style={photo.archive ? bandeauDefileImgArchive : bandeauDefileImg}
                />
                <span style={photo.archive ? bandeauDefileLabelArchive : bandeauDefileLabel}>{photo.nom}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Produits */}
      <section
        id="cuvees"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
          gap: 28,
          marginTop: 40,
          scrollMarginTop: 24,
        }}
      >
        {produits.map((p) => (
          <CarteProduit
            key={p.slug}
            produit={p}
            quantite={panier[p.slug] || 0}
            compteur={compteurs[p.slug] || 0}
            onAjouter={() => ajouter(p.slug)}
            onRetirer={() => retirer(p.slug)}
          />
        ))}
      </section>

      {/* Bloc "Notre histoire" ajouté le 23/09/2026 à la demande de Laurent,
          pour le référencement (recherches "Passage Gay", "Tour Métallique
          de Fourvière"). La page /notre-histoire porte déjà tout le récit
          détaillé (1861-1894, généalogie, photos d'archive) — ce bloc ne le
          duplique pas, il renvoie vers elle avec un texte de lien riche en
          mots-clés, pour renforcer le maillage interne plutôt que de créer
          un contenu concurrent sur la même page. Photo réutilisée depuis la
          galerie Notre Histoire (histoire-photo-tour-metallique.jpg, ajoutée
          le 21/09/2026). */}
      <section style={blocHistoire}>
        <div style={blocHistoireImageConteneur}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/histoire-photo-tour-metallique.jpg"
            alt="La Tour Métallique de Fourvière, à l'époque de Pierre et Antoinette Gay"
            style={blocHistoireImage}
          />
        </div>
        <div style={blocHistoireTexte}>
          <p style={blocHistoireEyebrow}>Depuis 1861</p>
          <h2 style={blocHistoireTitre}>Du Passage Gay à la Tour Métallique de Fourvière</h2>
          <p style={blocHistoireParagraphe}>
            Notre nom vient d&apos;une vraie histoire lyonnaise : Pierre puis Antoinette Gay, qui ont
            fait découvrir la colline de Fourvière aux voyageurs et participé à la construction de
            la Tour Métallique dans les années 1890, avant que leur descendance ne se lance
            aujourd&apos;hui dans la distillation.
          </p>
          {/* Photo de l'entrée du Passage Gay ajoutée le 13/10/2026 à la demande
              de Laurent, à côté de la Tour Métallique. Zoom plein écran au clic. */}
          <figure style={blocHistoireFigure}>
            <PhotoZoom
              src="/images/histoire-passage-gay-entree.jpg"
              alt="L'entrée du Passage Gay : observatoire, restaurant et vue panoramique, sur la colline de Fourvière"
              style={blocHistoireImage}
            />
            <figcaption style={blocHistoireLegende}>
              L&apos;entrée du Passage Gay : observatoire, restaurant et vue panoramique.
            </figcaption>
          </figure>
          <Link href="/notre-histoire" style={blocHistoireLien}>
            Découvrir l&apos;histoire complète du Passage Gay et de la Tour Métallique de Fourvière →
          </Link>
        </div>
      </section>

      <div style={{ textAlign: "center", marginTop: 48 }}>
        <a
          href="#formulaire"
          style={{
            display: "inline-block",
            background: "#17301F",
            color: "#F3ECDA",
            padding: "14px 28px",
            borderRadius: 4,
            textDecoration: "none",
            fontWeight: 600,
            letterSpacing: "0.03em",
          }}
        >
          Réserver ma bouteille (Gratuit)
        </a>
      </div>

      {/* Bloc "SEO local" ajouté le 14/09/2026 à la demande de Laurent : un
          court paragraphe de vrai texte visible, juste avant le formulaire
          de précommande, pour capter les recherches des Lyonnais sans faire
          de blog. Reprend les mots-clés déjà utilisés ailleurs sur le site
          (Lyon, Fourvière, Fête des Lumières) mais reste rigoureusement
          fidèle à la réalité : la Maison est au nord de Lyon (Neuville-sur-
          Saône), pas au cœur de Lyon, et le Passage Gay est le lieu de
          l'histoire familiale de 1861, pas l'adresse actuelle — la Maison ne
          vend pas sur place, elle expédie dans toute la France. Garder cette
          cohérence avec le JSON-LD (app/layout.tsx) et la fiche Google
          Business est important pour la crédibilité du référencement local. */}
      <section style={{ marginTop: 48 }}>
        <p style={texteSeoLocal}>
          Installée au nord de Lyon, la Maison Antoinette Gay perpétue un héritage familial
          initié par Pierre puis Antoinette Gay au Passage Gay, sur la colline de Fourvière, en
          1861. Notre distillerie indépendante élabore aujourd&apos;hui des gins haut de gamme à
          partir de baies de genièvre et de fruits frais. Que vous cherchiez un
          gin original lyonnais à offrir pour la Fête des Lumières ou un dry gin français
          de caractère, réservez dès maintenant votre bouteille numérotée de notre première
          édition, expédiée dans toute la France.
        </p>
      </section>

      {/* Bloc "Dans la presse" ajouté le 02/12/2026 : article de la Tribune de Lyon du
          30/11/2026 sur la Maison. On ne cite que le titre, le lien et une phrase de Laurent
          (pas de reprise du texte du journal). */}
      <section style={blocPresse}>
        <p style={presseEyebrow}>Dans la presse</p>
        <p style={presseTitre}>
          <a
            href="https://tribunedelyon.fr/restaurants-gastronomie/gin-lyonnais-antoinette-gay/"
            target="_blank"
            rel="noopener noreferrer"
            style={presseLien}
          >
            Bientôt un gin en hommage à la propriétaire de la tour métallique de Fourvière, Antoinette Gay
          </a>
        </p>
        <p style={presseSource}>La Tribune de Lyon, 30 novembre 2026</p>
        <p style={presseCitation}>
          « J&apos;aimerais coupler cette passion de la distillation avec l&apos;histoire familiale » — Laurent
          Buffard
        </p>
      </section>

      {/* Formulaire / confirmation */}
      <section id="formulaire" style={{ marginTop: 64, scrollMarginTop: 24 }}>
        {succes ? (
          <div style={panneauConfirmation}>
            <h2 style={{ fontFamily: "var(--font-display), Georgia, serif", marginTop: 0 }}>
              Précommande enregistrée{prenom ? `, ${prenom}` : ""} !
            </h2>
            <p>Voici les numéros de série attribués à votre précommande :</p>
            <ul style={{ paddingLeft: 20 }}>
              {succes.map((ligne) => (
                <li key={ligne.slug} style={{ marginBottom: 4 }}>
                  {ligne.nom} — n°{ligne.numeros.join(", n°")}
                </li>
              ))}
            </ul>
            <p style={{ fontSize: 14, color: "#3f5346" }}>
              Ce numéro est celui qui sera gravé en « Lot N° » sur l'étiquette de votre bouteille.
            </p>
            {cadeau && (
              <div style={boiteChoixCuvee}>
                <strong>Votre bon cadeau</strong>
                <span>
                  Votre bon est déjà rempli avec la cuvée, le numéro et le nom du destinataire.
                  Ouvre-le, vérifie-le, puis imprime-le (ou enregistre-le en PDF) et offre-le.
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {succes.flatMap((ligne) =>
                    ligne.numeros.map((num) => (
                      <Link
                        key={`${ligne.slug}-${num}`}
                        href={`/bon-cadeau/imprimer#${new URLSearchParams({
                          cuvee: ligne.nom,
                          n: String(num),
                          pour: destinataireNom.trim(),
                          de: prenom.trim(),
                        }).toString()}`}
                        target="_blank"
                        rel="noopener"
                        style={lienCuvees}
                      >
                        Imprimer le bon : {ligne.nom} n°{num}
                      </Link>
                    ))
                  )}
                </span>
              </div>
            )}

            <p style={{ fontSize: 14, color: "#3f5346" }}>
              Aucun paiement n'a été pris. Nous vous recontacterons par email avant l'expédition
              ({DATE_LIVRAISON_PREVUE}) pour confirmer et régler votre commande.
            </p>
          </div>
        ) : (
          <form onSubmit={soumettre} style={formulaire}>
            <h2 style={{ fontFamily: "var(--font-display), Georgia, serif", marginTop: 0 }}>
              Réserver ma précommande
            </h2>

            {totalArticles > 0 ? (
              <p style={{ fontSize: 14, color: "#3f5346" }}>{texteRecap()}</p>
            ) : (
              <div style={boiteChoixCuvee}>
                <strong>Première étape : choisissez au moins une cuvée.</strong>
                <span>
                  Utilise les boutons + / − sur les cuvées ci-dessus, puis reviens ici pour valider.{" "}
                  <a href="#cuvees" style={lienCuvees}>
                    Voir les cuvées
                  </a>
                </span>
              </div>
            )}

            <label style={champLabel}>
              Email *
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={champInput}
              />
            </label>

            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              <label style={{ ...champLabel, flex: 1, minWidth: 200 }}>
                Prénom
                <input
                  type="text"
                  value={prenom}
                  onChange={(e) => setPrenom(e.target.value)}
                  style={champInput}
                />
              </label>
              <label style={{ ...champLabel, flex: 1, minWidth: 200 }}>
                Téléphone (facultatif)
                <input
                  type="tel"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  style={champInput}
                />
              </label>
            </div>

            <label style={champLabel}>
              Comment avez-vous connu la Maison ? (facultatif)
              <select value={source} onChange={(e) => setSource(e.target.value)} style={{ ...champInput, background: "#fff" }}>
                <option value="">— Choisir —</option>
                {SOURCES_PRECOMMANDE.map((x) => (
                  <option key={x.valeur} value={x.valeur}>
                    {x.libelle}
                  </option>
                ))}
              </select>
            </label>

            <div style={blocCadeau}>
              <label style={champCase}>
                <input type="checkbox" checked={cadeau} onChange={(e) => setCadeau(e.target.checked)} />
                <span>
                  <strong>C&apos;est un cadeau</strong> : je réserve cette bouteille numérotée pour l&apos;offrir.
                </span>
              </label>
              {cadeau && (
                <>
                  <label style={champLabel}>
                    Prénom ou nom du destinataire *
                    <input
                      type="text"
                      value={destinataireNom}
                      maxLength={80}
                      onChange={(e) => setDestinataireNom(e.target.value)}
                      style={champInput}
                    />
                  </label>
                  <fieldset style={fieldsetCadeau}>
                    <legend style={{ fontSize: 13, color: "#3f5346", padding: "0 6px" }}>
                      Où doit aller la bouteille ?
                    </legend>
                    <label style={champCase}>
                      <input
                        type="radio"
                        name="livraisonCadeau"
                        checked={!livraisonDestinataire}
                        onChange={() => setLivraisonDestinataire(false)}
                      />
                      <span>À moi (ou retrait à la distillerie) : je la remets moi-même</span>
                    </label>
                    <label style={champCase}>
                      <input
                        type="radio"
                        name="livraisonCadeau"
                        checked={livraisonDestinataire}
                        onChange={() => setLivraisonDestinataire(true)}
                      />
                      <span>Directement chez le destinataire (nous vous demanderons son adresse)</span>
                    </label>
                  </fieldset>
                  <p style={noteCadeau}>
                    Le destinataire doit avoir 18 ans ou plus. Après validation, vous pourrez télécharger le bon
                    cadeau à imprimer, avec le numéro de la bouteille. Le règlement est demandé avant la remise ou
                    l&apos;envoi.
                  </p>
                </>
              )}
            </div>

            <label style={champCase}>
              <input type="checkbox" checked={ageConfirme} onChange={(e) => setAgeConfirme(e.target.checked)} />
              Je confirme avoir 18 ans ou plus.
            </label>

            <label style={champCase}>
              <input
                type="checkbox"
                checked={accepteContact}
                onChange={(e) => setAccepteContact(e.target.checked)}
              />
              J'accepte d'être recontacté·e par email au sujet de ma précommande.
            </label>

            {erreur && (
              <div ref={boiteErreurRef} role="alert" style={boiteErreur}>
                {erreur}
                {totalArticles === 0 && (
                  <>
                    {" "}
                    <a href="#cuvees" style={lienCuvees}>
                      Voir les cuvées
                    </a>
                  </>
                )}
              </div>
            )}

            <button type="submit" disabled={envoiEnCours} style={btnValider}>
              {envoiEnCours ? "Envoi..." : "Valider ma précommande"}
            </button>
          </form>
        )}
      </section>

      {/* FAQ */}
      <section style={{ marginTop: 64 }}>
        <h2 style={{ fontFamily: "var(--font-display), Georgia, serif" }}>Questions fréquentes</h2>
        {FAQ.map((item) => (
          <div key={item.q} style={{ marginBottom: 20 }}>
            <p style={{ fontWeight: 600, margin: "0 0 4px" }}>{item.q}</p>
            <p style={{ fontSize: 14, lineHeight: 1.6, margin: 0, color: "#3f5346" }}>{item.r}</p>
          </div>
        ))}
      </section>

      {/* Barre flottante */}
      {totalArticles > 0 && !succes && (
        <div style={panierFlottant}>
          <span>{texteRecap()}</span>
          <a href="#formulaire" style={btnCommander}>
            Réserver ma précommande
          </a>
        </div>
      )}
    </main>
  );
}

const bandeauDefileConteneur: React.CSSProperties = {
  marginTop: 56,
  overflow: "hidden",
  borderRadius: 4,
  background: "#1F3D2E",
  padding: "18px 0",
};

const bandeauDefileTrack: React.CSSProperties = {
  display: "flex",
  gap: 14,
  width: "fit-content",
  padding: "0 14px",
};

const bandeauDefileItem: React.CSSProperties = {
  position: "relative",
  display: "block",
  height: "clamp(170px, 30vw, 260px)",
  flexShrink: 0,
  borderRadius: 4,
  overflow: "hidden",
};

const bandeauDefileImg: React.CSSProperties = {
  height: "100%",
  width: "auto",
  display: "block",
};

const bandeauDefileLabel: React.CSSProperties = {
  position: "absolute",
  left: 0,
  right: 0,
  bottom: 0,
  margin: 0,
  padding: "6px 10px",
  fontSize: 11,
  letterSpacing: 0.3,
  color: "#F3ECDA",
  fontFamily: "var(--font-ui), Arial, sans-serif",
  background: "linear-gradient(to top, rgba(20,38,29,0.85), rgba(20,38,29,0))",
};

// Photos d'archive intercalées le 26/09/2026 (2) : même gabarit que les
// photos produit, mais teinte sépia (`filter`) et légende dorée en
// italique pour signaler d'un coup d'œil qu'il s'agit d'une photo d'époque
// et non d'un produit — incite à cliquer vers /notre-histoire plutôt que
// vers une fiche produit.
const bandeauDefileImgArchive: React.CSSProperties = {
  ...bandeauDefileImg,
  filter: "sepia(0.55) contrast(1.05) brightness(0.92)",
};

const bandeauDefileLabelArchive: React.CSSProperties = {
  ...bandeauDefileLabel,
  color: "#F3D9A0",
  fontStyle: "italic",
  background: "linear-gradient(to top, rgba(40,28,10,0.88), rgba(40,28,10,0))",
};

const badgePrecommande: React.CSSProperties = {
  display: "inline-block",
  background: "#C9971F",
  color: "#1F3D2E",
  fontWeight: 600,
  fontSize: 12,
  letterSpacing: 0.5,
  padding: "6px 14px",
  borderRadius: 999,
};

const heroSection: React.CSSProperties = {
  textAlign: "center",
  padding: "64px 24px 48px",
  marginTop: 8,
  borderRadius: 4,
  // Vue prise depuis le sommet de la Tour Métallique (archive fournie par Laurent) —
  // en bandeau, sous une teinte vert bouteille pour rester lisible.
  backgroundImage:
    "linear-gradient(160deg, rgba(20,38,29,0.62), rgba(31,61,46,0.52)), url('/images/hero-vue-tour.jpg')",
  backgroundSize: "cover",
  backgroundPosition: "center 55%",
};

const heroSousTitreLigne: React.CSSProperties = {
  color: "#F3ECDA",
  fontSize: 17,
  lineHeight: 1.5,
  fontWeight: 500,
  margin: 0,
};

const heroSousTitreH1: React.CSSProperties = {
  display: "block",
  fontFamily: "var(--font-ui), Arial, sans-serif",
  fontStyle: "normal",
  fontSize: 17,
  fontWeight: 500,
  letterSpacing: 0.2,
  color: "#e7cd93",
  marginTop: 6,
};

const heroReassurance: React.CSSProperties = {
  maxWidth: 440,
  margin: "26px auto 0",
  textAlign: "left",
};

const heroReassuranceItem: React.CSSProperties = {
  color: "#dce6de",
  fontSize: 14,
  lineHeight: 1.5,
};

const heroNoteReservation: React.CSSProperties = {
  color: "#dce6de",
  fontSize: 14,
  lineHeight: 1.55,
  maxWidth: 560,
  margin: "16px auto 0",
  textAlign: "center",
};

const heroNouveaute: React.CSSProperties = {
  color: "#F3ECDA",
  fontSize: 15,
  lineHeight: 1.5,
  margin: "14px 0 0",
};

const heroNouveauteLien: React.CSSProperties = {
  color: "#e7cd93",
  fontWeight: 700,
  textDecoration: "underline",
  textUnderlineOffset: 3,
};

const blocPresse: React.CSSProperties = {
  marginTop: 48,
  padding: "28px 20px",
  textAlign: "center",
  borderTop: "1px solid #e0d3ac",
  borderBottom: "1px solid #e0d3ac",
};

const presseEyebrow: React.CSSProperties = {
  fontFamily: "var(--font-ui), Arial, sans-serif",
  fontSize: 13,
  fontWeight: 600,
  letterSpacing: 0.6,
  color: "#93670f",
  textTransform: "uppercase",
  margin: "0 0 10px",
};

const presseTitre: React.CSSProperties = {
  fontFamily: "var(--font-display), Georgia, serif",
  fontSize: 21,
  lineHeight: 1.4,
  maxWidth: 640,
  margin: "0 auto 8px",
  textWrap: "balance",
};

const presseLien: React.CSSProperties = {
  color: "#1F3D2E",
  textDecoration: "underline",
  textUnderlineOffset: 3,
};

const presseSource: React.CSSProperties = {
  fontSize: 13,
  color: "#5b6f63",
  margin: "0 0 14px",
};

const presseCitation: React.CSSProperties = {
  fontSize: 14.5,
  fontStyle: "italic",
  lineHeight: 1.6,
  color: "#3f5346",
  maxWidth: 560,
  margin: "0 auto",
};

const btnHeroPrincipal: React.CSSProperties = {
  display: "inline-block",
  background: "#C9971F",
  color: "#1F3D2E",
  textDecoration: "none",
  padding: "13px 26px",
  fontWeight: 700,
  fontSize: 14.5,
};

const btnHeroSecondaire: React.CSSProperties = {
  display: "inline-block",
  background: "transparent",
  color: "#F3ECDA",
  textDecoration: "none",
  padding: "13px 26px",
  fontWeight: 600,
  fontSize: 14.5,
  border: "1px solid rgba(243,236,218,0.55)",
};

const timelineGrille: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
  gap: 16,
  marginTop: 16,
};

const etapeCarte: React.CSSProperties = {
  border: "1px solid #e0d3ac",
  padding: 18,
  background: "#fff",
};

const texteSeoLocal: React.CSSProperties = {
  fontSize: 15,
  lineHeight: 1.7,
  color: "#3f5346",
  maxWidth: 760,
  margin: "0 auto",
  textAlign: "center",
};

// Styles du bloc "Notre histoire" (page d'accueil, ajouté le 23/09/2026) —
// même esprit visuel que la section "Le mot du fondateur" de la page
// /notre-histoire (photo + texte côte à côte, qui s'empilent sur mobile).
const blocHistoire: React.CSSProperties = {
  marginTop: 56,
  display: "flex",
  gap: 32,
  alignItems: "center",
  flexWrap: "wrap",
  padding: "32px 0",
  borderTop: "1px solid #e0d3ac",
  borderBottom: "1px solid #e0d3ac",
};

const blocHistoireImageConteneur: React.CSSProperties = {
  flex: "1 1 320px",
  minWidth: 280,
};

const blocHistoireImage: React.CSSProperties = {
  width: "100%",
  height: "auto",
  display: "block",
  borderRadius: 2,
};

const blocHistoireTexte: React.CSSProperties = {
  flex: "1 1 360px",
  minWidth: 280,
};

const blocHistoireEyebrow: React.CSSProperties = {
  fontFamily: "var(--font-ui), Arial, sans-serif",
  fontSize: 13,
  fontWeight: 600,
  letterSpacing: 0.6,
  color: "#93670f",
  textTransform: "uppercase",
  margin: "0 0 8px",
};

const blocHistoireTitre: React.CSSProperties = {
  fontFamily: "var(--font-display), Georgia, serif",
  fontSize: 26,
  fontWeight: 600,
  color: "#1F3D2E",
  margin: "0 0 14px",
  textWrap: "balance",
};

const blocHistoireParagraphe: React.CSSProperties = {
  fontSize: 15,
  lineHeight: 1.7,
  color: "#3f5346",
  margin: "0 0 18px",
};

const blocHistoireFigure: React.CSSProperties = {
  margin: "0 0 18px",
};

const blocHistoireLegende: React.CSSProperties = {
  fontSize: 12.5,
  color: "#5b6f63",
  marginTop: 6,
};

const blocHistoireLien: React.CSSProperties = {
  display: "inline-block",
  color: "#1F3D2E",
  fontWeight: 600,
  fontSize: 14.5,
  textDecoration: "underline",
  textUnderlineOffset: 3,
};

const formulaire: React.CSSProperties = {
  border: "1px solid #C9971F",
  background: "#fff",
  padding: 32,
  maxWidth: 560,
  margin: "0 auto",
  display: "flex",
  flexDirection: "column",
  gap: 14,
};

const panneauConfirmation: React.CSSProperties = {
  border: "1px solid #1F3D2E",
  background: "#fff",
  padding: 32,
  maxWidth: 560,
  margin: "0 auto",
};

const champLabel: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 6,
  fontSize: 13,
  color: "#3f5346",
};

const champInput: React.CSSProperties = {
  padding: "10px 12px",
  border: "1px solid #C9971F",
  fontSize: 15,
  fontFamily: "inherit",
};

const boiteChoixCuvee: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 4,
  background: "#FBF3DC",
  border: "1px solid #C9971F",
  padding: "12px 14px",
  fontSize: 14,
  lineHeight: 1.5,
  color: "#1F3D2E",
};

const boiteErreur: React.CSSProperties = {
  background: "#FBE9E5",
  border: "1px solid #a13d2f",
  color: "#7d2a1e",
  padding: "12px 14px",
  fontSize: 14,
  fontWeight: 600,
  lineHeight: 1.5,
};

const lienCuvees: React.CSSProperties = { color: "#1F3D2E", fontWeight: 700, textDecoration: "underline" };

const champCase: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  fontSize: 13,
};

const btnValider: React.CSSProperties = {
  background: "#1F3D2E",
  color: "#fff",
  border: "none",
  padding: "12px 20px",
  fontWeight: 600,
  cursor: "pointer",
  marginTop: 8,
};

const panierFlottant: React.CSSProperties = {
  position: "fixed",
  bottom: 0,
  left: 0,
  right: 0,
  background: "#1F3D2E",
  color: "#fff",
  padding: 16,
  display: "flex",
  justifyContent: "center",
  gap: 24,
  alignItems: "center",
  flexWrap: "wrap",
};

const blocCadeau: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 12,
  background: "#FBF3DC",
  border: "1px solid #C9971F",
  padding: "12px 14px",
};

const fieldsetCadeau: React.CSSProperties = {
  border: "1px solid #e0d3ac",
  display: "flex",
  flexDirection: "column",
  gap: 8,
  padding: "10px 12px",
  margin: 0,
};

const noteCadeau: React.CSSProperties = {
  fontSize: 12.5,
  lineHeight: 1.5,
  color: "#3f5346",
  margin: 0,
};

const btnCommander: React.CSSProperties = {
  background: "#C9971F",
  color: "#1F3D2E",
  border: "none",
  padding: "10px 24px",
  fontWeight: 700,
  cursor: "pointer",
  textDecoration: "none",
};
