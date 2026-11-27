import { useEffect, useState } from "react";
import { MotionConfig, motion, type Variants } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Compass,
  Menu,
  MessageCircle,
  Network,
  Palette,
  Quote,
  Target,
  TrendingUp,
  Video,
  X,
} from "lucide-react";
import { Starfield } from "./components/Starfield";
import { FaqSection } from "./components/FaqSection";
import { DiagnosticSection } from "./components/DiagnosticSection";
import { CosmicSoundToggle } from "./components/CosmicSoundToggle";
import { AnimatedCounter } from "./components/AnimatedCounter";
import { cosmicAudio } from "./audio/cosmicAudio";
import { trackConversionEvent } from "./utils/analytics";
import {
  CASE_STUDIES,
  ENGAGEMENT_MODELS,
  PROCESS_STEPS,
  SERVICES,
  SOCIAL_PROOF_METRICS,
  TESTIMONIALS,
  WHATSAPP_BASE_URL,
  type ServiceItem,
  type ServicePillar,
} from "./data/criaversoData";

function ServiceIcon({ id }: { id: ServiceItem["id"] }) {
  const iconClass = "h-5 w-5 text-sky-300";
  switch (id) {
    case "trafego-pago":
      return <Target className={iconClass} aria-hidden="true" />;
    case "conteudo":
      return <Video className={iconClass} aria-hidden="true" />;
    case "branding":
      return <Palette className={iconClass} aria-hidden="true" />;
    case "paginas-web":
      return <Code2 className={iconClass} aria-hidden="true" />;
    case "consultoria-comercial":
      return <TrendingUp className={iconClass} aria-hidden="true" />;
    case "ecossistema-digital":
    default:
      return <Network className={iconClass} aria-hidden="true" />;
  }
}

const PILLAR_FILTERS: { id: "todos" | ServicePillar; label: string }[] = [
  { id: "todos", label: "Todas as frentes" },
  { id: "aquisicao", label: "Aquisição & Comercial" },
  { id: "marca", label: "Marca & Conteúdo" },
  { id: "tecnologia", label: "Web & Integrações" },
];

const servicesGridVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const serviceCardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

