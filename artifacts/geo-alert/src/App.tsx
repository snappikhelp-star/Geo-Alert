import { useEffect } from "react";
import { Switch, Route, Router as WouterRouter, Link, useLocation } from "wouter";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { History, MapPinned, Settings as SettingsIcon } from "lucide-react";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import HistoryPage from "@/pages/History";
import SettingsPage from "@/pages/Settings";
import { loadSettings } from "@/lib/storage";

const queryClient = new QueryClient();

function NavBar() {
  const [location] = useLocation();
  const items = [
    { href: "/", label: "Map", icon: MapPinned },
    { href: "/history", label: "History", icon: History },
    { href: "/settings", label: "Settings", icon: SettingsIcon },
  ];

  return (
    <nav className="flex shrink-0 items-center justify-around border-t border-border bg-card py-2" data-testid="nav-bottom">
      {items.map(({ href, label, icon: Icon }) => {
        const active = location === href;
        return (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center gap-1 rounded-lg px-5 py-1.5 text-xs font-semibold transition-colors ${
              active ? "text-primary" : "text-muted-foreground"
            }`}
            data-testid={`link-nav-${label.toLowerCase()}`}
          >
            <Icon className="h-5 w-5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function Header() {
  return (
    <header className="flex shrink-0 items-center gap-2 border-b border-border bg-sidebar px-4 py-3 text-sidebar-foreground sm:px-6">
      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <MapPinned className="h-5 w-5" />
      </div>
      <span className="text-lg font-black uppercase tracking-tight text-primary">Geo Alert</span>
    </header>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/history" component={HistoryPage} />
      <Route path="/settings" component={SettingsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    const settings = loadSettings();
    document.documentElement.classList.toggle("dark", settings.darkMode);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <div className="flex h-dvh flex-col overflow-hidden bg-background text-foreground">
            <Header />
            <main className="flex-1 overflow-y-auto">
              <Router />
            </main>
            <NavBar />
          </div>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
