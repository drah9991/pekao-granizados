import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { toggleSound, useSoundEnabled } from "@/lib/sounds";

export function SoundToggle() {
  const soundOn = useSoundEnabled();
  return (
    <Button
      label={soundOn ? "Silenciar sonidos" : "Activar sonidos"}
      variant="ghost"
      size="sm"
      isIconOnly
      icon={soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
      onClick={toggleSound}
    />
  );
}
