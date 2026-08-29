"use client";

import React, { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import {
  Search,
  Folder,
  Briefcase,
  BookOpen,
  Code,
  GraduationCap,
  Heart,
  Dumbbell,
  ShoppingCart,
  Plane,
  Coffee,
  Music,
  Film,
  CheckCircle2,
  Flame,
  Star,
  Sparkles,
  Target,
  Zap,
  Award,
  Compass,
  Shield,
  Laptop,
  Camera,
  Tv,
  Headphones,
  Feather,
  PenTool,
  Sun,
  Moon,
  Smile,
  Flag,
  Palette,
  Layers,
  Globe,
  Database,
  Terminal,
  Activity,
  Send,
  Share2,
  Sliders,
  Tag,
  FolderOpen,
  FileCode,
  X,
  Shuffle,
  RotateCcw,
} from "lucide-react";

export const LUCIDE_ICONS_MAP: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  "lucide:folder": Folder,
  "lucide:folder-open": FolderOpen,
  "lucide:briefcase": Briefcase,
  "lucide:book-open": BookOpen,
  "lucide:code": Code,
  "lucide:graduation-cap": GraduationCap,
  "lucide:heart": Heart,
  "lucide:dumbbell": Dumbbell,
  "lucide:shopping-cart": ShoppingCart,
  "lucide:plane": Plane,
  "lucide:coffee": Coffee,
  "lucide:music": Music,
  "lucide:film": Film,
  "lucide:check-circle": CheckCircle2,
  "lucide:flame": Flame,
  "lucide:star": Star,
  "lucide:sparkles": Sparkles,
  "lucide:target": Target,
  "lucide:zap": Zap,
  "lucide:award": Award,
  "lucide:compass": Compass,
  "lucide:shield": Shield,
  "lucide:laptop": Laptop,
  "lucide:camera": Camera,
  "lucide:tv": Tv,
  "lucide:headphones": Headphones,
  "lucide:feather": Feather,
  "lucide:pen-tool": PenTool,
  "lucide:sun": Sun,
  "lucide:moon": Moon,
  "lucide:smile": Smile,
  "lucide:flag": Flag,
  "lucide:palette": Palette,
  "lucide:layers": Layers,
  "lucide:globe": Globe,
  "lucide:database": Database,
  "lucide:terminal": Terminal,
  "lucide:activity": Activity,
  "lucide:send": Send,
  "lucide:share": Share2,
  "lucide:sliders": Sliders,
  "lucide:tag": Tag,
  "lucide:file-code": FileCode,
};

