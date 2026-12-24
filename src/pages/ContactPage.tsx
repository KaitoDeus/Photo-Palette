import React, { useEffect } from "react";
import { ArrowUpRight, Facebook, Instagram, Mail } from "lucide-react";
import avatar from "../assets/about/avatar.webp";

const ContactPage: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-paper min-h-screen py-12 lg:py-20">
      <div className="max-w-lg mx-auto px-4 sm:px-6">
        <div className="bg-surface border border-rule rounded-2xl p-8 space-y-8">
          <div className="text-center space-y-4">
            <h1 className="text-2xl font-semibold text-ink">Liên hệ</h1>

            <div className="w-24 h-24 rounded-full overflow-hidden border border-rule mx-auto">
              <img
                src={avatar}
                alt="Võ Anh Khải"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="font-semibold text-ink">Võ Anh Khải</div>
              <div className="font-mono-meta text-xs text-meta mt-0.5">
                @KaitoDeus
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <a
              href="mailto:khaivo300605@gmail.com"
              className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-paper border border-rule hover:border-accent/40 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-accent-soft text-accent flex items-center justify-center shrink-0">
                  <Mail size={16} strokeWidth={1.6} />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-ink truncate">
                    khaivo300605@gmail.com
                  </div>
                </div>
              </div>
              <ArrowUpRight size={16} className="text-meta shrink-0" />
            </a>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href="https://www.facebook.com/kaitovo8952/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 p-3 rounded-xl bg-paper border border-rule hover:border-accent/40 text-sm font-medium text-ink transition-colors"
              >
                <Facebook size={16} strokeWidth={1.6} className="text-muted" />
                <span>Facebook</span>
              </a>
              <a
                href="https://www.instagram.com/_kai.desu/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 p-3 rounded-xl bg-paper border border-rule hover:border-accent/40 text-sm font-medium text-ink transition-colors"
              >
                <Instagram size={16} strokeWidth={1.6} className="text-muted" />
                <span>Instagram</span>
              </a>
            </div>
          </div>

          <div className="border-t border-rule pt-6 space-y-2.5">
            <a
              href="https://www.instagram.com/photopalette_vn/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between p-3.5 rounded-xl border border-rule hover:border-accent/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Instagram size={17} strokeWidth={1.6} className="text-accent" />
                <div>
                  <div className="text-sm font-medium text-ink">
                    @photopalette_vn
                  </div>
                  <div className="text-xs text-meta">Instagram</div>
                </div>
              </div>
              <ArrowUpRight size={16} className="text-meta" />
            </a>

            <a
              href="https://www.facebook.com/photopalettevn"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between p-3.5 rounded-xl border border-rule hover:border-accent/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Facebook size={17} strokeWidth={1.6} className="text-muted" />
                <div>
                  <div className="text-sm font-medium text-ink">
                    Photo Palette VN
                  </div>
                  <div className="text-xs text-meta">Facebook Page</div>
                </div>
              </div>
              <ArrowUpRight size={16} className="text-meta" />
            </a>

            <a
              href="https://www.tiktok.com/@photopalette_vn"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between p-3.5 rounded-xl border border-rule hover:border-accent/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-[17px] h-[17px] text-ink"
                  aria-hidden="true"
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
                <div>
                  <div className="text-sm font-medium text-ink">
                    @photopalette_vn
                  </div>
                  <div className="text-xs text-meta">TikTok</div>
                </div>
              </div>
              <ArrowUpRight size={16} className="text-meta" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
