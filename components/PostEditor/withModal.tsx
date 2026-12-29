"use client";

import { useEffect, useState, type FC, type JSX } from "react";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { VStack } from "@astryxdesign/core/VStack";
import { useCloseModal } from "@/lib/client/hooks/useCloseModal";

export function withModal<Props>(Comp: FC<Props>, title: string) {
  return function ModalWrapped(props: JSX.IntrinsicAttributes & Props) {
    const [modalOpen, setModalOpen] = useState(false);
    const close = useCloseModal();

    useEffect(() => {
      setModalOpen(true);
      return () => {
        setModalOpen(false);
      };
    }, []);

    const handleOpenChange = (open: boolean) => {
      if (!open) {
        setModalOpen(false);
        close();
      }
    };

    return (
      <Dialog
        isOpen={modalOpen}
        onOpenChange={handleOpenChange}
        width={920}
        maxHeight="85dvh"
        padding={5}
        purpose="form"
      >
        <VStack gap={4} width="100%" className="min-h-0 flex-1 overflow-hidden">
          <DialogHeader
            title={title}
            hasDivider
            onOpenChange={handleOpenChange}
          />
          <VStack isScrollable width="100%" className="min-h-0 flex-1 pr-1">
            <Comp {...props} />
          </VStack>
        </VStack>
      </Dialog>
    );
  };
}
