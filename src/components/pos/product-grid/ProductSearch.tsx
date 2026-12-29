import { memo, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { TextInput } from "@astryxdesign/core/TextInput";
import { useDebouncedCallback } from "@/hooks/useDebouncedCallback";

const SEARCH_DELAY_MS = 150;

interface ProductSearchProps {
  onSearch: (query: string) => void;
  searchRef?: React.RefObject<HTMLInputElement>;
  /** Cada cambio vacía el campo. */
  resetSignal: number;
}

/** El texto vive aquí: escribir redibuja solo el campo, no la cuadrícula de productos. */
export const ProductSearch = memo(function ProductSearch({ onSearch, searchRef, resetSignal }: ProductSearchProps) {
  const [text, setText] = useState("");
  useEffect(() => setText(""), [resetSignal]);
  const apply = useDebouncedCallback(onSearch, SEARCH_DELAY_MS);

  return (
    <TextInput
      ref={searchRef}
      label="Buscar productos por nombre o categoría"
      isLabelHidden
      type="search"
      size="lg"
      startIcon={Search}
      placeholder="Buscar por nombre o categoría..."
      value={text}
      onChange={(value) => {
        setText(value);
        apply(value);
      }}
      hasClear
      width="100%"
    />
  );
});
