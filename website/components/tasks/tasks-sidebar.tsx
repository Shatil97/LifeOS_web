"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import {
  CalendarDays,
  Calendar,
  Clock,
  AlertCircle,
  Inbox,
  Folder,
  Plus,
  ChevronDown,
  ChevronRight,
  Tag as TagIcon,
  Trash2,
  Edit2,
  FolderPlus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { CreateListModal } from "./create-list-modal";
import { CreateFolderModal } from "./create-folder-modal";

export type SmartFilterType =
  | "today"
  | "tomorrow"
  | "next7days"
  | "overdue"
  | "inbox"
  | "all";

interface TasksSidebarProps {
  activeSmartFilter: SmartFilterType;
  onSelectSmartFilter: (filter: SmartFilterType) => void;
  activeListId?: Id<"lists">;
  onSelectList: (listId?: Id<"lists">) => void;
  activeTagId?: Id<"tags">;
  onSelectTag: (tagId?: Id<"tags">) => void;
}

export function TasksSidebar({
  activeSmartFilter,
  onSelectSmartFilter,
  activeListId,
  onSelectList,
  activeTagId,
  onSelectTag,
}: TasksSidebarProps) {
  const [isListModalOpen, setIsListModalOpen] = useState(false);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [folderTargetForList, setFolderTargetForList] = useState<
    Id<"folders"> | undefined
  >();
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({});

  const counts = useQuery(api.tasks.getSmartCounts);
  const folders = useQuery(api.folders.listFolders) || [];
  const lists = useQuery(api.lists.listLists) || [];
  const tags = useQuery(api.tags.list) || [];

  const removeList = useMutation(api.lists.removeList);
  const removeFolder = useMutation(api.folders.removeFolder);
  const removeTag = useMutation(api.tags.remove);

  const toggleFolder = (folderId: string) => {
    setOpenFolders((prev) => ({
      ...prev,
      [folderId]: prev[folderId] === undefined ? false : !prev[folderId],
    }));
  };

  const smartLists: {
    id: SmartFilterType;
    label: string;
    count?: number;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
  }[] = [
    {
      id: "today",
      label: "Today",
      count: counts?.today,
      icon: CalendarDays,
      color: "text-amber-400",
    },
    {
      id: "tomorrow",
      label: "Tomorrow",
      count: counts?.tomorrow,
      icon: Calendar,
      color: "text-sky-400",
    },
    {
      id: "next7days",
      label: "Next 7 Days",
      count: counts?.next7Days,
      icon: Clock,
      color: "text-indigo-400",
    },
    {
      id: "overdue",
      label: "Overdue",
      count: counts?.overdue,
      icon: AlertCircle,
      color: "text-rose-400",
    },
    {
      id: "inbox",
      label: "Inbox",
      count: counts?.inbox,
      icon: Inbox,
      color: "text-primary",
    },
  ];

  // Group lists by folder
  const unassignedLists = lists.filter((l) => !l.folderId);
  const listsByFolder: Record<string, typeof lists> = {};
  for (const f of folders) {
    listsByFolder[f._id] = lists.filter((l) => l.folderId === f._id);
  }

  return (
    <aside className="w-60 border-r border-border/80 bg-card/30 p-3 space-y-4 h-full overflow-y-auto custom-scrollbar flex flex-col shrink-0 select-none">
      {/* Smart Lists */}
      <div className="space-y-1">
        <span className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          Smart Filters
        </span>
        <div className="space-y-0.5 pt-1">
          {smartLists.map((item) => {
            const isActive =
              !activeListId && !activeTagId && activeSmartFilter === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectList(undefined);
                  onSelectTag(undefined);
                  onSelectSmartFilter(item.id);
                }}
                className={cn(
                  "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                )}
              >
                <div className="flex items-center gap-2.5">
                  <item.icon
                    className={cn(
                      "w-4 h-4",
                      isActive ? "text-primary-foreground" : item.color
                    )}
                  />
                  <span>{item.label}</span>
                </div>
                {item.count !== undefined && item.count > 0 && (
                  <Badge
                    variant={isActive ? "outline" : "secondary"}
                    className={cn(
                      "px-1.5 py-0 text-[10px] font-mono rounded-md",
                      isActive
                        ? "border-primary-foreground text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {item.count}
                  </Badge>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lists & Folders */}
      <div className="space-y-1.5 pt-2 border-t border-border/40">
        <div className="flex items-center justify-between px-2.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Lists & Folders
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsFolderModalOpen(true)}
              className="text-muted-foreground hover:text-foreground p-1 rounded-md hover:bg-muted cursor-pointer"
              title="New Folder"
            >
              <FolderPlus className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                setFolderTargetForList(undefined);
                setIsListModalOpen(true);
              }}
              className="text-muted-foreground hover:text-foreground p-1 rounded-md hover:bg-muted cursor-pointer"
              title="New List"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Folders List */}
        <div className="space-y-1 pt-1">
          {folders.map((folder) => {
            const isOpen = openFolders[folder._id] !== false; // default open
            const folderLists = listsByFolder[folder._id] || [];

            return (
              <div key={folder._id} className="space-y-0.5">
                <div className="group flex items-center justify-between px-2 py-1 rounded-md hover:bg-muted/40 text-xs font-semibold text-muted-foreground">
                  <button
                    onClick={() => toggleFolder(folder._id)}
                    className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer text-left"
                  >
                    {isOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <Folder className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span className="truncate">{folder.name}</span>
                  </button>

                  <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1">
                    <button
                      onClick={() => {
                        setFolderTargetForList(folder._id);
                        setIsListModalOpen(true);
                      }}
                      className="p-0.5 hover:text-foreground cursor-pointer"
                      title="Add List to Folder"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => removeFolder({ folderId: folder._id })}
                      className="p-0.5 hover:text-rose-400 cursor-pointer"
                      title="Delete Folder"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="pl-4 space-y-0.5 border-l border-border/50 ml-3">
                    {folderLists.map((list) => {
                      const isActive = activeListId === list._id;
                      return (
                        <div
                          key={list._id}
                          className={cn(
                            "group flex items-center justify-between px-2 py-1 rounded-md text-xs font-medium transition-all cursor-pointer",
                            isActive
                              ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                          )}
                          onClick={() => {
                            onSelectTag(undefined);
                            onSelectList(list._id);
                          }}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: list.color ?? "#FF9E43" }}
                            />
                            <span className="truncate">{list.name}</span>
                          </div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeList({ listId: list._id });
                            }}
                            className="opacity-0 group-hover:opacity-100 hover:text-rose-400 p-0.5 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {/* Unassigned lists */}
          {unassignedLists.map((list) => {
            const isActive = activeListId === list._id;
            return (
              <div
                key={list._id}
                className={cn(
                  "group flex items-center justify-between px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                )}
                onClick={() => {
                  onSelectTag(undefined);
                  onSelectList(list._id);
                }}
              >
                <div className="flex items-center gap-2 truncate">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: list.color ?? "#FF9E43" }}
                  />
                  <span className="truncate">{list.name}</span>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeList({ listId: list._id });
                  }}
                  className="opacity-0 group-hover:opacity-100 hover:text-rose-400 p-0.5 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tags section */}
      {tags.length > 0 && (
        <div className="space-y-1.5 pt-2 border-t border-border/40">
          <span className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Tags
          </span>
          <div className="space-y-0.5 pt-1">
            {tags.map((tag) => {
              const isActive = activeTagId === tag._id;
              return (
                <div
                  key={tag._id}
                  onClick={() => {
                    onSelectList(undefined);
                    onSelectTag(isActive ? undefined : tag._id);
                  }}
                  className={cn(
                    "group flex items-center justify-between px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer",
                    isActive
                      ? "bg-blue-500/20 text-blue-300 border border-blue-500/40"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  <div className="flex items-center gap-2 truncate">
                    <TagIcon className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span className="truncate">#{tag.name}</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeTag({ tagId: tag._id });
                    }}
                    className="opacity-0 group-hover:opacity-100 hover:text-rose-400 p-0.5 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modals */}
      <CreateListModal
        isOpen={isListModalOpen}
        onClose={() => setIsListModalOpen(false)}
        initialFolderId={folderTargetForList}
      />
      <CreateFolderModal
        isOpen={isFolderModalOpen}
        onClose={() => setIsFolderModalOpen(false)}
      />
    </aside>
  );
}
