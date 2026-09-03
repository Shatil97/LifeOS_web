"use client";

import { useState, useMemo, useCallback } from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import {
  ContentStatus,
  SocialAccountItem,
  ContentItemData,
  ContentStatsData,
} from "@/components/modules/content-components";

export function useContent() {
  const { isAuthenticated } = useConvexAuth();
  const [selectedAccountId, setSelectedAccountId] = useState<
    Id<"socialAccounts"> | "all"
  >("all");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<
    ContentStatus | "all"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [showAccountsPanel, setShowAccountsPanel] = useState(false);

  // Modals state
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<SocialAccountItem | null>(
    null
  );

  const [isContentModalOpen, setIsContentModalOpen] = useState(false);
  const [editingContent, setEditingContent] = useState<ContentItemData | null>(
    null
  );
  const [modalDefaultStatus, setModalDefaultStatus] =
    useState<ContentStatus>("idea");

  // Convex Queries
  const rawAccounts = (useQuery(
    api.content.listSocialAccounts,
    isAuthenticated ? undefined : "skip"
  ) || []) as SocialAccountItem[];

  const rawContent = (useQuery(
    api.content.listContentItems,
    isAuthenticated
      ? {
          accountId: selectedAccountId === "all" ? undefined : selectedAccountId,
          status: selectedStatusFilter === "all" ? undefined : selectedStatusFilter,
          search: searchQuery.trim() || undefined,
        }
      : "skip"
  ) || []) as ContentItemData[];

  const rawStats = (useQuery(
    api.content.getContentStats,
    isAuthenticated ? undefined : "skip"
  ) || {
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

  const handleUpdateStatus = useCallback(
    async (
      contentId: Id<"contentItems">,
      status: ContentStatus,
      scheduledAt?: number
    ) => {
      if (scheduledAt !== undefined) {
        await scheduleContentMutation({
          contentId,
          scheduledAt,
        });
      } else {
        await updateStatusMutation({
          contentId,
          status,
        });
      }
    },
    [scheduleContentMutation, updateStatusMutation]
  );


  return {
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
    accounts: rawAccounts,
    contentItems: rawContent,
    stats: rawStats,
    itemsByStatus,
    handleUpdateStatus,
    createAccount: createAccountMutation,
    updateAccount: updateAccountMutation,
    removeAccount: removeAccountMutation,
    createContent: createContentMutation,
    updateContent: updateContentMutation,
    removeContent: removeContentMutation,
    updateStatus: updateStatusMutation,
    scheduleContent: scheduleContentMutation,
  };
}
