import React, { useEffect, useState } from "react";
import { Drawer, DrawerContent, DrawerTitle, DrawerDescription, DrawerClose } from "@/components/ui/drawer";
import MobileSelectOptions from "@/components/mobile/MobileSelectOptions";

// Keep the original form control, validation and React handlers; replace only its picker.
export default function MobileSelectDrawer() {
  const [select, setSelect] = useState(null);
  useEffect(() => {
    const open = (event) => {
      const control = event.target.closest?.("select");
      if (!control || control.disabled || control.size > 1) return;
      if (event.type === "keydown" && !["Enter", " ", "ArrowDown", "ArrowUp"].includes(event.key)) return;
      event.preventDefault();
      setSelect(control);
    };
    document.addEventListener("pointerdown", open, true);
    document.addEventListener("click", open, true);
    document.addEventListener("keydown", open, true);
    return () => {
      document.removeEventListener("pointerdown", open, true);
      document.removeEventListener("click", open, true);
      document.removeEventListener("keydown", open, true);
    };
  }, []);
  const title = select?.getAttribute("aria-label") || select?.labels?.[0]?.textContent?.trim() || "Choose an option";
  return <Drawer open={!!select} onOpenChange={(open) => { if (!open) setSelect(null); }} shouldScaleBackground={false}>
    <DrawerContent className="mobile-select-drawer" onCloseAutoFocus={(event) => { event.preventDefault(); if (select?.isConnected) select.focus(); }}>
      <DrawerTitle className="px-5 pt-4">{title}</DrawerTitle>
      <DrawerDescription className="px-5 pt-2 text-muted-foreground">{select?.multiple ? "Select options, then tap Done." : "Tap an option to select it."}</DrawerDescription>
      {select && <MobileSelectOptions select={select} onDone={() => setSelect(null)} />}
      <DrawerClose className="mx-5 my-3 rounded-xl border border-border px-4 py-3">{select?.multiple ? "Done" : "Cancel"}</DrawerClose>
    </DrawerContent>
  </Drawer>;
}