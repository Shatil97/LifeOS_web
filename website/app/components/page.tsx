"use client";

import React, { useState, useEffect } from "react";
import {
  CheckSquare,
  Square,
  Clock,
  Flame,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Tag,
  Calendar,
  Filter,
  ArrowUpDown,
  MoreVertical,
  Layers,
  FileText,
  Share2,
  CheckCircle2,
  AlertCircle,
  Search,
  Sparkles,
  ChevronRight,
  GraduationCap,
  Camera,
  Globe,
  Video,
  Folder,
  Sliders,
  Trash2,
  ArrowLeft,
  LayoutGrid,
  List,
  Check,
  Flag,
  Bell,
  Repeat,
  Sun,
  Sunrise,
  Moon,
  ChevronDown,
  Paperclip,
  Type,
  Inbox,
  Settings,
  ChevronLeft,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";

export default function ComponentShowcase() {
  const [activeTab, setActiveTab] = useState("all");

  // Task State
  const [nlpText, setNlpText] = useState("Finish CSE327 lab report tomorrow at 5pm study");
  const [task1Done, setTask1Done] = useState(false);
  const [task2Done, setTask2Done] = useState(true);
  const [showDatePickerCard, setShowDatePickerCard] = useState(false);
  const [showTaskOptionsCard, setShowTaskOptionsCard] = useState(false);
  const [selectedDate, setSelectedDate] = useState(27);
  const [selectedPriority, setSelectedPriority] = useState<"high" | "medium" | "low" | "none">("high");
  const [dateTab, setDateTab] = useState<"date" | "duration">("date");
  const [selectedDateOption, setSelectedDateOption] = useState("Tomorrow, 5:00 PM");
  const [selectedRepeat, setSelectedRepeat] = useState("None");
  const [selectedReminder, setSelectedReminder] = useState("15m before");

  // Habit State
  const [habit1Checked, setHabit1Checked] = useState(false);
  const [habit2Checked, setHabit2Checked] = useState(true);
  const [habit1Streak, setHabit1Streak] = useState(14);
  const [habit2Streak, setHabit2Streak] = useState(28);

  // Focus Timer State
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [sessionType, setSessionType] = useState<"work" | "short" | "long">("work");

  // Review State
  const [review1Done, setReview1Done] = useState(false);

  // View Switcher State
  const [viewMode, setViewMode] = useState<"list" | "kanban" | "timeline">("list");

  // Topic Row Studied Toggle
  const [topic1Studied, setTopic1Studied] = useState(true);

  // Focus Timer Countdown Effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds]);

  const toggleTimer = () => setIsTimerRunning(!isTimerRunning);
  const resetTimer = () => {
    setIsTimerRunning(false);
    if (sessionType === "work") setTimerSeconds(25 * 60);
    if (sessionType === "short") setTimerSeconds(5 * 60);
    if (sessionType === "long") setTimerSeconds(15 * 60);
  };

  const changeSessionType = (type: "work" | "short" | "long") => {
    setSessionType(type);
    setIsTimerRunning(false);
    if (type === "work") setTimerSeconds(25 * 60);
    if (type === "short") setTimerSeconds(5 * 60);
    if (type === "long") setTimerSeconds(15 * 60);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const categories = [
    { id: "all", label: "All", icon: Sparkles },
    { id: "foundations", label: "Tokens", icon: Layers },
    { id: "tasks", label: "Tasks", icon: CheckSquare },
    { id: "habits", label: "Habits", icon: Flame },
    { id: "focus", label: "Focus", icon: Clock },
    { id: "study", label: "Study", icon: GraduationCap },
    { id: "projects", label: "Projects", icon: Folder },
    { id: "notes", label: "Notes", icon: FileText },
    { id: "content", label: "Content", icon: Share2 },
    { id: "shell", label: "Shell", icon: Sliders },
  ];

  const isVisible = (cat: string) => activeTab === "all" || activeTab === cat;

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-neutral-100 font-sans p-4 sm:p-8 relative selection:bg-[#FF9E43] selection:text-black">
      {/* Background Glow Ambient Light */}
      <div className="fixed top-0 left-1/4 w-[500px] h-[500px] bg-[#FF9E43]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[500px] h-[500px] bg-orange-900/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-10 relative z-10">
        {/* Gallery Header */}
        <header className="border-b border-[#242424] pb-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 mb-2">
                <Badge variant="default" className="gap-1.5 py-1 px-3">
                  <Sparkles className="w-3.5 h-3.5" />
                  shadcn UI + Lucide Design System
                </Badge>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                UI Components Showcase
              </h1>
              <p className="text-neutral-400 text-sm mt-1">
                Refined UI Component Library built with <code className="text-[#FF9E43] bg-[#171717] px-1.5 py-0.5 rounded font-mono text-xs">shadcn/ui</code> & <code className="text-[#FF9E43] bg-[#171717] px-1.5 py-0.5 rounded font-mono text-xs">lucide-react</code> from{" "}
                <code className="text-[#FF9E43] bg-[#171717] px-1.5 py-0.5 rounded font-mono text-xs">
                  Brain/Design/WebAppScreens.md
                </code>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <a href="/">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Home
                </Button>
              </a>
            </div>
          </div>

          {/* Navigation Filter Tabs */}
          <nav className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none pt-2">
            {categories.map((cat) => {
              const IconComp = cat.icon;
              return (
                <Button
                  key={cat.id}
                  onClick={() => setActiveTab(cat.id)}
                  variant={activeTab === cat.id ? "default" : "outline"}
                  size="sm"
                  className="whitespace-nowrap gap-1.5"
                >
                  <IconComp className="w-3.5 h-3.5" />
                  {cat.label}
                </Button>
              );
            })}
          </nav>
        </header>

        {/* ========================================================================= */}
        {/* 1. FOUNDATIONS & TOKENS */}
        {/* ========================================================================= */}
        {isVisible("foundations") && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2 border-b border-[#242424] pb-2">
              <Layers className="w-5 h-5 text-[#FF9E43]" />
              1. Foundations & Design Tokens
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Surface Elevation 1 */}
              <Card>
                <CardHeader>
                  <CardTitle>Surface Elevation 1 (`#171717` Card)</CardTitle>
                  <CardDescription>
                    Base container card with `#242424` hairline border.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-neutral-300">
                    Standard container used for task items, habits, project cards, and module widgets.
                  </p>
                </CardContent>
              </Card>

              {/* Surface Elevation 2 */}
              <Card className="bg-[#1F1F1F]/90 border-[#2E2E2E] shadow-2xl">
                <CardHeader>
                  <CardTitle className="text-[#FF9E43]">Surface Elevation 2 (`#1F1F1F` Floating Surface)</CardTitle>
                  <CardDescription>
                    Elevated containers for floating popovers, modals, and slide-over panels.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-neutral-300">
                    High contrast border depth for interactive floating elements.
                  </p>
                </CardContent>
              </Card>

              {/* Priority Swatches */}
              <Card>
                <CardHeader>
                  <CardTitle>Priority Color Tokens</CardTitle>
                  <CardDescription>Calibrated status badge indicators</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  <Badge variant="destructive" className="gap-1.5 py-1">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    High Priority (`#EF4444`)
                  </Badge>
                  <Badge variant="outline" className="gap-1.5 py-1">
                    <span className="w-2 h-2 rounded-full bg-orange-500" />
                    Medium Priority (`#F97316`)
                  </Badge>
                  <Badge variant="default" className="gap-1.5 py-1">
                    <span className="w-2 h-2 rounded-full bg-[#FF9E43]" />
                    Light Orange Accent (`#FF9E43`)
                  </Badge>
                  <Badge variant="secondary" className="gap-1.5 py-1">
                    <span className="w-2 h-2 rounded-full bg-neutral-400" />
                    Normal (`#9B9B9B`)
                  </Badge>
                </CardContent>
              </Card>
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* 2. TASKS & AGENDA COMPONENTS */}
        {/* ========================================================================= */}
        {isVisible("tasks") && (
          <section className="space-y-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2 border-b border-[#242424] pb-2">
              <CheckSquare className="w-5 h-5 text-neutral-400" />
              2. Tasks & Agenda Module Components
            </h2>

            {/* View Switcher, Filter, Sort Controls */}
            <Card>
              <CardContent className="p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-neutral-400 font-medium">`ViewToggle`:</span>
                  <div className="inline-flex p-1 rounded-lg bg-[#0D0D0D] border border-[#242424]">
                    <Button
                      size="sm"
                      variant={viewMode === "list" ? "default" : "ghost"}
                      onClick={() => setViewMode("list")}
                      className="gap-1.5 text-xs"
                    >
                      <List className="w-3.5 h-3.5" />
                      List
                    </Button>
                    <Button
                      size="sm"
                      variant={viewMode === "kanban" ? "default" : "ghost"}
                      onClick={() => setViewMode("kanban")}
                      className="gap-1.5 text-xs"
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      Kanban
                    </Button>
                    <Button
                      size="sm"
                      variant={viewMode === "timeline" ? "default" : "ghost"}
                      onClick={() => setViewMode("timeline")}
                      className="gap-1.5 text-xs"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      Timeline
                    </Button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" className="gap-1.5 text-neutral-300">
                    <Filter className="w-3.5 h-3.5 text-neutral-400" />
                    Filter (`FilterControl`)
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1.5 text-neutral-300">
                    <ArrowUpDown className="w-3.5 h-3.5 text-neutral-400" />
                    Sort (`SortControl`)
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* NLPTaskInput Component */}
            <Card className="border-[#242424]">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xs uppercase tracking-wider text-neutral-400 font-mono">
                    `NLPTaskInput` (Natural Language Task Creation)
                  </CardTitle>
                  <Badge variant="secondary" className="font-mono text-[11px]">Shortcut: Q</Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="relative">
                  <Input
                    type="text"
                    value={nlpText}
                    onChange={(e) => setNlpText(e.target.value)}
                    placeholder="+ Add task"
                    className="pl-10 pr-20 py-3 text-sm bg-[#0D0D0D] border-[#242424] focus:border-[#FF9E43]"
                  />
                  <Plus className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3.5" />
                  
                  {/* Wireframe Action Icons (Calendar & Chevron Down) */}
                  <div className="absolute right-2.5 top-2 flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setShowDatePickerCard(!showDatePickerCard);
                        setShowTaskOptionsCard(false);
                      }}
                      title="Date & Scheduling"
                      className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-800 transition"
                    >
                      <Calendar className="w-4.5 h-4.5" />
                    </button>
                    <button
                      onClick={() => {
                        setShowTaskOptionsCard(!showTaskOptionsCard);
                        setShowDatePickerCard(false);
                      }}
                      title="Task Options & Priority"
                      className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-800 transition"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Wireframe 1: Calendar & Scheduling Popover Card */}
                {showDatePickerCard && (
                  <div className="w-72 p-4 rounded-2xl bg-[#171717] border border-[#242424] shadow-2xl space-y-4 text-xs animate-in fade-in slide-in-from-top-2 relative z-30">
                    {/* Top Segmented Tabs */}
                    <div className="grid grid-cols-2 p-1 rounded-lg bg-[#0D0D0D] border border-[#242424]">
                      <button
                        onClick={() => setDateTab("date")}
                        className={`py-1 rounded-md font-semibold text-center transition ${
                          dateTab === "date" ? "bg-neutral-800 text-white shadow-sm" : "text-neutral-400 hover:text-white"
                        }`}
                      >
                        Date
                      </button>
                      <button
                        onClick={() => setDateTab("duration")}
                        className={`py-1 rounded-md font-semibold text-center transition ${
                          dateTab === "duration" ? "bg-neutral-800 text-white shadow-sm" : "text-neutral-400 hover:text-white"
                        }`}
                      >
                        Duration
                      </button>
                    </div>

                    {/* Quick Presets Icons */}
                    <div className="flex items-center justify-around py-1 text-neutral-400">
                      <button title="Today" className="p-2 rounded-lg hover:bg-neutral-800 hover:text-[#FF9E43] transition">
                        <Sun className="w-4 h-4" />
                      </button>
                      <button title="Tomorrow" className="p-2 rounded-lg hover:bg-neutral-800 hover:text-[#FF9E43] transition">
                        <Sunrise className="w-4 h-4" />
                      </button>
                      <button title="Next Week" className="p-2 rounded-lg hover:bg-neutral-800 hover:text-[#FF9E43] transition flex items-center gap-0.5 text-[10px] font-bold">
                        <Calendar className="w-4 h-4" /> +7
                      </button>
                      <button title="Evening" className="p-2 rounded-lg hover:bg-neutral-800 hover:text-[#FF9E43] transition">
                        <Moon className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Month Header */}
                    <div className="flex items-center justify-between font-semibold text-white px-1">
                      <span>August 2026</span>
                      <div className="flex items-center gap-2 text-neutral-400">
                        <button className="hover:text-white"><ChevronLeft className="w-3.5 h-3.5" /></button>
                        <span className="text-[10px]">o</span>
                        <button className="hover:text-white"><ChevronRight className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>

                    {/* Interactive Calendar Grid */}
                    <div className="space-y-1">
                      <div className="grid grid-cols-7 text-center text-[11px] font-bold text-neutral-500">
                        <span>S</span><span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span>
                      </div>
                      <div className="grid grid-cols-7 gap-1 text-center text-xs">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31].map((day) => (
                          <button
                            key={day}
                            onClick={() => setSelectedDate(day)}
                            className={`h-7 w-7 rounded-full flex items-center justify-center mx-auto transition text-xs ${
                              selectedDate === day
                                ? "bg-[#FF9E43] text-neutral-950 font-bold shadow"
                                : "text-neutral-300 hover:bg-neutral-800"
                            }`}
                          >
                            {day}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Options List */}
                    <div className="space-y-1 border-t border-[#242424] pt-2 text-neutral-300">
                      <div className="flex items-center justify-between p-2 rounded-lg hover:bg-neutral-800 cursor-pointer">
                        <span className="flex items-center gap-2 text-xs"><Clock className="w-4 h-4 text-neutral-400" /> Time</span>
                        <span className="text-neutral-500 text-xs">›</span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg hover:bg-neutral-800 cursor-pointer">
                        <span className="flex items-center gap-2 text-xs"><Bell className="w-4 h-4 text-neutral-400" /> Reminder</span>
                        <span className="text-neutral-500 text-xs">›</span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg hover:bg-neutral-800 cursor-pointer">
                        <span className="flex items-center gap-2 text-xs"><Repeat className="w-4 h-4 text-neutral-400" /> Repeat</span>
                        <span className="text-neutral-500 text-xs">›</span>
                      </div>
                    </div>

                    {/* Action Footer */}
                    <div className="flex items-center gap-2 pt-2 border-t border-[#242424]">
                      <Button variant="outline" size="sm" onClick={() => setShowDatePickerCard(false)} className="flex-1 text-neutral-300 border-neutral-700">
                        Clear
                      </Button>
                      <Button size="sm" onClick={() => setShowDatePickerCard(false)} className="flex-1 font-bold">
                        OK
                      </Button>
                    </div>
                  </div>
                )}

                {/* Wireframe 2: Task Options & Priority Popover Card */}
                {showTaskOptionsCard && (
                  <div className="w-64 p-4 rounded-2xl bg-[#171717] border border-[#242424] shadow-2xl space-y-3 text-xs animate-in fade-in slide-in-from-top-2 relative z-30">
                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-neutral-400">Priority</span>
                      <div className="flex items-center justify-between p-1 bg-[#0D0D0D] rounded-xl border border-[#242424]">
                        <button
                          onClick={() => setSelectedPriority("high")}
                          title="High Priority"
                          className={`p-2 rounded-lg transition ${selectedPriority === "high" ? "bg-neutral-800 shadow" : "hover:bg-neutral-800/50"}`}
                        >
                          <Flag className="w-4 h-4 text-red-500 fill-red-500" />
                        </button>
                        <button
                          onClick={() => setSelectedPriority("medium")}
                          title="Medium Priority"
                          className={`p-2 rounded-lg transition ${selectedPriority === "medium" ? "bg-neutral-800 shadow" : "hover:bg-neutral-800/50"}`}
                        >
                          <Flag className="w-4 h-4 text-amber-400 fill-amber-400" />
                        </button>
                        <button
                          onClick={() => setSelectedPriority("low")}
                          title="Low Priority"
                          className={`p-2 rounded-lg transition ${selectedPriority === "low" ? "bg-neutral-800 shadow" : "hover:bg-neutral-800/50"}`}
                        >
                          <Flag className="w-4 h-4 text-blue-500 fill-blue-500" />
                        </button>
                        <button
                          onClick={() => setSelectedPriority("none")}
                          title="No Priority"
                          className={`p-2 rounded-lg transition ${selectedPriority === "none" ? "bg-neutral-800 shadow" : "hover:bg-neutral-800/50"}`}
                        >
                          <Flag className="w-4 h-4 text-neutral-400" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1 border-t border-[#242424] pt-2 text-neutral-300">
                      <div className="flex items-center justify-between p-2 rounded-lg hover:bg-neutral-800 cursor-pointer">
                        <span className="flex items-center gap-2 text-xs"><Inbox className="w-4 h-4 text-neutral-400" /> Inbox</span>
                        <span className="text-neutral-500 text-xs">›</span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg hover:bg-neutral-800 cursor-pointer">
                        <span className="flex items-center gap-2 text-xs"><Tag className="w-4 h-4 text-neutral-400" /> Tags</span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg hover:bg-neutral-800 cursor-pointer">
                        <span className="flex items-center gap-2 text-xs"><Paperclip className="w-4 h-4 text-neutral-400" /> Attachment</span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg hover:bg-neutral-800 cursor-pointer">
                        <span className="flex items-center gap-2 text-xs"><Type className="w-4 h-4 text-neutral-400" /> Add from Template</span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg hover:bg-neutral-800 cursor-pointer">
                        <span className="flex items-center gap-2 text-xs"><FileText className="w-4 h-4 text-neutral-400" /> Convert to Note</span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg hover:bg-neutral-800 cursor-pointer border-t border-[#242424] pt-2 mt-1">
                        <span className="flex items-center gap-2 text-xs text-neutral-400"><Settings className="w-4 h-4" /> Input Box Setting</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Natural Language Parsing Preview Bar */}
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="text-neutral-400 font-mono text-[11px] mr-1">NLP Parsed:</span>
                  <Badge variant="outline" className="gap-1.5 py-1 px-3 text-xs font-medium border-neutral-700 bg-neutral-900/90 text-neutral-200">
                    <Calendar className="w-3.5 h-3.5 text-[#FF9E43]" />
                    August {selectedDate}, 2026
                  </Badge>
                  <Badge variant="secondary" className="gap-1.5 py-1 px-3 text-xs font-mono text-neutral-200">
                    <Tag className="w-3.5 h-3.5 text-neutral-400" />
                    study
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* TaskItem Rows */}
            <div className="space-y-3">
              <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                `TaskItem` Component Matrix
              </div>

              {/* High Priority Task (Unchecked Red Box Border) */}
              <Card
                className={`transition-all border-[#242424] hover:border-neutral-700 ${
                  task1Done ? "bg-[#121212]/70 opacity-70" : "bg-[#171717]"
                }`}
              >
                <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    {/* Top Row: Priority-Colored Unchecked Box + Title */}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setTask1Done(!task1Done)}
                        title="High Priority Task"
                        className={`w-5 h-5 rounded flex items-center justify-center transition-all shrink-0 ${
                          task1Done
                            ? "bg-neutral-800 border border-neutral-700 text-neutral-400 shadow-none"
                            : "bg-red-950/40 border-2 border-red-500 text-transparent hover:bg-red-500/20"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </button>

                      <h4
                        className={`text-base font-semibold tracking-tight transition-colors ${
                          task1Done ? "line-through text-neutral-400 decoration-neutral-500" : "text-white"
                        }`}
                      >
                        Prepare CSE327 Architecture Diagram & Flowchart
                      </h4>
                    </div>

                    {/* Metadata Row Below Title (No flag chips!) */}
                    <div className="flex flex-wrap items-center gap-2.5 pt-0.5 pl-8 sm:pl-8">
                      <span className="text-neutral-300 flex items-center gap-1.5 text-xs font-medium bg-neutral-900/90 border border-neutral-800 px-2.5 py-1 rounded-md">
                        <Clock className="w-3.5 h-3.5 text-[#FF9E43]" /> Due 5:00 PM (Today)
                      </span>
                      <Badge variant="secondary" className="gap-1.5 py-1 px-2.5 text-xs font-mono text-neutral-200">
                        <Layers className="w-3.5 h-3.5 text-neutral-400" />
                        3/5 Subtasks
                      </Badge>
                      <Badge variant="outline" className="gap-1.5 py-1 px-2.5 text-xs font-mono text-neutral-300 border-neutral-800">
                        <Tag className="w-3.5 h-3.5 text-neutral-400" />
                        academic
                      </Badge>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs text-neutral-300">
                      <Play className="w-3.5 h-3.5 text-[#FF9E43]" />
                      Focus
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-400">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Medium Priority Completed Task (Unchecked Yellow Box Border) */}
              <Card
                className={`transition-all border-[#242424] hover:border-neutral-700 ${
                  task2Done ? "bg-[#121212]/70" : "bg-[#171717]"
                }`}
              >
                <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    {/* Top Row: Priority-Colored Unchecked Box + Title */}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setTask2Done(!task2Done)}
                        title="Medium Priority Task"
                        className={`w-5 h-5 rounded flex items-center justify-center transition-all shrink-0 ${
                          task2Done
                            ? "bg-neutral-800 border border-neutral-700 text-neutral-400 shadow-none"
                            : "bg-amber-950/40 border-2 border-amber-400 text-transparent hover:bg-amber-400/20"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </button>

                      <h4
                        className={`text-base font-semibold tracking-tight transition-colors ${
                          task2Done ? "line-through text-neutral-400 decoration-neutral-500" : "text-white"
                        }`}
                      >
                        Review client feedback for Life OS frontend landing screen
                      </h4>
                    </div>

                    {/* Metadata Row Below Title (No flag chips!) */}
                    <div className="flex flex-wrap items-center gap-2.5 pt-0.5 pl-8 sm:pl-8">
                      <span className="text-neutral-300 flex items-center gap-1.5 text-xs font-medium bg-neutral-900/90 border border-neutral-800 px-2.5 py-1 rounded-md">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Completed
                      </span>
                      <Badge variant="outline" className="gap-1.5 py-1 px-2.5 text-xs font-mono text-neutral-300 border-neutral-800">
                        <Tag className="w-3.5 h-3.5 text-neutral-400" />
                        agency
                      </Badge>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-400">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* BulkActionBar Component */}
            <div className="p-3.5 rounded-xl bg-[#171717] border border-[#242424] shadow-2xl flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#FF9E43] animate-pulse" />
                <span className="text-xs font-semibold text-neutral-200">
                  `BulkActionBar`: 2 Tasks Selected
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button size="sm" variant="default" className="gap-1.5 text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Complete All
                </Button>
                <Button size="sm" variant="secondary" className="gap-1.5 text-xs text-neutral-200 bg-neutral-800 border-neutral-700/60 hover:bg-neutral-700">
                  <Calendar className="w-3.5 h-3.5 text-neutral-400" /> Due Date
                </Button>
                <Button size="sm" variant="secondary" className="gap-1.5 text-xs text-neutral-200 bg-neutral-800 border-neutral-700/60 hover:bg-neutral-700">
                  <Tag className="w-3.5 h-3.5 text-neutral-400" /> Add Tag
                </Button>
                <Button size="sm" variant="destructive" className="gap-1.5 text-xs bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500/25">
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </Button>
              </div>
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* 3. HABITS COMPONENTS */}
        {/* ========================================================================= */}
        {isVisible("habits") && (
          <section className="space-y-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2 border-b border-[#242424] pb-2">
              <Flame className="w-5 h-5 text-neutral-400" />
              3. Habits Module Components
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* HabitItem 1 */}
              <Card>
                <CardContent className="p-5 flex items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">💧</span>
                      <h3 className="text-sm sm:text-base font-semibold text-white tracking-tight">Drink 3L Water Daily</h3>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <Badge variant="secondary">Daily</Badge>
                      <Badge variant="outline" className="gap-1.5 font-mono text-[11px]">
                        <Flame className="w-3.5 h-3.5 fill-[#FF9E43]" />
                        {habit1Streak} days streak
                      </Badge>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setHabit1Checked(!habit1Checked);
                      setHabit1Streak((s) => (habit1Checked ? s - 1 : s + 1));
                    }}
                    className={`w-6 h-6 rounded-md flex items-center justify-center transition-all shrink-0 ${
                      habit1Checked
                        ? "bg-[#FF9E43] border border-[#FF9E43] text-neutral-950 shadow-sm"
                        : "bg-neutral-900 border border-neutral-700 hover:border-[#FF9E43] text-transparent"
                    }`}
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                  </button>
                </CardContent>
              </Card>

              {/* HabitItem 2 */}
              <Card>
                <CardContent className="p-5 flex items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">📚</span>
                      <h3 className="text-sm sm:text-base font-semibold text-white tracking-tight">Read 20 Pages Literature</h3>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <Badge variant="secondary">Mon, Wed, Fri</Badge>
                      <Badge variant="outline" className="gap-1.5 font-mono text-[11px]">
                        <Flame className="w-3.5 h-3.5 fill-[#FF9E43]" />
                        {habit2Streak} days streak
                      </Badge>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setHabit2Checked(!habit2Checked);
                      setHabit2Streak((s) => (habit2Checked ? s - 1 : s + 1));
                    }}
                    className={`w-6 h-6 rounded-md flex items-center justify-center transition-all shrink-0 ${
                      habit2Checked
                        ? "bg-[#FF9E43] border border-[#FF9E43] text-neutral-950 shadow-sm"
                        : "bg-neutral-900 border border-neutral-700 hover:border-[#FF9E43] text-transparent"
                    }`}
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                  </button>
                </CardContent>
              </Card>
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* 4. FOCUS & POMODORO COMPONENTS */}
        {/* ========================================================================= */}
        {isVisible("focus") && (
          <section className="space-y-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2 border-b border-[#242424] pb-2">
              <Clock className="w-5 h-5 text-neutral-400" />
              4. Focus & Pomodoro Module Components
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
              {/* FocusTimer Circular Progress Component */}
              <Card className="lg:col-span-2 p-8 bg-[#171717] border-[#242424] shadow-2xl flex flex-col items-center justify-center space-y-6 relative overflow-hidden">
                <div className="absolute top-4 left-4 text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                  `FocusTimer` SVG Progress Ring
                </div>

                {/* Session Type Selectors */}
                <div className="inline-flex p-1 rounded-xl bg-[#0D0D0D] border border-[#242424]">
                  <Button
                    size="sm"
                    variant={sessionType === "work" ? "default" : "ghost"}
                    onClick={() => changeSessionType("work")}
                    className="text-xs"
                  >
                    Work (25m)
                  </Button>
                  <Button
                    size="sm"
                    variant={sessionType === "short" ? "default" : "ghost"}
                    onClick={() => changeSessionType("short")}
                    className="text-xs text-neutral-300"
                  >
                    Short Break (5m)
                  </Button>
                  <Button
                    size="sm"
                    variant={sessionType === "long" ? "default" : "ghost"}
                    onClick={() => changeSessionType("long")}
                    className="text-xs text-neutral-300"
                  >
                    Long Break (15m)
                  </Button>
                </div>

                {/* Circular SVG Ring */}
                <div className="relative w-56 h-56 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      className="stroke-[#0D0D0D] fill-none"
                      strokeWidth="6"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      className="stroke-[#FF9E43] fill-none transition-all duration-1000"
                      strokeWidth="6"
                      strokeDasharray="263.89"
                      strokeDashoffset={
                        263.89 -
                        (263.89 * timerSeconds) /
                          (sessionType === "work" ? 1500 : sessionType === "short" ? 300 : 900)
                      }
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-4xl font-extrabold tracking-tight text-white font-mono">
                      {formatTimer(timerSeconds)}
                    </span>
                    <span className="text-xs text-neutral-400 font-medium mt-1">
                      {isTimerRunning ? "Deep Work Active" : "Paused"}
                    </span>
                  </div>
                </div>

                {/* Focus Controls */}
                <div className="flex items-center gap-4">
                  <Button size="lg" onClick={toggleTimer} className="rounded-full gap-2 font-semibold">
                    {isTimerRunning ? (
                      <>
                        <Pause className="w-4 h-4" /> Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-[#121212]" /> Start Session
                      </>
                    )}
                  </Button>
                  <Button variant="outline" size="icon" onClick={resetTimer} className="rounded-full text-neutral-400 border-neutral-700">
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                </div>
              </Card>

              {/* MiniFocusWidget */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-xs uppercase tracking-wider text-neutral-400">
                    `MiniFocusWidget` Header Component
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="p-4 rounded-xl bg-[#0D0D0D] border border-[#242424] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-[#FF9E43] animate-ping" />
                      <div>
                        <div className="text-xs font-bold text-white font-mono">
                          {formatTimer(timerSeconds)}
                        </div>
                        <div className="text-[11px] text-neutral-400">Target: CSE327 Architecture</div>
                      </div>
                    </div>
                    <Button size="sm" onClick={toggleTimer}>
                      {isTimerRunning ? "Pause" : "Play"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* 5. ACADEMIC STUDY COMPONENTS */}
        {/* ========================================================================= */}
        {isVisible("study") && (
          <section className="space-y-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2 border-b border-[#242424] pb-2">
              <GraduationCap className="w-5 h-5 text-neutral-400" />
              5. Academic Study & Spaced Repetition Components
            </h2>

            {/* SpacedRepetitionSchedule 5-Step Ladder */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xs uppercase tracking-wider text-neutral-400">
                  `SpacedRepetitionSchedule` (5-Step Interval Ladder)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex-1 min-w-[120px] p-3 rounded-xl bg-emerald-950/30 border border-emerald-800/40 text-center">
                    <div className="text-xs font-bold text-emerald-400">Step 1</div>
                    <div className="text-[11px] text-neutral-300">Day 1 (Completed)</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-neutral-600 hidden sm:block" />
                  <div className="flex-1 min-w-[120px] p-3 rounded-xl bg-orange-500/10 border border-[#FF9E43]/40 text-center shadow-lg">
                    <div className="text-xs font-bold text-[#FF9E43]">Step 2</div>
                    <div className="text-[11px] text-[#FF9E43] font-semibold">Day 3 (Due Today!)</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-neutral-600 hidden sm:block" />
                  <div className="flex-1 min-w-[120px] p-3 rounded-xl bg-[#0D0D0D] border border-[#242424] text-center">
                    <div className="text-xs font-bold text-neutral-400">Step 3</div>
                    <div className="text-[11px] text-neutral-500">Day 7 (Upcoming)</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-neutral-600 hidden sm:block" />
                  <div className="flex-1 min-w-[120px] p-3 rounded-xl bg-[#0D0D0D] border border-[#242424] text-center">
                    <div className="text-xs font-bold text-neutral-400">Step 4</div>
                    <div className="text-[11px] text-neutral-500">Day 14 (Upcoming)</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-neutral-600 hidden sm:block" />
                  <div className="flex-1 min-w-[120px] p-3 rounded-xl bg-[#0D0D0D] border border-[#242424] text-center">
                    <div className="text-xs font-bold text-neutral-400">Step 5</div>
                    <div className="text-[11px] text-neutral-500">Day 30 (Final)</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* ReviewItem & CourseCard */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* DueReviewWidget Card */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-xs uppercase tracking-wider text-neutral-400">
                    `DueReviewWidget` & `ReviewItem`
                  </CardTitle>
                  <Badge variant="outline">3 Due</Badge>
                </CardHeader>
                <CardContent>
                  <div className="p-4 sm:p-5 rounded-xl bg-[#0D0D0D] border border-[#242424] flex items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <h4 className={`text-base font-semibold tracking-tight transition-colors ${review1Done ? "line-through text-neutral-400 decoration-neutral-500" : "text-white"}`}>
                        Software Architecture Patterns
                      </h4>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary" className="text-xs py-0.5 px-2 font-mono text-neutral-300">CSE327</Badge>
                        <span className="text-xs text-[#FF9E43] font-medium">Overdue by 1 day (Interval Step 2)</span>
                      </div>
                    </div>

                    <button
                      onClick={() => setReview1Done(!review1Done)}
                      className={`w-6 h-6 rounded-md flex items-center justify-center transition-all shrink-0 ${
                        review1Done
                          ? "bg-[#FF9E43] border border-[#FF9E43] text-neutral-950 shadow-sm"
                          : "bg-neutral-900 border border-neutral-700 hover:border-[#FF9E43] text-transparent"
                      }`}
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                    </button>
                  </div>
                </CardContent>
              </Card>

              {/* CourseCard Component */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-bold">Software Engineering</CardTitle>
                    <div className="mt-1">
                      <Badge variant="secondary" className="font-mono text-xs">CSE327</Badge>
                    </div>
                  </div>
                  <CardDescription>Credits: 3.0</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-neutral-400">
                      <span>Mid Exam Coverage</span>
                      <span className="text-neutral-200 font-semibold">85%</span>
                    </div>
                    <Progress value={85} />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-neutral-400">
                      <span>Final Exam Coverage</span>
                      <span className="text-neutral-200 font-semibold">45%</span>
                    </div>
                    <Progress value={45} />
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* 6. PROJECTS COMPONENTS */}
        {/* ========================================================================= */}
        {isVisible("projects") && (
          <section className="space-y-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2 border-b border-[#242424] pb-2">
              <Folder className="w-5 h-5 text-neutral-400" />
              6. Projects Module Components
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* ProjectCard */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Life OS Web Client</CardTitle>
                  <Badge variant="secondary">Active Phase</Badge>
                </CardHeader>
                <CardContent className="space-y-3">
                  <CardDescription>
                    Next.js App Router, Tailwind CSS Notion Black & White dashboard & system.
                  </CardDescription>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-neutral-400">
                      <span>Milestones Completed</span>
                      <span className="text-neutral-200 font-semibold">4/6 (66%)</span>
                    </div>
                    <Progress value={66} />
                  </div>
                </CardContent>
              </Card>

              {/* MilestoneList */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-xs uppercase tracking-wider text-neutral-400">
                    `MilestoneList` Checklist
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-neutral-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="line-through text-neutral-500">M1: Design System Specification</span>
                  </div>
                  <div className="flex items-center gap-2 text-neutral-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="line-through text-neutral-500">M2: Scaffold Next.js App Router</span>
                  </div>
                  <div className="flex items-center gap-2 text-white font-medium">
                    <Square className="w-4 h-4 text-neutral-400" />
                    <span>M3: Component Gallery Showcase (/components)</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* 7. NOTES COMPONENTS */}
        {/* ========================================================================= */}
        {isVisible("notes") && (
          <section className="space-y-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2 border-b border-[#242424] pb-2">
              <FileText className="w-5 h-5 text-neutral-400" />
              7. Notes & Quick Ideas Module Components
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* NoteCard Component */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Client Project Strategy Idea</CardTitle>
                  <Badge variant="secondary">2 hours ago</Badge>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    Implement custom ambient light background for hero landing pages to increase visual delight...
                  </p>
                  <div className="pt-2 border-t border-[#242424] flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Button size="sm" variant="outline" className="gap-1.5 text-neutral-300">
                        <CheckSquare className="w-3.5 h-3.5 text-neutral-400" />
                        Convert to Task
                      </Button>
                      <Button size="sm" variant="outline" className="gap-1.5 text-neutral-300">
                        <Folder className="w-3.5 h-3.5 text-neutral-400" />
                        Convert to Project
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* QuickCaptureModal Preview */}
              <Card className="bg-[#171717] border-[#242424]">
                <CardHeader>
                  <CardTitle className="text-xs uppercase tracking-wider text-neutral-400">
                    `QuickCaptureModal` (Shortcut: N)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <textarea
                    rows={2}
                    placeholder="Type quick idea or note here..."
                    className="w-full p-3 rounded-xl bg-[#0D0D0D] border border-[#242424] text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#FF9E43]"
                  />
                  <div className="flex justify-end">
                    <Button size="sm">Save to Notes Inbox</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* 8. CONTENT COMPONENTS */}
        {/* ========================================================================= */}
        {isVisible("content") && (
          <section className="space-y-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2 border-b border-[#242424] pb-2">
              <Share2 className="w-5 h-5 text-neutral-400" />
              8. Content Management Module Components
            </h2>

            {/* SocialAccountsManager */}
            <Card>
              <CardContent className="p-4 flex flex-wrap items-center gap-4">
                <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                  `SocialAccountsManager`:
                </span>
                <Badge variant="secondary" className="gap-1.5 py-1">
                  <Camera className="w-3.5 h-3.5 text-neutral-400" /> @shetu.dev
                </Badge>
                <Badge variant="secondary" className="gap-1.5 py-1">
                  <Globe className="w-3.5 h-3.5 text-neutral-400" /> @shetu_builds
                </Badge>
                <Badge variant="secondary" className="gap-1.5 py-1">
                  <Video className="w-3.5 h-3.5 text-red-500" /> Shetu Code
                </Badge>
              </CardContent>
            </Card>

            {/* ContentItemCard */}
            <Card className="max-w-md">
              <CardHeader className="flex flex-row items-center justify-between">
                <Badge variant="secondary" className="gap-1 text-neutral-200">
                  <Camera className="w-3.5 h-3.5" /> Instagram Reel
                </Badge>
                <span className="text-xs text-neutral-400 font-medium">Scheduled: Tomorrow 6:00 PM</span>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-neutral-200">
                  "How I built a Notion Black & White + Light Orange Next.js design system..."
                </p>
              </CardContent>
            </Card>
          </section>
        )}

        {/* ========================================================================= */}
        {/* 9. SHELL & FEEDBACK COMPONENTS */}
        {/* ========================================================================= */}
        {isVisible("shell") && (
          <section className="space-y-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2 border-b border-[#242424] pb-2">
              <Sliders className="w-5 h-5 text-neutral-400" />
              9. Shell & Feedback Components
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* CommandPaletteTrigger */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-xs uppercase tracking-wider text-neutral-400">
                    `CommandPaletteTrigger` (`Cmd+K`)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="p-3 rounded-xl bg-[#0D0D0D] border border-[#242424] flex items-center justify-between text-xs text-neutral-500">
                    <span className="flex items-center gap-2">
                      <Search className="w-4 h-4 text-neutral-400" /> Search or type a command...
                    </span>
                    <kbd className="px-2 py-0.5 rounded bg-[#171717] border border-[#242424] text-[10px] text-neutral-400 font-mono">
                      ⌘K
                    </kbd>
                  </div>
                </CardContent>
              </Card>

              {/* ErrorMessageBanner */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-xs uppercase tracking-wider text-neutral-400">
                    `ErrorMessageBanner` Alert Component
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-900/50 flex items-center gap-3 text-xs text-red-300">
                    <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
                    <span>Authentication failed: Invalid credentials or session expired.</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