export default function App() {
  const [selectedServices, setSelectedServices] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem("criaverso_selected_services_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return ["Gestão de Tráfego Pago"];
  });
  const [pillarFilter, setPillarFilter] = useState<"todos" | ServicePillar>(
    "todos"
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroImageError, setHeroImageError] = useState(false);
  const [caseImageErrors, setCaseImageErrors] = useState<
    Record<string, boolean>
  >({});
  const [soundEnabled, setSoundEnabled] = useState(false);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let decayTimer: number | null = null;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = currentY / maxScroll;
      const velocity = currentY - lastScrollY;
      lastScrollY = currentY;

      cosmicAudio.updateScrollDynamics(progress, velocity);

      if (decayTimer !== null) {
        window.clearTimeout(decayTimer);
      }
      decayTimer = window.setTimeout(() => {
        cosmicAudio.updateScrollDynamics(progress, 0);
      }, 180);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            if (id) {
              cosmicAudio.notifySectionEnter(id);
            }
          }
        }
      },
      { threshold: 0.35 }
    );

    const sectionIds = [
      "topo",
      "servicos",
      "resultados",
      "processo",
      "duvidas",
      "contato",
    ];
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (decayTimer !== null) window.clearTimeout(decayTimer);
      observer.disconnect();
      cosmicAudio.stop();
    };
  }, []);

  const handleToggleSound = async () => {
    if (soundEnabled) {
      cosmicAudio.stop();
      setSoundEnabled(false);
    } else {
      const started = await cosmicAudio.start();
      setSoundEnabled(started);
    }
  };

  const visibleServices =
    pillarFilter === "todos"
      ? SERVICES
      : SERVICES.filter((service) => service.pillar === pillarFilter);

  const toggleServiceSelection = (serviceTitle: string) => {
    cosmicAudio.playInteractionPulse("select");
    setSelectedServices((prev) => {
      const next = prev.includes(serviceTitle)
        ? prev.filter((item) => item !== serviceTitle)
        : [...prev, serviceTitle];
      try {
        window.localStorage.setItem(
          "criaverso_selected_services_v1",
          JSON.stringify(next)
        );
      } catch {
        // ignore storage errors
      }
      trackConversionEvent("criaverso_service_select", {
        service: serviceTitle,
        selected: !prev.includes(serviceTitle),
      });
      return next;
    });
  };

  const selectServiceAndScroll = (serviceTitle: string) => {
    cosmicAudio.playInteractionPulse("select");
    setSelectedServices((prev) => {
      const next = prev.includes(serviceTitle) ? prev : [...prev, serviceTitle];
      try {
        window.localStorage.setItem(
          "criaverso_selected_services_v1",
          JSON.stringify(next)
        );
      } catch {
        // ignore storage errors
      }
      return next;
    });
    trackConversionEvent("criaverso_service_select", {
      service: serviceTitle,
      selected: true,
      source: "card_cta",
    });
    const target = document.getElementById("contato");
    target?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#0a0d1c] text-slate-100">
        <Starfield />

        {/* Top Navigation — Strict 3-Zone Contract */}
        <header className="sticky top-0 z-30 border-b border-sky-400/25 bg-[#0a0d1c]/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-8 px-6">
            {/* Zone 1: Official Criaverso Brand Logo */}
            <a
              href="#topo"
              aria-label="Criaverso Marketing — Voltar ao topo"
              className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded"
            >
              <img
                src="/assets/aistudio/file_00000000559c820e89c1b3c1b70504d0_3ca20a7a.png"
                alt="Criaverso Marketing"
                referrerPolicy="no-referrer"
                className="h-11 w-auto object-contain"
              />
            </a>

            {/* Zone 2: Concise single-line text navigation links */}
            <nav
              aria-label="Navegação principal"
              className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-200"
            >
              <a
                href="#servicos"
                className="hover:text-white hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Serviços
              </a>
              <a
                href="#resultados"
                className="hover:text-white hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Aplicação
              </a>
              <a
                href="#processo"
                className="hover:text-white hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Processo
              </a>
              <a
                href="#duvidas"
                className="hover:text-white hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Dúvidas
              </a>
            </nav>

            {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
            <div className="flex items-center gap-3 shrink-0">
              <a
                href="#contato"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#38bdf8]/55 bg-gradient-to-r from-[#00b4ff]/20 via-[#7c3aed]/20 to-[#e81cff]/20 px-4 py-2 text-xs font-semibold text-white transition-all duration-150 hover:border-[#00b4ff]/85 hover:from-[#00b4ff]/30 hover:to-[#e81cff]/30 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b4ff]"
              >
                Solicitar diagnóstico
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
                className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-sky-400/35 text-slate-100 hover:border-[#00b4ff]/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <nav
              aria-label="Navegação mobile"
              className="md:hidden border-t border-sky-400/25 bg-[#0a0d1c]/95 px-6 py-4 flex flex-col gap-2 text-sm font-medium text-slate-100"
            >
              <a
                href="#servicos"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 hover:text-sky-300"
              >
                Serviços
              </a>
              <a
                href="#resultados"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 hover:text-sky-300"
              >
                Aplicação
              </a>
              <a
                href="#processo"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 hover:text-sky-300"
              >
                Processo
              </a>
              <a
                href="#duvidas"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 hover:text-sky-300"
              >
                Dúvidas
              </a>
              <a
                href="#contato"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500/25 border border-[#38bdf8]/60 px-4 py-2.5 text-sm font-semibold text-white"
              >
                Solicitar diagnóstico
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </nav>
          )}
        </header>

        <main id="topo" className="relative z-10">
          {/* Hero Section */}
          <section className="mx-auto max-w-[1160px] px-6 pt-14 pb-16 lg:pt-20 lg:pb-20">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-center">
                <p className="text-sm font-medium bg-gradient-to-r from-[#38bdf8] via-[#a78bfa] to-[#f472b6] bg-clip-text text-transparent mb-5">
                  Criaverso Marketing &amp; Soluções · Para Pequenas e Médias Empresas
                </p>

                <h1 className="font-display text-[clamp(2.25rem,4vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-white text-balance">
                  Estratégia, marca e tecnologia para{" "}
                  <span className="bg-gradient-to-r from-[#00b4ff] via-[#a855f7] to-[#e81cff] bg-clip-text text-transparent">
                    gerar demanda real
                  </span>
                  .
                </h1>

                <p className="mt-6 max-w-xl text-base sm:text-lg text-slate-200 leading-relaxed">
                  Ajudamos pequenas e médias empresas a estruturar
                  posicionamento, atração de clientes e presença digital com foco
                  em eficiência — sem desperdício de verba nem fórmulas genéricas.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href={WHATSAPP_BASE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackConversionEvent("criaverso_whatsapp_click", {
                        location: "hero_primary",
                      })
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#0369a1] via-[#6d28d9] to-[#a21caf] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-purple-950/40 transition-transform duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b4ff]"
                  >
                    Solicitar diagnóstico no WhatsApp
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#servicos"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-sky-400/40 bg-[#10162c]/80 px-6 py-3.5 text-sm font-medium text-white transition-colors duration-200 hover:border-[#00b4ff]/80 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b4ff]"
                  >
                    Ver soluções
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>

                <p className="mt-4 text-xs text-slate-300">
                  Atendimento direto com estrategistas · Análise inicial sem
                  compromisso · Foco em conversão comercial
                </p>
              </div>

              <div className="lg:col-span-5 flex items-center justify-center">
                <div className="relative w-full flex items-center justify-center py-6 sm:py-8 lg:py-0">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_38%_38%,rgba(0,180,255,0.20),transparent_55%),radial-gradient(circle_at_64%_62%,rgba(232,28,255,0.16),transparent_58%)]"
                  />
                  {!heroImageError ? (
                    <img
                      src="/assets/aistudio/file_00000000559c820e89c1b3c1b70504d0_3ca20a7a.png"
                      alt="Logo oficial Criaverso Marketing — Seu universo de possibilidades"
                      referrerPolicy="no-referrer"
                      decoding="async"
                      fetchPriority="high"
                      onError={() => setHeroImageError(true)}
                      className="relative z-10 w-full max-w-[460px] h-auto object-contain drop-shadow-[0_14px_42px_rgba(124,58,237,0.24)]"
                    />
                  ) : (
                    <div className="relative z-10 flex flex-col items-center justify-center p-10 text-center w-full">
                      <Compass
                        className="h-12 w-12 text-sky-300 mb-3"
                        aria-hidden="true"
                      />
                      <span className="font-display text-lg font-semibold text-white">
                        Criaverso Marketing &amp; Soluções
                      </span>
                      <span className="mt-1 text-xs text-slate-300">
                        Estratégia · Tráfego · Branding · Web
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Full-width 4-column Foundation Strip below Hero Split */}
            <div className="mt-14 grid grid-cols-2 gap-6 border-t border-sky-400/25 pt-8 lg:grid-cols-4 lg:gap-8">
              <div>
                <p className="font-mono-tabular text-xl sm:text-2xl font-medium text-white">
                  06 frentes
                </p>
                <p className="mt-1 text-xs sm:text-sm text-slate-300">
                  Da captação de leads à experiência da página final
                </p>
              </div>
              <div>
                <p className="font-mono-tabular text-xl sm:text-2xl font-medium text-white">
                  100% sob medida
                </p>
                <p className="mt-1 text-xs sm:text-sm text-slate-300">
                  Escopo adaptado ao orçamento e momento da sua PME
                </p>
              </div>
              <div>
                <p className="font-mono-tabular text-xl sm:text-2xl font-medium text-white">
                  Ciclos contínuos
                </p>
                <p className="mt-1 text-xs sm:text-sm text-slate-300">
                  Leitura de métricas, testes de criativos e ajuste de rota
                </p>
              </div>
              <div>
                <p className="font-mono-tabular text-xl sm:text-2xl font-medium text-white">
                  Canal direto
                </p>
                <p className="mt-1 text-xs sm:text-sm text-slate-300">
                  Contato ágil com quem planeja e opera sua conta
                </p>
              </div>
            </div>
          </section>

          {/* Services Interactive Bento Grid */}
          <section
            id="servicos"
            className="mx-auto max-w-[1160px] px-6 py-20 border-t border-sky-400/25"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <p className="text-xs font-medium tracking-wide bg-gradient-to-r from-[#38bdf8] via-[#a78bfa] to-[#f472b6] bg-clip-text text-transparent mb-3">
                  O que fazemos
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white text-balance">
                  Soluções integradas do posicionamento à execução
                </h2>
                <p className="mt-4 text-base text-slate-200 leading-relaxed">
                  Filtre por frente e escolha o que a sua empresa precisa
                  estruturar primeiro — do básico bem feito à evolução contínua.
                </p>
              </div>

              {/* Interactive Pillar Filter Controls */}
              <div
                role="group"
                aria-label="Filtrar soluções por área"
                className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-sky-400/30 bg-[#10162c]/80 p-1 self-start lg:self-auto"
              >
                {PILLAR_FILTERS.map((filter) => {
                  const active = pillarFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => {
                        cosmicAudio.playInteractionPulse("filter");
                        setPillarFilter(filter.id);
                      }}
                      className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b4ff] ${
                        active
                          ? "bg-gradient-to-r from-[#00b4ff]/25 via-[#7c3aed]/30 to-[#e81cff]/25 text-white border border-[#38bdf8]/70"
                          : "text-slate-300 hover:text-white border border-transparent"
                      }`}
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <motion.div
              key={pillarFilter}
              variants={servicesGridVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.08 }}
              className={`grid gap-5 ${
                pillarFilter === "todos"
                  ? "md:grid-cols-2 lg:grid-cols-3"
                  : "md:grid-cols-2"
              }`}
            >
              {visibleServices.map((service) => {
                const isSelected = selectedServices.includes(service.title);
                const spanClass =
                  pillarFilter === "todos" && service.featured
                    ? "lg:col-span-2"
                    : "lg:col-span-1";

                return (
                  <motion.article
                    key={service.id}
                    variants={serviceCardVariants}
                    onMouseEnter={() => cosmicAudio.playHoverTick()}
                    className={`flex flex-col justify-between rounded-xl border bg-[#10162c]/80 backdrop-blur-sm p-6 sm:p-7 transition-colors duration-200 ${
                      isSelected
                        ? "border-[#00b4ff]/85"
                        : "border-sky-400/30 hover:border-[#00b4ff]/70"
                    } ${spanClass}`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/20">
                            <ServiceIcon id={service.id} />
                          </div>
                          <span className="text-xs font-medium text-slate-300">
                            {service.number}. {service.category}
                          </span>
                        </div>
                        <span className="text-xs text-slate-300">
                          {service.timeline}
                        </span>
                      </div>

                      <h3 className="font-display text-xl font-semibold text-white">
                        {service.title}
                      </h3>
                      <p className="mt-2.5 text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
                        {service.description}
                      </p>

                      <ul className="mt-5 grid gap-2 sm:grid-cols-1">
                        {service.deliverables.map((item) => (
                          <li
                            key={item}
                            className="flex items-center gap-2 text-xs sm:text-sm text-slate-200"
                          >
                            <Check
                              className="h-3.5 w-3.5 text-sky-300 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 pt-4 border-t border-sky-400/25 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => selectServiceAndScroll(service.title)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 hover:text-sky-200 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded"
                      >
                        {isSelected
                          ? "Selecionado no diagnóstico"
                          : "Incluir no diagnóstico"}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          </section>

          {/* Application Scenarios & Engagement Models */}
          <section
            id="resultados"
            className="mx-auto max-w-[1160px] px-6 py-20 border-t border-sky-400/25"
          >
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-medium tracking-wide bg-gradient-to-r from-[#38bdf8] via-[#a78bfa] to-[#f472b6] bg-clip-text text-transparent mb-3">
                Aplicação prática
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white text-balance">
                Como marca, página e mídia funcionam juntas na PME
              </h2>
              <p className="mt-4 text-base text-slate-200 leading-relaxed">
                Exemplos reais de estruturação pensados para a rotina de
                pequenas e médias empresas — conectando anúncio, site e
                atendimento sem desperdício de verba.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {CASE_STUDIES.map((study) => {
                const hasError = Boolean(caseImageErrors[study.id]);
                return (
                  <motion.article
                    key={study.id}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className={`overflow-hidden rounded-2xl border border-sky-400/30 hover:border-[#00b4ff]/65 bg-[#10162c]/80 backdrop-blur-sm transition-colors duration-200 flex flex-col ${
                      study.featured ? "lg:col-span-2 lg:grid lg:grid-cols-12" : ""
                    }`}
                  >
                    <div
                      className={`relative w-full overflow-hidden bg-[#141c38] ${
                        study.featured
                          ? "lg:col-span-6 aspect-[4/3] lg:aspect-auto lg:h-full"
                          : "aspect-[4/3]"
                      }`}
                    >
                      {!hasError ? (
                        <img
                          src={study.imageSrc}
                          alt={study.imageAlt}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setCaseImageErrors((prev) => ({
                              ...prev,
                              [study.id]: true,
                            }))
                          }
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1d2850] to-[#0a0d1c] p-8 text-center">
                          <span className="font-display text-base font-medium text-slate-200">
                            {study.title}
                          </span>
                        </div>
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0d1c]/95 via-[#0a0d1c]/30 to-transparent" />
                      <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-baseline gap-3">
                        <span className="font-mono-tabular text-xl sm:text-2xl font-semibold text-white">
                          {study.focusLabel}
                        </span>
                        <span className="text-xs sm:text-sm font-medium text-slate-100">
                          {study.focusContext}
                        </span>
                      </div>
                    </div>

                    <div
                      className={`p-6 sm:p-8 flex flex-col justify-center space-y-3.5 ${
                        study.featured ? "lg:col-span-6" : ""
                      }`}
                    >
                      <p className="text-xs text-slate-300">
                        {study.clientType}
                      </p>
                      <h3 className="font-display text-xl sm:text-2xl font-semibold text-white">
                        {study.title}
                      </h3>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        {study.beforeState}
                      </p>
                      <p className="text-sm text-slate-100 leading-relaxed">
                        {study.outcome}
                      </p>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {/* Transparent Engagement Models for PMEs */}
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {ENGAGEMENT_MODELS.map((model) => (
                <div
                  key={model.id}
                  className="rounded-xl border border-sky-400/30 bg-[#10162c]/75 backdrop-blur-sm p-6 flex flex-col justify-between gap-5"
                >
                  <div>
                    <span className="font-mono-tabular text-xs font-medium text-sky-300">
                      {model.tag}
                    </span>
                    <h3 className="mt-2 font-display text-lg font-semibold text-white">
                      {model.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-slate-200 leading-relaxed">
                      {model.summary}
                    </p>
                  </div>
                  <div className="border-t border-sky-400/25 pt-4 space-y-1">
                    <p className="text-xs font-medium text-slate-100">
                      Indicado para: {model.bestFor}
                    </p>
                    <p className="font-mono-tabular text-xs font-medium text-sky-300 pt-1">
                      {model.deliverableHighlight}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Process Section */}
          <section
            id="processo"
            className="mx-auto max-w-[1160px] px-6 py-20 border-t border-sky-400/25"
          >
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-medium tracking-wide bg-gradient-to-r from-[#38bdf8] via-[#a78bfa] to-[#f472b6] bg-clip-text text-transparent mb-3">
                Como trabalhamos
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white text-balance">
                Um método direto, pensado para a rotina da PME
              </h2>
              <p className="mt-4 text-base text-slate-200 leading-relaxed">
                Sem burocracia nem relatórios difíceis: entendemos o seu momento,
                definimos prioridades cabíveis no orçamento e acompanhamos de
                perto.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {PROCESS_STEPS.map((step) => (
                <div
                  key={step.stepNumber}
                  className="rounded-xl border border-sky-400/30 bg-[#10162c]/80 backdrop-blur-sm p-6"
                >
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="font-mono-tabular text-xs font-medium text-sky-300">
                      Etapa {step.stepNumber}
                    </span>
                    <span className="text-xs text-slate-300">{step.detail}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-200 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Social Proof / Bento Grid Testimonials Section */}
          <section
            id="depoimentos"
            className="mx-auto max-w-[1160px] px-6 py-20 border-t border-sky-400/25"
          >
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-medium tracking-wide bg-gradient-to-r from-[#38bdf8] via-[#a78bfa] to-[#f472b6] bg-clip-text text-transparent mb-3">
                Prova social
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white text-balance">
                O que donos de PMEs relatam na rotina do negócio
              </h2>
              <p className="mt-4 text-base text-slate-200 leading-relaxed">
                Resultados práticos compartilhados por quem precisava de mais
                clareza digital, contatos alinhados ao perfil da empresa e menos
                desperdício no dia a dia.
              </p>
            </div>

            {/* Animated Numeric Success Indicators */}
            <motion.div
              variants={servicesGridVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="grid gap-4 sm:grid-cols-3 mb-6"
            >
              {SOCIAL_PROOF_METRICS.map((metric, idx) => (
                <motion.div
                  key={metric.id}
                  variants={serviceCardVariants}
                  onMouseEnter={() => cosmicAudio.playHoverTick()}
                  className="rounded-xl border border-sky-400/35 bg-gradient-to-br from-[#111936]/95 via-[#10162c]/90 to-[#0d152b]/95 backdrop-blur-sm p-5 sm:p-6 transition-colors hover:border-[#00b4ff]/70"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-sky-300/90">
                      Indicador de resultado
                    </span>
                    <TrendingUp
                      className="h-4 w-4 text-sky-300 shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="font-display text-2xl sm:text-[26px] font-semibold leading-tight bg-gradient-to-r from-[#38bdf8] via-[#a78bfa] to-[#f472b6] bg-clip-text text-transparent">
                    <AnimatedCounter
                      value={metric.value}
                      prefix={metric.prefix}
                      suffix={metric.suffix}
                      duration={1.3 + idx * 0.15}
                    />
                  </p>
                  <p className="mt-2 text-sm font-medium text-white">
                    {metric.label}
                  </p>
                  <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                    {metric.context}
                  </p>
                </motion.div>
              ))}
            </motion.div>

            <motion.div
              variants={servicesGridVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
            >
              {TESTIMONIALS.map((item) => {
                const initials = item.authorName
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("")
                  .toUpperCase();

                return (
                  <motion.figure
                    key={item.id}
                    variants={serviceCardVariants}
                    onMouseEnter={() => cosmicAudio.playHoverTick()}
                    className={`rounded-xl border border-sky-400/30 bg-[#10162c]/80 backdrop-blur-sm p-6 sm:p-7 flex flex-col justify-between transition-colors hover:border-[#00b4ff]/70 ${
                      item.featured
                        ? "md:col-span-2 lg:col-span-2 bg-gradient-to-br from-[#10162c]/95 via-[#131b38]/90 to-[#0e1933]/90"
                        : ""
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
                        <div>
                          <p className="font-display text-lg sm:text-xl font-semibold bg-gradient-to-r from-[#38bdf8] via-[#a78bfa] to-[#f472b6] bg-clip-text text-transparent">
                            <AnimatedCounter
                              value={item.metricValue}
                              prefix={item.metricPrefix}
                              suffix={item.metricSuffix}
                            />
                          </p>
                          <p className="mt-1 text-xs text-sky-200/90">
                            {item.resultDetail}
                          </p>
                        </div>
                        <span className="rounded-md border border-sky-400/30 bg-sky-400/10 px-2.5 py-1 text-[11px] font-medium text-sky-200 shrink-0">
                          {item.segment}
                        </span>
                      </div>

                      <blockquote className="relative">
                        <Quote
                          className="h-4 w-4 text-sky-400/70 mb-2.5"
                          aria-hidden="true"
                        />
                        <p
                          className={`leading-relaxed ${
                            item.featured
                              ? "text-base text-slate-100"
                              : "text-sm text-slate-200"
                          }`}
                        >
                          &ldquo;{item.quote}&rdquo;
                        </p>
                      </blockquote>
                    </div>

                    <figcaption className="mt-6 pt-4 border-t border-sky-400/20 flex items-center gap-3">
                      <div
                        aria-hidden="true"
                        className="h-9 w-9 rounded-lg border border-sky-400/35 bg-sky-500/15 flex items-center justify-center font-display text-xs font-semibold text-sky-200 shrink-0"
                      >
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">
                          {item.authorName}
                        </p>
                        <p className="text-xs text-slate-300 truncate">
                          {item.role} · {item.company}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {item.location}
                        </p>
                      </div>
                    </figcaption>
                  </motion.figure>
                );
              })}
            </motion.div>
          </section>

          {/* FAQ Section */}
          <FaqSection />

          {/* Interactive Diagnostic & WhatsApp Conversion Section */}
          <DiagnosticSection
            selectedServices={selectedServices}
            onToggleService={toggleServiceSelection}
          />
        </main>

        {/* Quiet Footer */}
        <footer className="relative z-10 border-t border-sky-400/25 py-10 pb-24 sm:pb-10">
          <div className="mx-auto flex max-w-[1160px] flex-col sm:flex-row items-start sm:items-center justify-between gap-6 px-6 text-sm text-slate-300">
            <div className="flex items-center gap-4">
              <img
                src="/assets/aistudio/file_00000000559c820e89c1b3c1b70504d0_3ca20a7a.png"
                alt="Criaverso Marketing"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-12 w-auto object-contain shrink-0"
              />
              <div>
                <p className="text-xs sm:text-sm text-slate-200">
                  Estratégia, tráfego, branding e tecnologia digital para PMEs.
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Rio de Janeiro &amp; atendimento remoto para todo o Brasil
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm">
              <a href="#servicos" className="hover:text-white">
                Serviços
              </a>
              <a href="#resultados" className="hover:text-white">
                Aplicação
              </a>
              <a href="#processo" className="hover:text-white">
                Processo
              </a>
              <a href="#depoimentos" className="hover:text-white">
                Depoimentos
              </a>
              <a href="#contato" className="hover:text-white">
                Diagnóstico
              </a>
              <a
                href={WHATSAPP_BASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackConversionEvent("criaverso_whatsapp_click", {
                    location: "footer",
                  })
                }
                className="inline-flex items-center gap-1.5 font-medium text-sky-300 hover:text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                WhatsApp
              </a>
            </div>
          </div>
        </footer>

        {/* Mobile Quick WhatsApp Action */}
        <a
          href={WHATSAPP_BASE_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackConversionEvent("criaverso_whatsapp_click", {
              location: "mobile_floating",
            })
          }
          className="fixed bottom-4 left-4 z-40 sm:hidden inline-flex items-center gap-2 rounded-xl border border-sky-400/50 bg-gradient-to-r from-[#0369a1] via-[#6d28d9] to-[#a21caf] px-4 py-2.5 text-xs font-semibold text-white shadow-xl shadow-black/40 whitespace-nowrap"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          WhatsApp
        </a>

        <CosmicSoundToggle
          enabled={soundEnabled}
          onToggle={handleToggleSound}
        />
      </div>
    </MotionConfig>
  );
}
