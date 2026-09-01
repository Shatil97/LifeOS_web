"use client";

import React, { useState, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Sidebar, TopBar } from "@/components/shared/layout";
import {
  ContentStatsHeader,
  SocialAccountCard,
  ContentCard,
  ContentStatusColumn,
  AccountModal,
  ContentModal,
  PlatformIcon,
  PlatformBadge,
  getPlatformConfig,
  ContentStatus,
  SocialAccountItem,
  ContentItemData,
  ContentStatsData,
  STATUS_DETAILS,
} from "@/components/modules/content-components";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Share2,
  Plus,
  Search,
  Kanban,
  List,
  Filter,
  Calendar,
  Sparkles,
  Settings2,
  Trash2,
  Edit2,
  Copy,
  Check,
  Globe,
  SlidersHorizontal,
  ChevronDown,
  Clock,
  Layers,
  AtSign,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function ContentDashboardPage() {
  // State
  const [selectedAccountId, setSelectedAccountId] = useState<Id<"socialAccounts"> | "all">("all");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<ContentStatus | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [showAccountsPanel, setShowAccountsPanel] = useState(false);

  // Modals state
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<SocialAccountItem | null>(null);

  const [isContentModalOpen, setIsContentModalOpen] = useState(false);
  const [editingContent, setEditingContent] = useState<ContentItemData | null>(null);
  const [modalDefaultStatus, setModalDefaultStatus] = useState<ContentStatus>("idea");

  // Convex Queries
  const rawAccounts = (useQuery(api.content.listSocialAccounts) || []) as SocialAccountItem[];
  const rawContent = (useQuery(api.content.listContentItems, {
    accountId: selectedAccountId === "all" ? undefined : selectedAccountId,
    status: selectedStatusFilter === "all" ? undefined : selectedStatusFilter,
    search: searchQuery.trim() || undefined,
  }) || []) as ContentItemData[];

  const rawStats = (useQuery(api.content.getContentStats) || {
    totalItems: 0,
    ideas: 0,
    drafting: 0,
    scheduled: 0,
    posted: 0,
    scheduledThisWeek: 0,
    totalAccounts: 0,
  }) as ContentStatsData;

  // Convex Mutations
  const createAccountMutation = useMutation(api.content.createSocialAccount);
  const updateAccountMutation = useMutation(api.content.updateSocialAccount);
  const removeAccountMutation = useMutation(api.content.removeSocialAccount);

  const createContentMutation = useMutation(api.content.createContentItem);
  const updateContentMutation = useMutation(api.content.updateContentItem);
  const removeContentMutation = useMutation(api.content.removeContentItem);
  const updateStatusMutation = useMutation(api.content.updateContentStatus);
  const scheduleContentMutation = useMutation(api.content.scheduleContent);

  // Group items by status for Kanban view
  const itemsByStatus = useMemo(() => {
    const map: Record<ContentStatus, ContentItemData[]> = {
      idea: [],
      drafting: [],
      scheduled: [],
      posted: [],
    };

    for (const item of rawContent) {
      if (map[item.status]) {
        map[item.status].push(item);
      }
    }

    return map;
  }, [rawContent]);

  // Account Handlers
  const handleSaveAccount = async (data: {
    platform: string;
    handle: string;
    purpose?: string;
  }) => {
    if (editingAccount) {
      await updateAccountMutation({
        accountId: editingAccount._id,
        patch: data,
      });
    } else {
      await createAccountMutation(data);
    }
  };

  const handleDeleteAccount = async (account: SocialAccountItem) => {
    if (
      confirm(
        `Are you sure you want to delete ${account.handle} (${account.platform})? All associated posts will be removed.`
      )
    ) {
      if (selectedAccountId === account._id) {
        setSelectedAccountId("all");
      }
      await removeAccountMutation({ accountId: account._id });
    }
  };

  // Content Handlers
  const handleSaveContent = async (data: {
    accountId: Id<"socialAccounts">;
    title: string;
    status: ContentStatus;
    scheduledAt?: number;
    body?: string;
  }) => {
    if (editingContent) {
      await updateContentMutation({
        contentId: editingContent._id,
        patch: {
          accountId: data.accountId,
          title: data.title,
          status: data.status,
          scheduledAt: data.scheduledAt ?? null,
          body: data.body,
        },
      });
    } else {
      await createContentMutation(data);
    }
  };

  const handleDeleteContent = async (contentId: Id<"contentItems">) => {
    if (confirm("Are you sure you want to delete this content item?")) {
      await removeContentMutation({ contentId });
      setIsContentModalOpen(false);
    }
  };

  const handleStatusChange = async (
    item: ContentItemData,
    newStatus: ContentStatus
  ) => {
    await updateStatusMutation({
      contentId: item._id,
      status: newStatus,
    });
  };

  const handleOpenCreateModal = (defaultStatus: ContentStatus = "idea") => {
    setEditingContent(null);
    setModalDefaultStatus(defaultStatus);
    setIsContentModalOpen(true);
  };

  const handleOpenEditModal = (item: ContentItemData) => {
    setEditingContent(item);
    setIsContentModalOpen(true);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#111111] text-foreground">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* TopBar */}
        <TopBar
          title="Content Operating System"
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Content Management" },
          ]}
        />

        {/* Action Header & Filter Bar */}
        <div className="p-4 sm:p-6 pb-2 border-b border-[#222222] bg-[#141414] shrink-0 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center font-bold">
                  <Share2 className="w-4 h-4" />
                </div>
                <div>
                  <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white flex items-center gap-2">
                    Publishing OS & Pipeline
                    <Badge
                      variant="secondary"
                      className="px-2 py-0.5 text-xs font-mono bg-neutral-800 text-neutral-300 border-neutral-700"
                    >
                      {rawContent.length} items
                    </Badge>
                  </h1>
                </div>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowAccountsPanel(!showAccountsPanel)}
                className={cn(
                  "border-[#2E2E2E] text-xs font-semibold gap-1.5 rounded-xl",
                  showAccountsPanel
                    ? "bg-primary/10 text-primary border-primary/40"
                    : "text-neutral-300 hover:bg-[#202020] hover:text-white"
                )}
              >
                <AtSign className="w-3.5 h-3.5" />
                <span>Manage Accounts ({rawAccounts.length})</span>
              </Button>

              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setEditingAccount(null);
                  setIsAccountModalOpen(true);
                }}
                className="border-[#2E2E2E] text-xs font-semibold text-neutral-300 hover:bg-[#202020] hover:text-white gap-1.5 rounded-xl"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Account</span>
              </Button>

              <Button
                size="sm"
                onClick={() => handleOpenCreateModal("idea")}
                disabled={rawAccounts.length === 0}
                className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold gap-1.5 rounded-xl shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Post</span>
              </Button>
            </div>
          </div>

          {/* Stats Bar */}
          <ContentStatsHeader stats={rawStats} />

          {/* Connected Accounts Drawer / Section (Collapsible) */}
          {showAccountsPanel && (
            <div className="p-4 rounded-2xl border border-[#262626] bg-[#171717] space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-primary" />
                  <h3 className="text-xs font-bold text-neutral-200">
                    Connected Social Channels ({rawAccounts.length})
                  </h3>
                </div>
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    setEditingAccount(null);
                    setIsAccountModalOpen(true);
                  }}
                  className="text-xs text-primary hover:text-primary/80 hover:bg-primary/10 gap-1 rounded-lg"
                >
                  <Plus className="w-3 h-3" /> Connect Channel
                </Button>
              </div>

              {rawAccounts.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-[#282828] rounded-xl text-neutral-500 text-xs">
                  No social accounts connected yet. Click "+ Connect Channel" to start.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {rawAccounts.map((acc) => (
                    <SocialAccountCard
                      key={acc._id}
                      account={acc}
                      isSelected={selectedAccountId === acc._id}
                      onSelect={(a) =>
                        setSelectedAccountId(
                          selectedAccountId === a._id ? "all" : a._id
                        )
                      }
                      onEdit={(a) => {
                        setEditingAccount(a);
                        setIsAccountModalOpen(true);
                      }}
                      onDelete={handleDeleteAccount}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Channel Tabs & View Switcher */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
            {/* Account Switcher Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pb-1">
              <button
                type="button"
                onClick={() => setSelectedAccountId("all")}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-semibold font-mono border transition-all shrink-0 cursor-pointer",
                  selectedAccountId === "all"
                    ? "bg-primary text-primary-foreground border-primary font-bold shadow-xs"
                    : "bg-[#1A1A1A] border-[#2A2A2A] text-neutral-400 hover:text-white hover:border-[#383838]"
                )}
              >
                All Channels ({rawStats.totalItems})
              </button>

              {rawAccounts.map((acc) => {
                const isSelected = selectedAccountId === acc._id;
                const config = getPlatformConfig(acc.platform);
                return (
                  <button
                    key={acc._id}
                    type="button"
                    onClick={() => setSelectedAccountId(acc._id)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold font-mono border transition-all shrink-0 cursor-pointer",
                      isSelected
                        ? "bg-[#252525] border-primary text-white ring-1 ring-primary/40 shadow-xs"
                        : "bg-[#1A1A1A] border-[#2A2A2A] text-neutral-400 hover:text-white hover:border-[#383838]"
                    )}
                  >
                    <PlatformIcon
                      platform={acc.platform}
                      className="w-3.5 h-3.5"
                    />
                    <span>{acc.handle}</span>
                    <span className="text-[10px] px-1 py-0.2 rounded bg-[#151515] text-neutral-400">
                      {acc.totalItems ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search & View Mode Toggle */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="relative w-full sm:w-48">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-neutral-500" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search posts & captions..."
                  className="bg-[#1C1C1C] border-[#2C2C2C] pl-8 text-xs text-white h-8 rounded-xl"
                />
              </div>

              <div className="flex items-center p-0.5 rounded-xl bg-[#1C1C1C] border border-[#2C2C2C]">
                <button
                  type="button"
                  onClick={() => setViewMode("kanban")}
                  className={cn(
                    "p-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer",
                    viewMode === "kanban"
                      ? "bg-[#2A2A2A] text-white shadow-xs"
                      : "text-neutral-400 hover:text-white"
                  )}
                  title="Kanban Board View"
                >
                  <Kanban className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={cn(
                    "p-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer",
                    viewMode === "list"
                      ? "bg-[#2A2A2A] text-white shadow-xs"
                      : "text-neutral-400 hover:text-white"
                  )}
                  title="List View"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Body Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar">
          {rawAccounts.length === 0 ? (
            /* Empty State when no accounts */
            <div className="flex flex-col items-center justify-center text-center p-12 max-w-md mx-auto my-12 border border-dashed border-[#2E2E2E] rounded-3xl bg-[#161616] space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                <Share2 className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">
                  Connect Your First Social Channel
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  LifeOS Content OS unifies your X/Twitter, LinkedIn, YouTube, Instagram, and GitHub publishing into a single 4-stage pipeline.
                </p>
              </div>
              <Button
                onClick={() => {
                  setEditingAccount(null);
                  setIsAccountModalOpen(true);
                }}
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs gap-1.5 rounded-xl"
              >
                <Plus className="w-4 h-4" />
                <span>Connect Social Account</span>
              </Button>
            </div>
          ) : viewMode === "kanban" ? (
            /* 4-Column Kanban Board */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 h-full items-start">
              {(["idea", "drafting", "scheduled", "posted"] as ContentStatus[]).map(
                (status) => (
                  <ContentStatusColumn
                    key={status}
                    status={status}
                    items={itemsByStatus[status]}
                    onQuickAdd={handleOpenCreateModal}
                    onEditItem={handleOpenEditModal}
                    onDeleteItem={(item) => handleDeleteContent(item._id)}
                    onStatusChange={handleStatusChange}
                    onQuickSchedule={handleOpenEditModal}
                  />
                )
              )}
            </div>
          ) : (
            /* List / Table View */
            <div className="space-y-3">
              {rawContent.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-[#2A2A2A] rounded-2xl text-neutral-500 text-xs">
                  No content items found matching your filters.
                </div>
              ) : (
                <div className="space-y-2">
                  {rawContent.map((item) => {
                    const statusDetails = STATUS_DETAILS[item.status];
                    const platformKey = item.account?.platform || "twitter";
                    return (
                      <div
                        key={item._id}
                        onClick={() => handleOpenEditModal(item)}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-[#252525] bg-[#181818] hover:bg-[#1E1E1E] hover:border-[#333333] transition-all cursor-pointer group"
                      >
                        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                          <PlatformBadge
                            platform={platformKey}
                            handle={item.account?.handle}
                          />

                          <div className="min-w-0 flex-1">
                            <h4 className="text-xs font-bold text-neutral-100 group-hover:text-white truncate">
                              {item.title}
                            </h4>
                            {item.body && (
                              <p className="text-[11px] text-neutral-400 line-clamp-1 mt-0.5 font-sans">
                                {item.body}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Metadata & Actions */}
                        <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                          {/* Schedule pill */}
                          {item.scheduledAt ? (
                            <div className="flex items-center gap-1 text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                              <Calendar className="w-3 h-3" />
                              <span>
                                {new Date(item.scheduledAt).toLocaleDateString()}
                              </span>
                            </div>
                          ) : (
                            <span className="text-[10px] font-mono text-neutral-500">
                              Unscheduled
                            </span>
                          )}

                          {/* Status Badge */}
                          <span
                            className={cn(
                              "text-[10px] font-mono font-semibold px-2 py-0.5 rounded border",
                              statusDetails.bgColor,
                              statusDetails.textColor,
                              statusDetails.borderColor
                            )}
                          >
                            {statusDetails.label}
                          </span>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteContent(item._id);
                            }}
                            className="p-1 rounded text-neutral-500 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Account Modal */}
      <AccountModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
        onSave={handleSaveAccount}
        initialData={editingAccount}
      />

      {/* Content Modal */}
      <ContentModal
        isOpen={isContentModalOpen}
        onClose={() => setIsContentModalOpen(false)}
        onSave={handleSaveContent}
        onDelete={handleDeleteContent}
        initialData={editingContent}
        accounts={rawAccounts}
        defaultStatus={modalDefaultStatus}
        defaultAccountId={selectedAccountId === "all" ? undefined : selectedAccountId}
      />
    </div>
  );
}
