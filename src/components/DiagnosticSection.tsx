import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, Check, CheckCircle2, Copy, MessageCircle } from "lucide-react";
import { SERVICES, WHATSAPP_BASE_URL } from "../data/criaversoData";
import { cosmicAudio } from "../audio/cosmicAudio";
import { trackConversionEvent } from "../utils/analytics";

interface DiagnosticSectionProps {
  selectedServices: string[];
  onToggleService: (serviceTitle: string) => void;
}

interface FormErrors {
  name?: string;
  contact?: string;
  challenge?: string;
}

const DRAFT_STORAGE_KEY = "criaverso_diagnostic_draft_v1";

export function DiagnosticSection({
  selectedServices,
  onToggleService,
}: DiagnosticSectionProps) {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [contact, setContact] = useState("");
  const [challenge, setChallenge] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved) as Partial<
        Record<"name" | "company" | "contact" | "challenge", string>
      >;
      if (parsed.name) setName(parsed.name);
      if (parsed.company) setCompany(parsed.company);
      if (parsed.contact) setContact(parsed.contact);
      if (parsed.challenge) setChallenge(parsed.challenge);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ name, company, contact, challenge })
      );
    } catch {
      // ignore storage errors
    }
  }, [name, company, contact, challenge]);

  const buildBriefText = () => {
    const frentes =
      selectedServices.length > 0
        ? selectedServices.join(", ")
        : "Diagnóstico completo";
    return [
      "Olá! Vim pelo site da Criaverso Marketing.",
      name.trim() ? `Nome: ${name.trim()}` : "",
      company.trim() ? `Empresa: ${company.trim()}` : "",
      contact.trim() ? `Contato: ${contact.trim()}` : "",
      `Frentes de interesse: ${frentes}`,
      challenge.trim() ? `Momento atual: ${challenge.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  };

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(buildBriefText());
      setCopied(true);
      trackConversionEvent("criaverso_copy_brief", {
        services_count: selectedServices.length,
      });
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handleCopyAndOpenWhatsApp = async () => {
    try {
      await navigator.clipboard.writeText(buildBriefText());
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // clipboard permission may be restricted; still opens WhatsApp
    }
    trackConversionEvent("criaverso_whatsapp_click", {
      location: "diagnostic_summary",
      services: selectedServices,
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FormErrors = {};

    if (name.trim().length < 2) {
      nextErrors.name = "Informe seu nome para iniciarmos a análise.";
    }

    const cleanedContact = contact.trim();
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedContact);
    const digitsCount = cleanedContact.replace(/\D/g, "").length;
    if (!isValidEmail && digitsCount < 10) {
      nextErrors.contact =
        "Digite um WhatsApp com DDD ou e-mail válido para retorno.";
    }

    if (challenge.trim().length < 8) {
      nextErrors.challenge =
        "Descreva brevemente o objetivo ou gargalo principal.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      cosmicAudio.playInteractionPulse("confirm");
      trackConversionEvent("criaverso_diagnostic_submit", {
        services: selectedServices,
        has_company: Boolean(company.trim()),
      });
      try {
        await navigator.clipboard.writeText(buildBriefText());
        setCopied(true);
        setTimeout(() => setCopied(false), 2600);
      } catch {
        // user can still click manual copy
      }
      setSubmitted(true);
    }
  };

  return (
    <section id="contato" className="py-20 sm:py-24 border-t border-sky-400/25">
      <div className="mx-auto max-w-[1160px] px-6">
        <div className="rounded-2xl border border-sky-400/35 bg-[#10162c]/90 backdrop-blur-sm p-6 sm:p-10 lg:p-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-medium tracking-wide bg-gradient-to-r from-[#38bdf8] via-[#a78bfa] to-[#f472b6] bg-clip-text text-transparent mb-3">
                  Próximo passo · Análise inicial
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white text-balance leading-tight">
                  Vamos estruturar o próximo nível do seu negócio?
                </h2>
                <p className="mt-4 text-base text-slate-200 leading-relaxed">
                  Conte brevemente o momento da sua empresa e selecione o que
                  precisa organizar primeiro — anúncios, marca, site ou
                  atendimento comercial.
                </p>
              </div>

              <div className="border-t border-sky-400/25 pt-6 space-y-3">
                <p className="text-sm font-medium text-slate-100">
                  Prefere falar direto agora?
                </p>
                <a
                  href={WHATSAPP_BASE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackConversionEvent("criaverso_whatsapp_click", {
                      location: "diagnostic_sidebar",
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#0369a1] via-[#6d28d9] to-[#a21caf] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-950/35 transition-transform duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b4ff]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Falar com a Criaverso no WhatsApp
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <p className="text-xs text-slate-300">
                  Atendimento direto sem intermediários · Resposta em horário
                  comercial
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              {submitted ? (
                <div role="status" className="space-y-5 pt-1">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="h-6 w-6 text-emerald-300 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="font-display text-xl font-semibold text-white">
                        Diagnóstico pronto para envio
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-200 leading-relaxed">
                        Organizamos seu resumo e ele já pode ser colado direto
                        na conversa do WhatsApp oficial da Criaverso.
                      </p>
                    </div>
                  </div>

                  <div className="border-y border-sky-400/25 py-4 text-sm text-slate-200 space-y-1.5">
                    <p>
                      <span className="text-slate-300">Contato:</span> {name}{" "}
                      {company ? `(${company})` : ""} · {contact}
                    </p>
                    <p>
                      <span className="text-slate-300">Frentes:</span>{" "}
                      {selectedServices.length > 0
                        ? selectedServices.join(", ")
                        : "Diagnóstico completo"}
                    </p>
                    <p className="text-slate-100 pt-1">
                      {challenge}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={WHATSAPP_BASE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleCopyAndOpenWhatsApp}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors duration-200 hover:bg-slate-200 whitespace-nowrap shrink-0"
                    >
                      Copiar e abrir WhatsApp
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyBrief}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-sky-400/40 px-4 py-2.5 text-sm font-medium text-slate-100 transition-colors duration-200 hover:border-[#00b4ff]/75 hover:text-white whitespace-nowrap shrink-0"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                          Resumo copiado
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          Copiar resumo
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="inline-flex items-center justify-center rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors duration-200 hover:text-white whitespace-nowrap shrink-0"
                    >
                      Editar dados
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-5"
                >
                  <div>
                    <span className="block text-sm font-medium text-slate-100 mb-2.5">
                      Quais frentes deseja priorizar?
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {SERVICES.map((service) => {
                        const active = selectedServices.includes(service.title);
                        return (
                          <button
                            key={service.id}
                            type="button"
                            onClick={() => onToggleService(service.title)}
                            aria-pressed={active}
                            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b4ff] ${
                              active
                                ? "border-[#00b4ff]/85 bg-gradient-to-r from-[#00b4ff]/20 via-[#7c3aed]/25 to-[#e81cff]/20 text-white"
                                : "border-sky-400/30 bg-[#141b36]/80 text-slate-200 hover:border-[#00b4ff]/70 hover:text-white"
                            }`}
                          >
                            {service.title}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="diag-name"
                        className="block text-sm font-medium text-slate-100 mb-1.5"
                      >
                        Seu nome
                      </label>
                      <input
                        id="diag-name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) {
                            setErrors((prev) => ({ ...prev, name: undefined }));
                          }
                        }}
                        placeholder="Ex: Mariana Costa"
                        className="w-full rounded-lg border border-sky-400/35 bg-[#141b36] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#00b4ff] focus:outline-none"
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-xs text-rose-300">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="diag-company"
                        className="block text-sm font-medium text-slate-100 mb-1.5"
                      >
                        Empresa ou projeto
                      </label>
                      <input
                        id="diag-company"
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Opcional"
                        className="w-full rounded-lg border border-sky-400/35 bg-[#141b36] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#00b4ff] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="diag-contact"
                      className="block text-sm font-medium text-slate-100 mb-1.5"
                    >
                      WhatsApp ou e-mail
                    </label>
                    <input
                      id="diag-contact"
                      type="text"
                      value={contact}
                      onChange={(e) => {
                        setContact(e.target.value);
                        if (errors.contact) {
                          setErrors((prev) => ({
                            ...prev,
                            contact: undefined,
                          }));
                        }
                      }}
                      placeholder="(21) 99999-9999 ou nome@empresa.com.br"
                      className="w-full rounded-lg border border-sky-400/35 bg-[#141b36] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#00b4ff] focus:outline-none"
                    />
                    {errors.contact && (
                      <p className="mt-1.5 text-xs text-rose-300">
                        {errors.contact}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="diag-challenge"
                      className="block text-sm font-medium text-slate-100 mb-1.5"
                    >
                      Qual é o principal gargalo hoje?
                    </label>
                    <textarea
                      id="diag-challenge"
                      rows={3}
                      value={challenge}
                      onChange={(e) => {
                        setChallenge(e.target.value);
                        if (errors.challenge) {
                          setErrors((prev) => ({
                            ...prev,
                            challenge: undefined,
                          }));
                        }
                      }}
                      placeholder="Ex: Precisamos gerar contatos mais qualificados no Google e melhorar nossa página de vendas."
                      className="w-full rounded-lg border border-sky-400/35 bg-[#141b36] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#00b4ff] focus:outline-none resize-none"
                    />
                    {errors.challenge && (
                      <p className="mt-1.5 text-xs text-rose-300">
                        {errors.challenge}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition-colors duration-200 hover:bg-slate-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                  >
                    Preparar diagnóstico e continuar
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
