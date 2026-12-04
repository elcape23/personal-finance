import { Suspense } from "react";
import { ScreenChangeListener } from "@/components/screen-transition";
import { TabBar, TabsProvider } from "@/components/tabs";
import { WalletProvider } from "@/components/wallet";
import { getOptions } from "@/lib/data";
import { getViewer } from "@/lib/session";

/** The screens behind the login. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <WalletProvider>
      <TabsProvider>
        <Suspense><ScreenChangeListener /></Suspense>
        <Suspense>{children}</Suspense>
        <Suspense><Tabs /></Suspense>
      </TabsProvider>
    </WalletProvider>
  );
}

async function Tabs() {
  const [{ name }, options] = await Promise.all([getViewer(), getOptions()]);
  return <TabBar person={name} options={options} />;
}
