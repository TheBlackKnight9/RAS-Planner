import { CommandShell } from "@/components/ras/command-shell"
import { RasStoreProvider } from "@/lib/ras-store"

export default function HomePage() {
  return (
    <RasStoreProvider>
      <CommandShell />
    </RasStoreProvider>
  )
}
