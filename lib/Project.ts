const GITHUB_URL = "https://github.com/shubham-021";

const Project = [
    {
        id: 0,
        title: ["O", "nce"],
        color: "text-once",
        bg: "bg-once/60",
        // hover: "group-hover:bg-once/5",
        button: "border border-once",
        stack: ["Next.js", "TypeScript", "Hono", "Tailwind", "Better-Auth", "Zod", "Qdrant", "Neo4j", "OpenAI SDK", "DODO", "Drizzle", "Bun"],
        description: [
            "Once is an AI-powered, RPG-style story writing app where you can create the stories you've always imagined.",
            "Most of us already have the vision (the plot, the world, the vibe), but don't know where to start or how to build the story properly. Once helps by tracking your character's location, health, energy, traits, inventory, etc., so you can focus on writing instead of managing chaos.",
            "Once is a co-writer for stories. You provide the plot, the world description, and the protagonist you have in mind, and build from there.",
            "You can also provide your own cast list, starting scene, and specific prompts as special requests for Once.",
            // "After creating the story, you get an editor interface where each scene is saved as a draft, you can edit it manually, request AI changes, or do both."
        ],
        source: `${GITHUB_URL}/once`
    },
    {
        id: 1,
        title: ["R", "elay"],
        color: "text-foreground",
        bg: "bg-foreground/60",
        button: "border border-foreground",
        stack: ["Next.js", "TypeScript", "Bun", "SQLite", "Tailwind", "Zustand", "Cheerio", "MPV"],
        description: [
            "Relay is a private media streaming hub that combines multiple TorBox debrid accounts into one streaming catalog.",
            "It indexes TorBox files across connected accounts, parses scene release names, and queries TMDB to organize raw media files into a clean library.",
            "Bypasses browser codec limitations through a lightweight local companion daemon (relay-aemond), streaming directly to native players like MPV or VLC with hardware-accelerated 4K HDR playback and watch progress sync.",
            "Includes a search aggregator across connected TorBox files with instant cache detection and one-click cloud playback."
        ],
        source: `${GITHUB_URL}/relay`
    },
    {
        id: 2,
        title: ["D", "ailylog"],
        color: "text-foreground",
        bg: "bg-foreground/60",
        // hover: "group-hover:bg-foreground/5",
        button: "border border-foreground",
        stack: ["Next.js", "TypeScript", "Hono", "AI-SDK", "Drizzle", "Bun"],
        description: [
            "DailyLog stores news articles' headlines, links, and publish dates from different sources, so you don't have to open ten tabs and jump through multiple pages just to find a specific news article from some random date.",
            "You can read and save articles for a particular day, or simply select a date range to browse all the news published during that period.",
            "Articles are organized by provider, and you can browse categories within each provider when supported.",
            "And when you don't feel like reading the full thing, you can get an AI summary or even chat with AI over any article you want."
        ],
        source: `${GITHUB_URL}/dailyLog-v2`
    },
    {
        id: 3,
        title: ["G", "loo"],
        color: "text-gloo",
        bg: "bg-gloo/60",
        // hover: "group-hover:bg-gloo/8",
        button: "border border-gloo",
        stack: ["Node.js", "TypeScript", "Zod", "Commander", "Ink"],
        description: [
            "Gloo is a terminal AI assistant for your command line.",
            "You can ask questions, get code help, analyze files, search the web, and run tools without switching windows. It remembers conversations and switches between chat, plan, and build modes.",
            "It supports multiple AI providers and local file context so you don't have to copy-paste snippets back and forth.",
            "Set it up once and use it right inside your terminal for debugging or quick questions."
        ],
        source: `${GITHUB_URL}/gloo`
    },
    {
        id: 4,
        title: ["D", "evNotes"],
        color: "text-foreground",
        bg: "bg-foreground/60",
        button: "border border-foreground",
        stack: ["Next.js", "TypeScript", "MDX", "Tailwind", "Motion"],
        description: [
            "DevNotes is a personal reference covering 15 modules and 180+ notes across Go, Rust, TypeScript, C++ DSA, React, Next.js, Node.js, system design, GenAI, and Linux internals.",
            "Includes a 16-step C terminal text editor walkthrough (from raw termios mode to cursor navigation) with an interactive code viewer, diff toggles, and hover-or-pin concept annotations.",
            "Built on Next.js and MDX with customizable reading width, typography, and optional ambient themes (rain, storm, sun, and winter) rendered on canvas."
        ],
        source: `${GITHUB_URL}/devnotes`
    },
    {
        id: 5,
        title: ["R", "acoon"],
        color: "text-foreground",
        bg: "bg-foreground/60",
        button: "border border-foreground",
        stack: ["Swift", "macOS", "C", "CGEventTap", "CoreAudio", "IOKit", "MultitouchSupport"],
        description: [
            "Racoon is a lightweight macOS 26+ menu bar utility that turns the four edges of a built-in MacBook Force Touch trackpad into tactile sliders for display and keyboard brightness, system volume, Night Shift warmth, smooth scroll, and zoom.",
            "Reads raw touch coordinates through MultitouchSupport and drives haptic detents with MTActuator, while locking the cursor on a dedicated CGEventTap run loop with a watchdog timer and Escape panic unlock so sliding never jitters the pointer.",
            "Includes corner click actions, entry-origin locks, typing cooldown and palm filtering, an edge-aligned HUD pill, and a live 1:1 trackpad visualizer in Settings."
        ],
        source: `${GITHUB_URL}/racoon`
    }
];

export default Project;
