import { AppShell } from "@/components/AppShell";
import { StudioCanvas } from "@/components/StudioCanvas";
import { EditorialSections } from "@/components/EditorialSections";
import { BlueprintFooter } from "@/components/BlueprintFooter";
import { Modals } from "@/components/Modals";
import { GridSnapper } from "@/components/GridRule";

export default function Home() {
  return (
    <AppShell>
      <main id="main-content" className="relative min-h-screen w-full">
        <StudioCanvas />
        <EditorialSections />
        <BlueprintFooter />
      </main>
      <Modals />
      <GridSnapper />
    </AppShell>
  );
}