export const EMOJI_CATEGORIES = [
  {
    id: "people",
    name: "People & Body",
    icon: "😀",
    emojis: [
      "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "🥲", "🥹", "☺️", "😊", "😇", "🙂", "🙃", "😉",
      "😌", "😍", "🥰", "😘", "😗", "😙", "😚", "😋", "😛", "😝", "😜", "🤪", "🤨", "🧐", "🤓", "😎",
      "🤩", "🥳", "😏", "😒", "😞", "😔", "😟", "😕", "🙁", "😣", "😖", "😫", "😩", "🥺", "😢", "😭",
      "😤", "😠", "😡", "🤬", "🤯", "😳", "🥵", "🥶", "😱", "😨", "😰", "😥", "😓", "🤗", "🤔", "🫣",
      "🤭", "🤫", "🫠", "🤥", "😶", "😐", "😑", "😬", "🫨", "😯", "😦", "😧", "😮", "😲", "🥱", "😴",
      "🤤", "😪", "😵", "🤐", "🥴", "🤢", "🤮", "🤧", "😷", "🤒", "🤕", "🤑", "🤠", "😈", "👿", "🤡",
      "👻", "💀", "👽", "👾", "🤖", "🎃", "😺", "😸", "😹", "😻", "😼", "😽", "🙀", "😿", "😾", "🫶",
      "👏", "🙌", "🤝", "👍", "👎", "👊", "✊", "🤞", "✌️", "🫰", "🤘", "👈", "👉", "👆", "👇", "👋",
      "🤙", "🦾", "🦿", "🦵", "🦶", "👂", "👃", "🧠", "🫀", "🫁", "🦷", "👀", "👁️", "👅", "👄", "👶",
      "👧", "🧒", "👦", "👩", "🧑", "👨", "👩‍💻", "🧑‍💻", "👨‍💻", "👩‍🎓", "🧑‍🎓", "👨‍🎓", "👩‍💼", "🧑‍💼", "👨‍💼",
    ],
  },
  {
    id: "animals",
    name: "Animals & Nature",
    icon: "🐻",
    emojis: [
      "🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵", "🐒",
      "🐔", "🐧", "🐦", "🐤", "🐣", "🐥", "🦆", "🦅", "🦉", "🦇", "🐺", "🐗", "🐴", "🦄", "🐝", "🐛",
      "🦋", "🐌", "🐞", "🐜", "🌲", "🌳", "🌴", "🌵", "🌾", "🌿", "☘️", "🍀", "🍁", "🍂", "🍃", "🍄",
      "🌸", "💮", "🏵️", "🌹", "🥀", "🌺", "🌻", "🌼", "🌷", "🌱", "🪴", "🎋", "🎍", "🌊", "☀️", "🌤️",
      "⛅", "☁️", "🌧️", "⛈️", "🌩️", "🌨️", "❄️", "☃️", "🌈", "⚡", "💧", "🫧",
    ],
  },
  {
    id: "food",
    name: "Food & Drink",
    icon: "🍔",
    emojis: [
      "🍏", "🍎", "🍐", "🍊", "🍋", "🍌", "🍉", "🍇", "🍓", "🫐", "🍈", "🍒", "🍑", "🥭", "🍍", "🥥",
      "🥝", "🍅", "🍆", "🥑", "🥦", "🥬", "🥒", "🌶️", "🫑", "🌽", "🥕", "🥔", "🍠", "🥐", "🥯", "🍞",
      "🥖", "🥨", "🧀", "🥚", "🍳", "🧈", "🥞", "🧇", "🥓", "🥩", "🍗", "🍖", "🌭", "🍔", "🍟", "🍕",
      "🥪", "🥙", "🌮", "🌯", "🥗", "🥘", "🍝", "🍜", "🍲", "🍛", "🍣", "🍱", "🥟", "🍤", "🍙", "🍚",
      "🍧", "🍨", "🍦", "🥧", "🧁", "🍰", "🎂", "🍮", "🍭", "🍬", "🍫", "🍿", "🍩", "🍪", "🍯", "🥛",
      "☕", "🫖", "🍵", "🍶", "🍾", "🍷", "🍸", "🍹", "🍺", "🍻", "🥂", "🥤", "🧋", "🧃", "🧊",
    ],
  },
  {
    id: "activities",
    name: "Activities & Sports",
    icon: "⚽",
    emojis: [
      "⚽", "🏀", "🏈", "⚾", "🥎", "🎾", "🏐", "🏉", "🥏", "🎱", "🏓", "🏸", "🏒", "🏏", "⛳", "🏹",
      "🎣", "🤿", "🥊", "🥋", "🛹", "🛼", "🎿", "🏂", "🏋️", "🤼", "🤸", "⛹️", "🤺", "🤾", "🏌️", "🏇",
      "🧘", "🏄", "🏊", "🚣", "🧗", "🚵", "🚴", "🏆", "🥇", "🥈", "🥉", "🏅", "🎖️", "🎫", "🎟️", "🎪",
      "🎭", "🎨", "🎬", "🎤", "🎧", "🎼", "🎹", "🥁", "🎷", "🎺", "🎸", "🎻", "🎲", "♟️", "🎯", "🎳",
      "🎮", "🎰", "🧩",
    ],
  },
  {
    id: "travel",
    name: "Travel & Places",
    icon: "🚗",
    emojis: [
      "🚗", "🚕", "🚙", "🚌", "🚎", "🏎️", "🚓", "🚑", "🚒", "🚐", "🛻", "🚚", "🚛", "🚜", "🛴", "🚲",
      "🛵", "🏍️", "🚨", "✈️", "🛫", "🛬", "🛰️", "🚀", "🛸", "🚁", "🛶", "⛵", "🚤", "🛥️", "🛳️", "⛴️",
      "🚢", "⚓", "⛽", "🚥", "🚦", "🗺️", "🗿", "🗽", "🗼", "🏰", "🏯", "🏟️", "🎡", "🎢", "🏖️", "🏝️",
      "🏜️", "🌋", "⛰️", "🏔️", "🏕️", "⛺", "🛖", "🏠", "🏡", "🏢", "🏬", "🏥", "🏦", "🏨", "🏪", "🏫",
      "🏛️", "⛪", "🕌", "⛩️",
    ],
  },
  {
    id: "objects",
    name: "Objects & Tools",
    icon: "💡",
    emojis: [
      "💼", "📁", "📂", "🗂️", "📅", "📆", "🗒️", "🗓️", "📇", "📈", "📉", "📊", "📋", "📌", "📍", "📎",
      "📏", "📐", "✂️", "🗃️", "🗄️", "🗑️", "🔒", "🔓", "🔏", "🔐", "🔑", "🗝️", "🔨", "🪓", "⛏️", "⚒️",
      "🛠️", "🗡️", "⚔️", "🛡️", "🔧", "🪛", "🔩", "⚙️", "⚖️", "🔗", "⛓️", "🧰", "🧲", "Ladder", "🧪", "🧬",
      "🔬", "🔭", "📡", "💉", "💊", "🩹", "🩺", "🚪", "🪞", "🪟", "🛏️", "🛋️", "🪑", "💡", "🔦", "🏮",
      "💰", "🪙", "💵", "💶", "💳", "🧾", "✉️", "📩", "📨", "📧", "💌", "📥", "📤", "📦", "🏷️", "📜",
      "📃", "📄", "📑", "💎",
    ],
  },
  {
    id: "symbols",
    name: "Symbols & Flags",
    icon: "🔣",
    emojis: [
      "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎", "💔", "❣️", "💕", "💞", "💓", "💗", "💖",
      "💘", "💝", "💟", "☮️", "✝️", "☪️", "🕉️", "☸️", "✡️", "☯️", "⚛️", "♈", "♉", "♊", "♋", "♌",
      "♍", "♎", "♏", "♐", "♑", "♒", "♓", "🔴", "🟠", "🟡", "🟢", "🔵", "🟣", "⚫", "⚪", "🟤",
      "🟥", "🟧", "🟨", "🟩", "🟦", "🟪", "⬛", "⬜", "🟫", "🔔", "🔕", "📣", "📢", "💬", "💭", "🗯️",
      "♠️", "♣️", "♥️", "♦️", "🃏", "🏁", "🚩", "🎌", "🏴", "🏳️", "🏳️‍🌈",
    ],
  },
];

