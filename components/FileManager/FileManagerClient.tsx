"use client";

import React, { useEffect, useMemo, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { Banner } from "@astryxdesign/core/Banner";
import { Divider } from "@astryxdesign/core/Divider";
import { Center } from "@astryxdesign/core/Center";
import { Pagination } from "@astryxdesign/core/Pagination";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";

import { FileGroupItem, FileItem, GroupSelectType } from "./types";
import { GroupSidebar } from "./GroupSidebar";
import { FileToolbar } from "./FileToolbar";
import { FileGridView } from "./FileGridView";
import { FileListView } from "./FileListView";
import { FileReferenceModal } from "./FileReferenceModal";
import { GroupManageModal } from "./GroupManageModal";
import { MoveGroupModal } from "./MoveGroupModal";
import { UploadModal } from "./UploadModal";
import { ImagePreviewModal } from "./ImagePreviewModal";
import { FileEditName } from "../FileEditName";
import { FileReuploadModal } from "../FileReuploadModal";

interface Props {
  files: FileItem[];
  totalItems: number;
  groups: FileGroupItem[];
  totalCount: number;
  ungroupedCount: number;
  unreferencedCount: number | null;
  currentPage: number;
  perPage: number;
  currentSearch: string;
  currentGroupId: GroupSelectType;
  currentSort: string;
  currentType: string;
}

export function FileManagerClient({
  files,
  totalItems,
  groups,
  totalCount,
  ungroupedCount,
  unreferencedCount,
  currentPage,
  perPage,
  currentSearch,
  currentGroupId,
  currentSort,
  currentType,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("dors_file_view_mode");
      if (saved === "grid" || saved === "list") {
        setViewMode(saved);
      }
    } catch {}
  }, []);

  const handleViewModeChange = (mode: "grid" | "list") => {
    setViewMode(mode);
    try {
      localStorage.setItem("dors_file_view_mode", mode);
    } catch {}
  };

  const [search, setSearch] = useState(currentSearch);
  useEffect(() => {
    setSearch(currentSearch);
  }, [currentSearch]);

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  useEffect(() => {
    setSelectedIds([]);
  }, [currentPage, currentGroupId, currentType, currentSearch]);

  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [referenceFile, setReferenceFile] = useState<FileItem | null>(null);
  const [editNameFile, setEditNameFile] = useState<FileItem | null>(null);
  const [reuploadFile, setReuploadFile] = useState<FileItem | null>(null);
  const [moveGroupFiles, setMoveGroupFiles] = useState<number[]>([]);
  const [isMoveModalOpen, setIsMoveModalOpen] = useState(false);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [groupToEdit, setGroupToEdit] = useState<FileGroupItem | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const [asyncUnreferencedCount, setAsyncUnreferencedCount] = useState<
    number | null
  >(unreferencedCount);

  useEffect(() => {
    if (unreferencedCount !== null) {
      setAsyncUnreferencedCount(unreferencedCount);
      return;
    }
    let cancelled = false;
    fetch("/api/files/unreferenced-count")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.unreferencedCount === "number") {
          setAsyncUnreferencedCount(data.unreferencedCount);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [unreferencedCount, totalCount]);

  const imageFilesOnPage = useMemo(
    () => files.filter((f) => f.mimeType.startsWith("image/")),
    [files]
  );

  const moveDefaultGroupId = useMemo(() => {
    if (moveGroupFiles.length === 1) {
      const target = files.find((f) => f.id === moveGroupFiles[0]);
      if (target) return target.groupId ?? null;
    }
    return typeof currentGroupId === "number" ? currentGroupId : null;
  }, [moveGroupFiles, files, currentGroupId]);

  const updateUrl = (updates: Record<string, string | null | undefined>) => {
    const params = new URLSearchParams(
      searchParams ? searchParams.toString() : ""
    );
    Object.entries(updates).forEach(([key, val]) => {
      if (val === null || val === undefined || val === "" || val === "all") {
        params.delete(key);
      } else {
        params.set(key, val);
      }
    });

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== currentSearch) {
        updateUrl({ search: search || null, page: "1" });
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const handleSelectGroup = (groupId: GroupSelectType) => {
    updateUrl({
      group:
        groupId === "all" || groupId === null
          ? null
          : groupId === "ungrouped"
            ? "ungrouped"
            : groupId === "unreferenced"
              ? "unreferenced"
              : String(groupId),
      page: "1",
    });
  };

  const handleTypeFilterChange = (type: string) => {
    updateUrl({
      type: type === "all" ? null : type,
      page: "1",
    });
  };

  const handleSortChange = (sort: string) => {
    updateUrl({
      sort: sort === "createdAt_desc" ? null : sort,
      page: "1",
    });
  };

  const isAllSelected = files.length > 0 && selectedIds.length === files.length;
  const handleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(files.map((f) => f.id));
    }
  };

  const handleToggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBatchMove = () => {
    if (selectedIds.length === 0) return;
    setMoveGroupFiles(selectedIds);
    setIsMoveModalOpen(true);
  };

  const handleSingleMove = (file: FileItem) => {
    setMoveGroupFiles([file.id]);
    setIsMoveModalOpen(true);
  };

  const handleBatchDelete = async () => {
    if (selectedIds.length === 0) return;
    if (
      !window.confirm(
        `确定要永久删除选中的 ${selectedIds.length} 个文件吗？此操作不可逆！`
      )
    ) {
      return;
    }

    try {
      const res = await fetch("/api/files/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete", fileIds: selectedIds }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "批量删除失败");
      }
      toast.success(`成功删除 ${selectedIds.length} 个文件`);
      setSelectedIds([]);
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "删除失败");
    }
  };

  const handleDeleteFile = async (file: FileItem) => {
    if (!window.confirm(`确定要永久删除文件「${file.displayName}」吗？`)) {
      return;
    }

    try {
      const res = await fetch(`/api/files/${file.id}`, { method: "DELETE" });
      if (!res.ok) {
        throw new Error("删除失败");
      }
      toast.success("文件已删除");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "删除失败");
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));

  return (
    <VStack gap={5} width="100%">
      <VStack gap={1} hAlign="start">
        <Heading level={1}>文件管理</Heading>
        <Text type="supporting" color="secondary">
          管理全站图片、音视频与文档资源，支持分组、引用检测、批量移动与删除
        </Text>
      </VStack>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start w-full">
        {/* Group Sidebar */}
        <div className="lg:col-span-3 xl:col-span-2 w-full">
          <Card padding={4}>
            <GroupSidebar
              groups={groups}
              totalCount={totalCount}
              ungroupedCount={ungroupedCount}
              unreferencedCount={asyncUnreferencedCount}
              selectedGroupId={currentGroupId}
              onSelectGroup={handleSelectGroup}
              onOpenCreateGroup={() => {
                setGroupToEdit(null);
                setIsGroupModalOpen(true);
              }}
              onOpenEditGroup={(g) => {
                setGroupToEdit(g);
                setIsGroupModalOpen(true);
              }}
              onRefresh={() => router.refresh()}
            />
          </Card>
        </div>

        {/* Main Workspace */}
        <div className="lg:col-span-9 xl:col-span-10 w-full">
          <Card padding={5}>
            <VStack gap={4} width="100%">
              <FileToolbar
                search={search}
                onSearchChange={setSearch}
                typeFilter={currentType}
                onTypeFilterChange={handleTypeFilterChange}
                sortBy={currentSort}
                onSortChange={handleSortChange}
                viewMode={viewMode}
                onViewModeChange={handleViewModeChange}
                selectedCount={selectedIds.length}
                totalCountOnPage={files.length}
                isAllSelected={isAllSelected}
                onSelectAll={handleSelectAll}
                onClearSelection={() => setSelectedIds([])}
                onBatchMove={handleBatchMove}
                onBatchDelete={handleBatchDelete}
                onOpenUpload={() => setIsUploadModalOpen(true)}
              />

              {currentGroupId === "unreferenced" && (
                <Banner
                  status="warning"
                  title="正在查看未被引用的文件列表"
                  description={`共 ${totalItems} 个文件未在任何文章正文或封面中被引用，可批量移动到归档分组或清理删除。`}
                />
              )}

              <div
                className={`w-full transition-opacity duration-150 ${
                  isPending ? "opacity-60" : "opacity-100"
                }`}
              >
                {viewMode === "grid" ? (
                  <FileGridView
                    files={files}
                    selectedIds={selectedIds}
                    onToggleSelect={handleToggleSelect}
                    onPreviewImage={(file) => setPreviewFile(file)}
                    onOpenReference={(file) => setReferenceFile(file)}
                    onOpenEditName={(file) => setEditNameFile(file)}
                    onOpenReupload={(file) => setReuploadFile(file)}
                    onOpenMoveGroup={handleSingleMove}
                    onDeleteFile={handleDeleteFile}
                  />
                ) : (
                  <FileListView
                    files={files}
                    selectedIds={selectedIds}
                    onToggleSelect={handleToggleSelect}
                    onPreviewImage={(file) => setPreviewFile(file)}
                    onOpenReference={(file) => setReferenceFile(file)}
                    onOpenEditName={(file) => setEditNameFile(file)}
                    onOpenReupload={(file) => setReuploadFile(file)}
                    onOpenMoveGroup={handleSingleMove}
                    onDeleteFile={handleDeleteFile}
                  />
                )}
              </div>

              <Divider />

              <HStack
                justify="between"
                vAlign="center"
                wrap="wrap"
                gap={3}
                width="100%"
              >
                <Text type="supporting" color="secondary" hasTabularNumbers>
                  显示本页 {files.length} 项，共 {totalItems} 项
                </Text>
                <Center axis="horizontal">
                  <Pagination
                    page={currentPage}
                    totalPages={totalPages}
                    totalItems={totalItems}
                    pageSize={perPage}
                    variant="pages"
                    onChange={(page) => updateUrl({ page: String(page) })}
                  />
                </Center>
              </HStack>
            </VStack>
          </Card>
        </div>
      </div>

      {/* Modals */}
      <FileReferenceModal
        file={referenceFile}
        open={Boolean(referenceFile)}
        onClose={() => setReferenceFile(null)}
      />

      <GroupManageModal
        open={isGroupModalOpen}
        onClose={() => {
          setIsGroupModalOpen(false);
          setGroupToEdit(null);
        }}
        groupToEdit={groupToEdit}
        onSuccess={() => router.refresh()}
      />

      <MoveGroupModal
        open={isMoveModalOpen}
        onClose={() => {
          setIsMoveModalOpen(false);
          setMoveGroupFiles([]);
        }}
        fileIds={moveGroupFiles}
        groups={groups}
        currentGroupId={moveDefaultGroupId}
        onSuccess={() => {
          setSelectedIds([]);
          router.refresh();
        }}
      />

      <ImagePreviewModal
        file={previewFile}
        imageFiles={imageFilesOnPage}
        onClose={() => setPreviewFile(null)}
        onSelectFile={(f) => setPreviewFile(f)}
      />

      <UploadModal
        open={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        groups={groups}
        defaultGroupId={
          typeof currentGroupId === "number" ? currentGroupId : null
        }
        onSuccess={() => router.refresh()}
      />

      <Dialog
        isOpen={Boolean(editNameFile)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setEditNameFile(null);
        }}
        purpose="form"
        width={480}
        padding={5}
      >
        <VStack gap={4} width="100%" className="min-h-0 flex-1 overflow-hidden">
          <DialogHeader
            title="修改文件名"
            hasDivider
            onOpenChange={(isOpen) => {
              if (!isOpen) setEditNameFile(null);
            }}
          />
          {editNameFile && (
            <FileEditName
              file={editNameFile}
              onUpdate={() => {
                setEditNameFile(null);
                router.refresh();
              }}
            />
          )}
        </VStack>
      </Dialog>

      {reuploadFile && (
        <FileReuploadModal
          file={reuploadFile}
          open={Boolean(reuploadFile)}
          onClose={() => setReuploadFile(null)}
          onSuccess={() => router.refresh()}
        />
      )}
    </VStack>
  );
}
