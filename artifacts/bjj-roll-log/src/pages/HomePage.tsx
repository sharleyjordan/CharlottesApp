import { ChevronRight } from "lucide-react";

type AppId = "bjj";

interface HomePageProps {
  onOpen: (app: AppId) => void;
}

const MODULES: { id: AppId; label: string; description: string; emoji: string }[] = [
  {
    id: "bjj",
    label: "BJJ Roll Log",
    description: "Track your rolls, belts, opponents and stats.",
    emoji: "🥋",
  },
];

export default function HomePage({ onOpen }: HomePageProps) {
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "hsl(46,45%,93%)" }}>
      <div className="flex-1 flex flex-col items-center justify-start px-6 pt-20 pb-10 max-w-lg mx-auto w-full">

        <div className="text-center mb-12">
          <h1 className="text-4xl font-black tracking-tight mb-3 leading-tight" style={{ color: "hsl(32,30%,10%)" }}>
            Charlotte's App
          </h1>
          <p className="text-lg font-semibold mb-3" style={{ color: "hsl(40,92%,36%)" }}>
            The App of all things Charlotte.
          </p>
          <p className="text-sm leading-relaxed mb-4 max-w-xs mx-auto" style={{ color: "hsl(35,18%,38%)" }}>
            This is Charlotte's app with a load of cool stuff and it's a multi purpose app.
          </p>
          <p className="text-xs italic tracking-wide uppercase font-medium" style={{ color: "hsl(35,15%,50%)" }}>
            By Charlotte
          </p>
        </div>

        <div className="w-full">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3 px-1" style={{ color: "hsl(35,18%,42%)" }}>
            Apps
          </p>
          <div className="space-y-3">
            {MODULES.map((mod) => (
              <button
                key={mod.id}
                onClick={() => onOpen(mod.id)}
                className="flex items-center gap-4 w-full border rounded-2xl p-4 shadow-sm active:scale-[0.98] transition-transform text-left"
                style={{
                  backgroundColor: "hsl(220,12%,23%)",
                  borderColor: "hsl(220,10%,32%)",
                  color: "hsl(220,10%,90%)",
                }}
              >
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl shrink-0"
                  style={{ backgroundColor: "hsla(25,85%,55%,0.15)" }}
                >
                  {mod.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-base">{mod.label}</p>
                  <p className="text-sm mt-0.5 leading-snug" style={{ color: "hsl(220,8%,60%)" }}>
                    {mod.description}
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 shrink-0" style={{ color: "hsl(220,8%,55%)" }} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
