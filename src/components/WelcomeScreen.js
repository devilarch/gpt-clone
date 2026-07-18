import { Code, Lightbulb, PenTool, Search } from "lucide-react";

export default function WelcomeScreen({ onSelectPrompt }) {
  const prompts = [
    {
      label: "Create a plan",
      desc: "for a product launch or project roadmap",
      icon: <PenTool className="size-5 text-emerald-500" />,
      text: "Can you help me create a detailed product launch plan for a new web application?",
    },
    {
      label: "Help me code",
      desc: "a python script or web app interface",
      icon: <Code className="size-5 text-indigo-500" />,
      text: "Write a React component that handles drag-and-drop file uploads with progress indicator.",
    },
    {
      label: "Brainstorm ideas",
      desc: "for a new YouTube video topic or marketing campaign",
      icon: <Lightbulb className="size-5 text-amber-500" />,
      text: "Give me 10 viral YouTube video ideas about Web Development and AI tools in 2026.",
    },
    {
      label: "Analyze data",
      desc: "explain complex metrics or compile a summary",
      icon: <Search className="size-5 text-sky-500" />,
      text: "Explain the difference between LCP (Largest Contentful Paint) and INP (Interaction to Next Paint) in web performance.",
    },
  ];

  return (
    <div className="flex flex-col items-center justify-center flex-1 max-w-2xl mx-auto px-4 select-none animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-4xl font-semibold text-foreground text-center mb-8">
        What can I help with?
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
        {prompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => onSelectPrompt(p.text)}
            className="flex flex-col items-start p-4 bg-background border border-border hover:bg-accent/40 hover:border-accent-foreground/20 rounded-2xl cursor-pointer text-left transition-all"
          >
            <div className="mb-3 p-2 bg-muted rounded-xl border border-border">
              {p.icon}
            </div>
            <span className="font-semibold text-sm text-foreground">{p.label}</span>
            <span className="text-xs text-muted-foreground mt-0.5">{p.desc}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
