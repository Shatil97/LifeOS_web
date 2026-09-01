"use client";

import React from "react";
import { Sidebar, TopBar } from "@/components/shared/layout";
import {
  ContentStatsHeader,
  SocialAccountCard,
  ContentCard,
  ContentStatusColumn,
  AccountModal,
  ContentModal,
  ContentStatus,
  SocialAccountItem,
  ContentItemData,
} from "@/components/modules/content";
import { useContent } from "@/hooks/useContent";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Share2,
  Plus,
  Search,
  Kanban,
  List,
  Filter,
  Sparkles,
  Settings2,
  Globe,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function ContentDashboardPage() {
  const {
    selectedAccountId,
    setSelectedAccountId,
    selectedStatusFilter,
    setSelectedStatusFilter,
    searchQuery,
    setSearchQuery,
    viewMode,
    setViewMode,
    showAccountsPanel,
    setShowAccountsPanel,
    isAccountModalOpen,
    setIsAccountModalOpen,
    editingAccount,
    setEditingAccount,
    isContentModalOpen,
    setIsContentModalOpen,
    editingContent,
    setEditingContent,
    modalDefaultStatus,
    setModalDefaultStatus,
    accounts,
    contentItems,
    stats,
    itemsByStatus,
    handleUpdateStatus,
    createAccount,
    updateAccount,
    removeAccount,
    createContent,
    updateContent,
    removeContent,
  } = useContent();

  const handleCreateAccountSubmit = async (data: any) => {
    try {
      await createAccount({
        platform: data.platform,
        handle: data.handle,
        purpose: data.purpose,
      });
      setIsAccountModalOpen(false);
    } catch (err) {
      console.error("Failed to create social account:", err);
    }
  };

  const handleUpdateAccountSubmit = async (data: any) => {
    if (!editingAccount) return;
    try {
      await updateAccount({
        accountId: editingAccount._id,
        patch: {
          platform: data.platform,
          handle: data.handle,
          purpose: data.purpose,
        },
      });
      setIsAccountModalOpen(false);
      setEditingAccount(null);
    } catch (err) {
      console.error("Failed to update social account:", err);
    }
  };

  const handleCreateContentSubmit = async (data: any) => {
    try {
      await createContent({
        accountId: data.accountId,
        title: data.title,
        status: data.status,
        scheduledAt: data.scheduledAt,
        body: data.body,
      });
      setIsContentModalOpen(false);
    } catch (err) {
      console.error("Failed to create content item:", err);
    }
  };

  const handleUpdateContentSubmit = async (data: any) => {
    if (!editingContent) return;
    try {
      await updateContent({
        contentId: editingContent._id,
        patch: {
          accountId: data.accountId,
          title: data.title,
          status: data.status,
          scheduledAt: data.scheduledAt,
          body: data.body,
        },
      });
      setIsContentModalOpen(false);
      setEditingContent(null);
    } catch (err) {
      console.error("Failed to update content item:", err);
    }
  };

  const openCreateForStatus = (status: ContentStatus) => {
    setModalDefaultStatus(status);
    setEditingContent(null);
    setIsContentModalOpen(true);
  };

  const statuses: ContentStatus[] = ["idea", "drafting", "scheduled", "posted"];

  return (
    <div className="flex h-screen w-full bg-[#101010] text-foreground overflow-hidden">
      <Sidebar activeRoute="/content" />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-[#101010]">
        <TopBar title="Content Pipeline" />


        <main className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
          <ContentStatsHeader stats={stats} />

          <div className="rounded-2xl border border-[#222222] bg-[#141414] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-primary" />
                <h3 className="text-xs font-bold text-neutral-200 uppercase tracking-wider">
                  Connected Social Profiles ({accounts.length})
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  onClick={() => {
                    setEditingAccount(null);
                    setIsAccountModalOpen(true);
                  }}
                  size="xs"
                  variant="outline"
                  className="gap-1 rounded-lg text-xs bg-[#1A1A1A] border-[#2A2A2A] text-neutral-300 hover:text-white"
                >
                  <Plus className="w-3 h-3" /> Connect Profile
                </Button>
                <button
                  type="button"
                  onClick={() => setShowAccountsPanel(!showAccountsPanel)}
                  className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-[#202020] transition-colors"
                >
                  <Settings2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
              <button
                type="button"
                onClick={() => setSelectedAccountId("all")}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all shrink-0 cursor-pointer",
                  selectedAccountId === "all"
                    ? "bg-primary text-primary-foreground border-primary shadow-xs"
                    : "bg-[#181818] border-[#262626] text-neutral-400 hover:text-neutral-200 hover:border-[#333333]"
                )}
              >
                All Platforms ({stats.totalItems})
              </button>

              {accounts.map((acc) => {
                const isSelected = selectedAccountId === acc._id;
                return (
                  <SocialAccountCard
                    key={acc._id}
                    account={acc}
                    isSelected={isSelected}
                    onSelect={(a) => setSelectedAccountId(isSelected ? "all" : a._id)}
                    onEdit={(a) => {
                      setEditingAccount(a);
                      setIsAccountModalOpen(true);
                    }}
                    onDelete={async (a) => {
                      await removeAccount({ accountId: a._id });
                      if (selectedAccountId === a._id) setSelectedAccountId("all");
                    }}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search content or body..."
                  className="pl-8 h-8 text-xs bg-[#141414] border-[#242424] text-neutral-200 rounded-lg placeholder:text-neutral-500"
                />
              </div>

              <div className="flex items-center p-0.5 rounded-lg bg-[#141414] border border-[#242424]">
                <button
                  type="button"
                  onClick={() => setViewMode("kanban")}
                  className={cn(
                    "p-1.5 rounded-md transition-colors cursor-pointer",
                    viewMode === "kanban"
                      ? "bg-[#252525] text-white"
                      : "text-neutral-400 hover:text-neutral-200"
                  )}
                  title="Kanban View"
                >
                  <Kanban className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={cn(
                    "p-1.5 rounded-md transition-colors cursor-pointer",
                    viewMode === "list"
                      ? "bg-[#252525] text-white"
                      : "text-neutral-400 hover:text-neutral-200"
                  )}
                  title="List View"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <Button
              onClick={() => openCreateForStatus("idea")}
              size="sm"
              className="gap-1.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-xs h-8 px-3 shadow-md shadow-primary/20 shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Post</span>
            </Button>
          </div>

          {viewMode === "kanban" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start min-h-[500px]">
              {statuses.map((status) => (
                <ContentStatusColumn
                  key={status}
                  status={status}
                  items={itemsByStatus[status] || []}
                  onQuickAdd={openCreateForStatus}
                  onEditItem={(item: any) => {
                    setEditingContent(item);
                    setIsContentModalOpen(true);
                  }}
                  onDeleteItem={async (item: any) => {
                    await removeContent({ contentId: item._id });
                  }}
                  onStatusChange={(item: any, newStatus: any) => handleUpdateStatus(item._id, newStatus)}
                />
              ))}

            </div>
          ) : (
            <div className="rounded-2xl border border-[#242424] bg-[#141414] divide-y divide-[#202020] overflow-hidden">
              {contentItems.length === 0 ? (
                <div className="p-12 text-center text-neutral-500 text-xs">
                  No content items match your current filters.
                </div>
              ) : (
                contentItems.map((item) => (
                  <div
                    key={item._id}
                    onClick={() => {
                      setEditingContent(item);
                      setIsContentModalOpen(true);
                    }}
                    className="p-4 hover:bg-[#181818] transition-colors cursor-pointer flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="space-y-1 min-w-0">
                        <h4 className="text-sm font-bold text-neutral-100 truncate">
                          {item.title}
                        </h4>
                        {item.body && (
                          <p className="text-xs text-neutral-400 line-clamp-1">
                            {item.body}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {item.scheduledAt && (
                        <span className="text-xs font-mono text-neutral-400">
                          {new Date(item.scheduledAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      )}
                      <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-[#202020] text-neutral-300 border border-[#303030]">
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </main>

        <AccountModal
          isOpen={isAccountModalOpen}
          initialData={editingAccount}
          onClose={() => {
            setIsAccountModalOpen(false);
            setEditingAccount(null);
          }}
          onSave={editingAccount ? handleUpdateAccountSubmit : handleCreateAccountSubmit}
        />

        <ContentModal
          isOpen={isContentModalOpen}
          initialData={editingContent}
          accounts={accounts}
          defaultStatus={modalDefaultStatus}
          onClose={() => {
            setIsContentModalOpen(false);
            setEditingContent(null);
          }}
          onSave={editingContent ? handleUpdateContentSubmit : handleCreateContentSubmit}
        />
      </div>
    </div>
  );
}