export function RenderIcon({
  icon,
  className,
  color,
}: {
  icon?: string;
  className?: string;
  color?: string;
}) {
  if (!icon) return <span className={cn("text-sm", className)}>📁</span>;

  if (icon.startsWith("lucide:")) {
    const LucideComponent = LUCIDE_ICONS_MAP[icon];
    if (LucideComponent) {
      return (
        <LucideComponent
          className={cn("w-4 h-4", className)}
          style={{ color: color || undefined }}
        />
      );
    }
  }

  return <span className={cn("text-sm leading-none shrink-0", className)}>{icon}</span>;
}

export function IconPickerPopover({
  selectedIcon = "📝",
  selectedColor,
  onSelect,
  onClose,
}: {
  selectedIcon?: string;
  selectedColor?: string;
  onSelect: (icon: string) => void;
  onClose?: () => void;
}) {
  const [activeTab, setActiveTab] = useState<string>("people");
  const [search, setSearch] = useState("");

  const lucideKeys = Object.keys(LUCIDE_ICONS_MAP);

  const filteredEmojis = useMemo(() => {
    if (!search.trim()) return null;
    const q = search.toLowerCase();
    const result: string[] = [];
    EMOJI_CATEGORIES.forEach((cat) => {
      cat.emojis.forEach((em) => {
        if (!result.includes(em)) result.push(em);
      });
    });
    return result;
  }, [search]);

  const filteredLucide = useMemo(() => {
    if (!search.trim()) return lucideKeys;
    const q = search.toLowerCase().replace(/\s+/g, "-");
    return lucideKeys.filter((k) => k.toLowerCase().includes(q));
  }, [search, lucideKeys]);

  const handleRandom = () => {
    const allEmojis = EMOJI_CATEGORIES.flatMap((c) => c.emojis);
    const pool = [...allEmojis, ...lucideKeys];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    onSelect(picked);
  };

  const handleReset = () => {
    onSelect("📝");
  };

  return (
    <div className="w-[320px] rounded-xl bg-[#1A1A1A] border border-[#2D2D2D] shadow-2xl p-3 text-neutral-200 select-none animate-in fade-in zoom-in-95 z-50 flex flex-col font-sans">
      {/* 1. Search Bar */}
      <div className="relative mb-2.5">
        <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search"
          className="w-full bg-[#121212] border border-[#2D2D2D] text-xs text-neutral-200 placeholder:text-neutral-500 rounded-lg pl-8 pr-3 py-1.5 outline-none focus:border-primary/50"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* 2. Category Tabs + Random & Reset (Matching image 2) */}
      <div className="flex items-center justify-between pb-2 border-b border-[#282828] text-xs">
        <div className="flex items-center gap-1 overflow-x-auto custom-scrollbar pr-1">
          {EMOJI_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setActiveTab(cat.id);
                setSearch("");
              }}
              title={cat.name}
              className={cn(
                "p-1 rounded text-sm transition-transform cursor-pointer",
                activeTab === cat.id && !search
                  ? "bg-[#282828] scale-110"
                  : "opacity-60 hover:opacity-100 hover:bg-[#222222]"
              )}
            >
              {cat.icon}
            </button>
          ))}
          {/* Lucide Icons Tab */}
          <button
            onClick={() => {
              setActiveTab("lucide");
              setSearch("");
            }}
            title="Lucide Icons"
            className={cn(
              "p-1 rounded text-xs font-bold transition-transform cursor-pointer flex items-center justify-center",
              activeTab === "lucide" && !search
                ? "bg-[#282828] text-amber-400 scale-110"
                : "text-neutral-400 hover:text-white hover:bg-[#222222]"
            )}
          >
            <Star className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1 shrink-0 pl-1 border-l border-[#282828]">
          <button
            onClick={handleRandom}
            className="text-[11px] text-blue-400 hover:underline cursor-pointer"
          >
            Random
          </button>
          <span className="text-neutral-600">|</span>
          <button
            onClick={handleReset}
            className="text-[11px] text-neutral-400 hover:text-white cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      {/* 3. Grid View */}
      <div className="h-56 overflow-y-auto custom-scrollbar pt-2 space-y-3">
        {/* Search Mode */}
        {search ? (
          <div className="space-y-3">
            <div>
              <p className="text-[10px] uppercase font-bold text-neutral-500 mb-1">Emojis</p>
              <div className="grid grid-cols-8 gap-1">
                {filteredEmojis?.map((em, idx) => (
                  <button
                    key={`${em}-${idx}`}
                    onClick={() => {
                      onSelect(em);
                      onClose?.();
                    }}
                    className={cn(
                      "w-7 h-7 rounded flex items-center justify-center text-sm hover:bg-[#282828] transition-all cursor-pointer",
                      selectedIcon === em && "bg-[#333333] ring-1 ring-white/50"
                    )}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[10px] uppercase font-bold text-neutral-500 mb-1">Lucide Icons</p>
              <div className="grid grid-cols-8 gap-1">
                {filteredLucide.map((key) => {
                  const Comp = LUCIDE_ICONS_MAP[key];
                  return (
                    <button
                      key={key}
                      onClick={() => {
                        onSelect(key);
                        onClose?.();
                      }}
                      className={cn(
                        "w-7 h-7 rounded flex items-center justify-center hover:bg-[#282828] transition-all cursor-pointer text-neutral-300 hover:text-white",
                        selectedIcon === key && "bg-[#333333] ring-1 ring-white/50 text-white"
                      )}
                    >
                      <Comp className="w-3.5 h-3.5" style={{ color: selectedColor }} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : activeTab === "lucide" ? (
          <div>
            <p className="text-[11px] font-bold text-neutral-400 mb-1.5 flex items-center gap-1">
              <span>Lucide Icons</span>
            </p>
            <div className="grid grid-cols-7 gap-1">
              {lucideKeys.map((key) => {
                const Comp = LUCIDE_ICONS_MAP[key];
                return (
                  <button
                    key={key}
                    onClick={() => {
                      onSelect(key);
                      onClose?.();
                    }}
                    className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#282828] transition-all cursor-pointer text-neutral-300 hover:text-white",
                      selectedIcon === key && "bg-[#333333] ring-1 ring-white/50 text-white"
                    )}
                  >
                    <Comp className="w-4 h-4" style={{ color: selectedColor }} />
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div>
            {(() => {
              const currentCategory = EMOJI_CATEGORIES.find((c) => c.id === activeTab) || EMOJI_CATEGORIES[0];
              return (
                <div>
                  <p className="text-[11px] font-bold text-neutral-400 mb-1.5 flex items-center gap-1">
                    <span>{currentCategory.name}</span>
                  </p>
                  <div className="grid grid-cols-7 gap-1">
                    {currentCategory.emojis.map((em, idx) => (
                      <button
                        key={`${em}-${idx}`}
                        onClick={() => {
                          onSelect(em);
                          onClose?.();
                        }}
                        className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center text-base hover:bg-[#282828] transition-all cursor-pointer",
                          selectedIcon === em && "bg-[#333333] ring-1 ring-white/50"
                        )}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
