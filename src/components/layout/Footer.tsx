import React from "react";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Headphones,
  ChevronRight,
} from "lucide-react";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer id="contact" className="bg-[#0B1528] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Colonne 1 : Marque & Coordonnées */}
          <div className="lg:col-span-4 space-y-5">
            <Logo variant="dark" showTagline={false} showImage={false} />
            <p className="text-sm leading-relaxed text-slate-400">
              Votre destination de confiance pour l&apos;équipement de la maison en Algérie.
              Produits authentiques des plus grandes marques, garantis jusqu&apos;à 24 mois
              (marques disponibles en Algérie) avec livraison rapide dans les 58 wilayas.
            </p>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5 text-slate-300">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>Route L&apos;Azizi, Makhloufe, Bouzred, Hocine, N 22 El kahnar, ANNABA</span>
              </li>
              <li className="flex items-center gap-2.5 text-slate-300">
                <Phone className="h-4 w-4 shrink-0 text-emerald-400" />
                <a href="tel:+213793722648" className="hover:text-white transition-colors">
                  0793 72 26 48
                </a>
              </li>
              <li className="flex items-center gap-2.5 text-slate-300">
                <Mail className="h-4 w-4 shrink-0 text-emerald-400" />
                <a
                  href="mailto:electromenagermonde@gmail.com"
                  className="hover:text-white transition-colors"
                >
                  electromenagermonde@gmail.com
                </a>
              </li>
            </ul>
          </div>

          {/* Colonne 2 : Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: "Accueil", href: "#" },
                { label: "Catégories", href: "#categories" },
                { label: "Marques partenaires", href: "#marques" },
                { label: "Promotions du moment", href: "#promotions" },
                { label: "Paiement échelonné", href: "#paiement" },
              ].map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-slate-400 transition-colors hover:text-emerald-400"
                  >
                    <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Colonne 3 : Informations & Services */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Informations &amp; Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: "Garantie jusqu'à 24 mois (Algérie)", href: "#engagements" },
                { label: "Livraison sécurisée 58 Wilayas", href: "#engagements" },
                { label: "Conditions de paiement facile", href: "#paiement" },
                { label: "Paiement à la livraison (COD)", href: "#paiement" },
                { label: "Service Après-Vente officiel", href: "#engagements" },
              ].map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-slate-400 transition-colors hover:text-emerald-400"
                  >
                    <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Colonne 4 : Assistance directe */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Service Client
            </h3>
            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              Une question sur un appareil ou sur les modalités de paiement ? Notre équipe vous
              répond rapidement.
            </p>
            <div className="mt-4 space-y-2.5">
              <a
                href="https://wa.me/213793722648"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:border-emerald-500/40 hover:bg-white/[0.09]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
                  <MessageCircle className="h-4 w-4" />
                </span>
                <span>Contacter sur WhatsApp</span>
              </a>
              <a
                href="tel:+213793722648"
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:border-emerald-500/40 hover:bg-white/[0.09]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
                  <Headphones className="h-4 w-4" />
                </span>
                <span>Appeler un conseiller</span>
              </a>
            </div>
          </div>
        </div>

        {/* Barre inférieure */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Électroménager Monde. Tous droits réservés.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>Paiement à la livraison</span>
            <span className="text-slate-600">•</span>
            <span>Paiement facilité</span>
            <span className="text-slate-600">•</span>
            <span className="text-emerald-400 font-medium">Algérie — 58 Wilayas</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
