import { useState } from "react";
import { Music, Play } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { FileInput } from "@astryxdesign/core/FileInput";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import { Selector } from "@astryxdesign/core/Selector";
import { VStack } from "@astryxdesign/core/VStack";
import { errorMessage } from "@/lib/errorMessage";
import {
  CUSTOM,
  MAX_FILE_BYTES,
  PRESETS,
  playSound,
  saveCustomSound,
  setSoundChoice,
  useSoundChoice,
  type CustomizableSound,
} from "@/lib/sounds";

function SoundPicker({ kind, title }: { kind: CustomizableSound; title: string }) {
  const choice = useSoundChoice(kind);
  const options = [
    ...Object.entries(PRESETS).map(([value, preset]) => ({ value, label: preset.label })),
    ...(choice === CUSTOM ? [{ value: CUSTOM, label: "Mi audio" }] : []),
  ];

  const upload = async (files: File | File[] | null) => {
    const file = Array.isArray(files) ? files[0] : files;
    if (!file) return;
    try {
      await saveCustomSound(kind, file);
      playSound(kind);
      toast.success(`Audio guardado para ${title.toLowerCase()}`);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <VStack gap={2}>
      <Heading level={3}>{title}</Heading>
      <HStack gap={2} vAlign="end">
        <Selector
          label={`Tono de ${title.toLowerCase()}`}
          options={options}
          value={choice}
          onChange={(value) => {
            if (!value) return;
            setSoundChoice(kind, value);
            playSound(kind);
          }}
        />
        <Button label={`Probar sonido de ${title.toLowerCase()}`} isIconOnly icon={<Play size={16} />} onClick={() => playSound(kind)} />
      </HStack>
      <FileInput
        label={`Subir mi audio para ${title.toLowerCase()}`}
        description="MP3, WAV u OGG de menos de 500 KB"
        accept="audio/*"
        maxSize={MAX_FILE_BYTES}
        value={null}
        onChange={upload}
      />
    </VStack>
  );
}

export function SoundSettings() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button label="Sonidos" variant="secondary" icon={<Music size={16} />} onClick={() => setIsOpen(true)} />
      <Dialog isOpen={isOpen} onOpenChange={setIsOpen} width={440}>
        <Layout
          header={<DialogHeader title="Sonidos de la comanda" onOpenChange={setIsOpen} />}
          content={
            <LayoutContent>
              <VStack gap={5}>
                <SoundPicker kind="order" title="Pedido nuevo" />
                <SoundPicker kind="delivery" title="Entrega" />
              </VStack>
            </LayoutContent>
          }
        />
      </Dialog>
    </>
  );
}
