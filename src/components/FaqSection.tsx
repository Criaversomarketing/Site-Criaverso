import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FAQ_ITEMS } from "../data/criaversoData";
import { cosmicAudio } from "../audio/cosmicAudio";

export function FaqSection() {
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  return (
    <section
      id="duvidas"
      className="mx-auto max-w-[1160px] px-6 py-20 border-t border-sky-400/25"
    >
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-xs font-medium tracking-wide bg-gradient-to-r from-[#38bdf8] via-[#a78bfa] to-[#f472b6] bg-clip-text text-transparent mb-3">
            Dúvidas frequentes
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white text-balance">
            Transparência antes da primeira reunião
          </h2>
          <p className="mt-4 text-base text-slate-200 leading-relaxed">
            Respostas objetivas sobre prazos, estrutura mínima, investimento em
            mídia e formato de acompanhamento.
          </p>
        </div>

        <div className="lg:col-span-7 divide-y divide-sky-400/25 border-y border-sky-400/25">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="py-5">
                <button
                  type="button"
                  onClick={() => {
                    cosmicAudio.playInteractionPulse(
                      isOpen ? "collapse" : "expand"
                    );
                    setOpenId(isOpen ? "" : item.id);
                  }}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded"
                >
                  <span className="font-display text-base sm:text-lg font-medium text-white">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 text-slate-300 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-sky-300" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 pr-8 text-sm sm:text-base text-slate-200 leading-relaxed">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
