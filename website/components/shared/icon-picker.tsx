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
  Bell,
  Calendar,
  CheckSquare,
  Clock,
  Home,
  Lightbulb,
  ListTodo,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Package,
  Phone,
  Play,
  Settings,
  User,
  Users,
  Wallet,
  Wrench,
  Bookmark,
  Building,
  Car,
  Cloud,
  Cpu,
  Eye,
  FileText,
  Gift,
  HelpCircle,
  Key,
  LifeBuoy,
  Paperclip,
  Percent,
  PieChart,
  Radio,
  Rocket,
  Scissors,
  Server,
  SmilePlus,
  Trash2,
  Truck,
  Umbrella,
  Video,
  Volume2,
  Watch,
  Wifi,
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
  "lucide:bell": Bell,
  "lucide:calendar": Calendar,
  "lucide:check-square": CheckSquare,
  "lucide:clock": Clock,
  "lucide:home": Home,
  "lucide:lightbulb": Lightbulb,
  "lucide:list-todo": ListTodo,
  "lucide:lock": Lock,
  "lucide:mail": Mail,
  "lucide:map-pin": MapPin,
  "lucide:message-square": MessageSquare,
  "lucide:package": Package,
  "lucide:phone": Phone,
  "lucide:play": Play,
  "lucide:settings": Settings,
  "lucide:user": User,
  "lucide:users": Users,
  "lucide:wallet": Wallet,
  "lucide:wrench": Wrench,
  "lucide:bookmark": Bookmark,
  "lucide:building": Building,
  "lucide:car": Car,
  "lucide:cloud": Cloud,
  "lucide:cpu": Cpu,
  "lucide:eye": Eye,
  "lucide:file-text": FileText,
  "lucide:gift": Gift,
  "lucide:help-circle": HelpCircle,
  "lucide:key": Key,
  "lucide:life-buoy": LifeBuoy,
  "lucide:paperclip": Paperclip,
  "lucide:percent": Percent,
  "lucide:pie-chart": PieChart,
  "lucide:radio": Radio,
  "lucide:rocket": Rocket,
  "lucide:scissors": Scissors,
  "lucide:server": Server,
  "lucide:smile-plus": SmilePlus,
  "lucide:trash": Trash2,
  "lucide:truck": Truck,
  "lucide:umbrella": Umbrella,
  "lucide:video": Video,
  "lucide:volume": Volume2,
  "lucide:watch": Watch,
  "lucide:wifi": Wifi,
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
      "🛠️", "🗡️", "⚔️", "🛡️", "🔧", "🪛", "🔩", "⚙️", "⚖️", "🔗", "⛓️", "🧰", "🧲", "🧪", "🧬",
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
          className={cn("w-4 h-4 shrink-0", className)}
          style={{ color: color && color !== "none" ? color : undefined }}
        />
      );
    }
  }

  return <span className={cn("text-sm leading-none shrink-0", className)}>{icon}</span>;
}

export const IconPicker = IconPickerPopover;

export function IconPickerPopover({
  selectedIcon = "lucide:briefcase",
  selectedColor,
  onSelect,
  onClose,
}: {
  selectedIcon?: string;
  selectedColor?: string;
  onSelect: (icon: string) => void;
  onClose?: () => void;
}) {
  // Show "icons" (Lucide icons) FIRST as requested in Problem 6
  const [activeTab, setActiveTab] = useState<string>("icons");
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
    const pool = [...lucideKeys, ...allEmojis];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    onSelect(picked);
  };

  const handleReset = () => {
    onSelect("lucide:folder");
  };

  return (
    <div className="w-[360px] rounded-2xl bg-[var(--card-elevated)] border border-border shadow-2xl p-3.5 text-neutral-200 select-none animate-in fade-in zoom-in-95 z-50 flex flex-col font-sans">
      {/* 1. Search Bar */}
      <div className="relative mb-2.5">
        <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search icons & emojis"
          className="w-full bg-background border border-border text-xs text-neutral-200 placeholder:text-muted-foreground rounded-lg pl-8 pr-3 py-1.5 outline-none focus:border-primary/50"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* 2. Category Tabs (Icons tab FIRST!) + Random & Reset */}
      <div className="flex items-center justify-between pb-2 border-b border-border text-xs">
        <div className="flex items-center gap-1 overflow-x-auto custom-scrollbar pr-1">
          {/* Icons Tab FIRST */}
          <button
            onClick={() => {
              setActiveTab("icons");
              setSearch("");
            }}
            title="Icons"
            className={cn(
              "px-2 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer flex items-center gap-1",
              activeTab === "icons" && !search
                ? "bg-secondary text-white shadow-xs"
                : "text-neutral-400 hover:text-white hover:bg-popover"
            )}
          >
            <Star className="w-3.5 h-3.5 text-amber-400" />
            <span>Icons</span>
          </button>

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
                  ? "bg-secondary scale-110"
                  : "opacity-60 hover:opacity-100 hover:bg-popover"
              )}
            >
              {cat.icon}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 shrink-0 pl-1.5 border-l border-border">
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
      <div className="h-60 overflow-y-auto custom-scrollbar pt-2 space-y-3">
        {/* Search Mode */}
        {search ? (
          <div className="space-y-3">
            <div>
              <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Icons</p>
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
                        "w-7 h-7 rounded flex items-center justify-center hover:bg-[var(--card-elevated)] transition-all cursor-pointer text-neutral-300 hover:text-white",
                        selectedIcon === key && "bg-[#333333] ring-1 ring-white/50 text-white"
                      )}
                    >
                      <Comp className="w-3.5 h-3.5" style={{ color: selectedColor && selectedColor !== "none" ? selectedColor : undefined }} />
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Emojis</p>
              <div className="grid grid-cols-8 gap-1">
                {filteredEmojis?.map((em, idx) => (
                  <button
                    key={`${em}-${idx}`}
                    onClick={() => {
                      onSelect(em);
                      onClose?.();
                    }}
                    className={cn(
                      "w-7 h-7 rounded flex items-center justify-center text-sm hover:bg-[var(--card-elevated)] transition-all cursor-pointer",
                      selectedIcon === em && "bg-[#333333] ring-1 ring-white/50"
                    )}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : activeTab === "icons" ? (
          <div>
            <p className="text-[11px] font-bold text-neutral-400 mb-2 flex items-center gap-1">
              <span>Icons</span>
            </p>
            <div className="grid grid-cols-8 gap-1.5">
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
                      "w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[var(--card-elevated)] transition-all cursor-pointer text-neutral-300 hover:text-white",
                      selectedIcon === key && "bg-[#333333] ring-1 ring-white/50 text-white"
                    )}
                  >
                    <Comp className="w-4 h-4" style={{ color: selectedColor && selectedColor !== "none" ? selectedColor : undefined }} />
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
                  <p className="text-[11px] font-bold text-neutral-400 mb-2 flex items-center gap-1">
                    <span>{currentCategory.name}</span>
                  </p>
                  <div className="grid grid-cols-8 gap-1">
                    {currentCategory.emojis.map((em, idx) => (
                      <button
                        key={`${em}-${idx}`}
                        onClick={() => {
                          onSelect(em);
                          onClose?.();
                        }}
                        className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center text-base hover:bg-[var(--card-elevated)] transition-all cursor-pointer",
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
