import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { HStack } from "@astryxdesign/core/HStack";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { toast } from "sonner";
import { errorMessage } from "@/lib/errorMessage";
import { useAuth } from "@/context/AuthContext";
import { createCustomer, type Customer, type NewCustomerInput } from "./customerApi";

interface CreateCustomerDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onCreated: (customer: Customer) => void;
}

const EMPTY_FORM: NewCustomerInput = { name: "", documentId: "", phone: "", email: "", consentHabeasData: false };

export function CreateCustomerDialog({ isOpen, onOpenChange, onCreated }: CreateCustomerDialogProps) {
  const { storeId } = useAuth();
  const [form, setForm] = useState<NewCustomerInput>(EMPTY_FORM);
  const [isNameMissing, setIsNameMissing] = useState(false);
  const [isConsentMissing, setIsConsentMissing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const setField = (field: Exclude<keyof NewCustomerInput, "consentHabeasData">) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (field === "name") setIsNameMissing(false);
  };

  const setConsent = (consentHabeasData: boolean) => {
    setForm((current) => ({ ...current, consentHabeasData }));
    setIsConsentMissing(false);
  };

  // La autorización es de cada cliente: no se conserva marcada al cerrar.
  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setConsent(false);
    onOpenChange(nextOpen);
  };

  const handleSave = async () => {
    const nameMissing = !form.name.trim();
    setIsNameMissing(nameMissing);
    setIsConsentMissing(!form.consentHabeasData);
    if (nameMissing || !form.consentHabeasData) return;
    setIsCreating(true);
    try {
      const customer = await createCustomer(form, storeId);
      toast.success("Cliente creado exitosamente");
      setForm(EMPTY_FORM);
      onCreated(customer);
      onOpenChange(false);
    } catch (error: unknown) {
      console.error("Error creating customer:", error);
      toast.error("Error al crear cliente: " + errorMessage(error));
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Dialog isOpen={isOpen} onOpenChange={handleOpenChange} width={448} purpose="form">
      {/* Layout: en pantallas bajas los campos se desplazan y los botones quedan visibles. */}
      <Layout
        header={
          <DialogHeader
            title="Nuevo Cliente Rápido"
            subtitle="Registra un cliente nuevo directamente desde la caja."
            onOpenChange={handleOpenChange}
          />
        }
        footer={
          <LayoutFooter hasDivider>
            <HStack justify="end" gap={2}>
              <Button label="Cancelar" variant="secondary" isDisabled={isCreating} onClick={() => handleOpenChange(false)} />
              <Button
                label={isCreating ? "Guardando..." : "Guardar y Seleccionar"}
                variant="primary"
                isLoading={isCreating}
                onClick={handleSave}
              />
            </HStack>
          </LayoutFooter>
        }
        content={
          <LayoutContent>
            <VStack gap={4}>
              <TextInput
                label="Nombre Completo"
                isRequired
                value={form.name}
                onChange={setField("name")}
                placeholder="Ej: Juan Pérez"
                hasAutoFocus
                status={isNameMissing ? { type: "error", message: "El nombre es obligatorio" } : undefined}
                statusVariant="detached"
              />
              <TextInput
                label="Número de Documento (C.C.)"
                inputMode="numeric"
                value={form.documentId}
                onChange={setField("documentId")}
                placeholder="Ej: 1000123456"
              />
              <TextInput
                label="Teléfono / WhatsApp"
                type="tel"
                value={form.phone}
                onChange={setField("phone")}
                placeholder="Ej: 3001234567"
              />
              <TextInput
                label="Correo Electrónico"
                type="email"
                value={form.email}
                onChange={setField("email")}
                placeholder="Ej: cliente@ejemplo.com"
              />
              <CheckboxInput
                label="El cliente autoriza el tratamiento de sus datos personales"
                description="Ley 1581 de 2012 (Habeas Data)."
                isRequired
                value={form.consentHabeasData}
                onChange={setConsent}
                status={isConsentMissing ? { type: "error", message: "La autorización es obligatoria" } : undefined}
              />
            </VStack>
          </LayoutContent>
        }
      />
    </Dialog>
  );
}
