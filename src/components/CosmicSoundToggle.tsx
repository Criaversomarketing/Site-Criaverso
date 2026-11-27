import { Volume2, VolumeX } from "lucide-react";

interface CosmicSoundToggleProps {
  enabled: boolean;
  onToggle: () => void;
}

export function CosmicSoundToggle({
  enabled,
  onToggle,
}: CosmicSoundToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={enabled}
      aria-label={enabled ? "Silenciar som" : "Ativar som"}
      title={enabled ? "Silenciar som" : "Ativar som"}
      className={`fixed bottom-4 right-4 z-40 inline-flex h-11 w-11 items-center justify-center rounded-xl border backdrop-blur-md shadow-xl shadow-black/40 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b4ff] ${
        enabled
          ? "border-[#00b4ff]/75 bg-[#0e1429]/90 text-[#00b4ff] hover:border-[#38bdf8] hover:text-white"
          : "border-sky-400/40 bg-[#0e1429]/90 text-slate-200 hover:border-[#00b4ff]/75 hover:text-white"
      }`}
    >
      {enabled ? (
        <Volume2 className="h-5 w-5" aria-hidden="true" />
      ) : (
        <VolumeX className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}
