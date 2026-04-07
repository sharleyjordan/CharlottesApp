import { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { User, Users, Activity, BarChart2, Award, ArrowLeft } from "lucide-react";
import ProfilePage from "@/pages/ProfilePage";
import OpponentsPage from "@/pages/OpponentsPage";
import RollsPage from "@/pages/RollsPage";
import StatsPage from "@/pages/StatsPage";
import BeltProgressionPage from "@/pages/BeltProgressionPage";
import HomePage from "@/pages/HomePage";
import { useProfile } from "@/hooks/useProfile";
import { BeltBadge } from "@/components/BeltBadge";

const queryClient = new QueryClient();

type TopView = "home" | "bjj";
type BJJView = "stats" | "rolls" | "opponents" | "belt" | "profile";

const BJJ_NAV_ITEMS: { id: BJJView; label: string; icon: React.ElementType }[] = [
  { id: "stats", label: "Stats", icon: BarChart2 },
  { id: "rolls", label: "Rolls", icon: Activity },
  { id: "opponents", label: "Opponents", icon: Users },
  { id: "belt", label: "Belt", icon: Award },
  { id: "profile", label: "Profile", icon: User },
];

function BJJBottomNav({
  view,
  onNavigate,
}: {
  view: BJJView;
  onNavigate: (v: BJJView) => void;
}) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-sm">
      <div className="flex items-center justify-around max-w-lg mx-auto h-20">
        {BJJ_NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = view === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-colors min-w-0 ${
                active ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid={`nav-${label.toLowerCase()}`}
            >
              <Icon className={`w-7 h-7 transition-transform ${active ? "scale-110" : ""}`} />
              <span className={`text-xs font-medium leading-tight ${active ? "font-semibold" : ""}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function BJJHeader({ onBack }: { onBack: () => void }) {
  const profile = useProfile();
  return (
    <header className="sticky top-0 z-40 bg-card/90 backdrop-blur-sm border-b border-border">
      <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Back to home"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center shrink-0">
              <span className="text-white text-xs font-black">BJJ</span>
            </div>
            <span className="font-bold text-base tracking-tight">Roll Log</span>
          </div>
        </div>
        {profile?.name && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground truncate max-w-[100px]">
              {profile.name}
            </span>
            {profile.belt && <BeltBadge belt={profile.belt} size="sm" />}
          </div>
        )}
      </div>
    </header>
  );
}

function BJJApp({
  view,
  onNavigate,
  onBack,
}: {
  view: BJJView;
  onNavigate: (v: BJJView) => void;
  onBack: () => void;
}) {
  return (
    <div className="min-h-screen bg-background">
      <BJJHeader onBack={onBack} />
      <main className="pb-24 pt-2">
        {view === "stats" && <StatsPage />}
        {view === "rolls" && <RollsPage />}
        {view === "belt" && <BeltProgressionPage />}
        {view === "opponents" && <OpponentsPage />}
        {view === "profile" && <ProfilePage />}
      </main>
      <BJJBottomNav view={view} onNavigate={onNavigate} />
    </div>
  );
}

function AppShell() {
  const [topView, setTopView] = useState<TopView>("home");
  const [bjjView, setBjjView] = useState<BJJView>("stats");

  useEffect(() => {
    if (topView === "bjj") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [topView]);

  return (
    <>
      {topView === "home" && (
        <HomePage onOpen={() => setTopView("bjj")} />
      )}
      {topView === "bjj" && (
        <BJJApp
          view={bjjView}
          onNavigate={setBjjView}
          onBack={() => setTopView("home")}
        />
      )}
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppShell />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
