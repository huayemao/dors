"use client";

import { useState, useTransition } from "react";
import toast from "react-hot-toast";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Section } from "@astryxdesign/core/Section";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Icon } from "@astryxdesign/core/Icon";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Eye,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import {
  FooterConfig,
  DEFAULT_FOOTER_CONFIG,
  parseFooterConfig,
} from "@/lib/isomorphic/footer";
import { SITE_META } from "@/constants";
import { DorsBrandMark } from "@/components/Nav/Logo";

interface FooterFormProps {
  settings: {
    key: string;
    value: any;
  }[];
}

export function FooterForm({ settings }: FooterFormProps) {
  const initialValue = (() => {
    const raw = settings.find((e) => e.key === "footer_config")?.value;
    return parseFooterConfig(raw);
  })();

  const [config, setConfig] = useState<FooterConfig>(initialValue);
  const [isPending, startTransition] = useTransition();
  const [showPreview, setShowPreview] = useState(true);

  const handleBrandDescChange = (val: string) => {
    setConfig((prev) => ({ ...prev, brandDescription: val }));
  };

  const handleAddColumn = () => {
    const newColId = "col_" + Date.now();
    setConfig((prev) => ({
      ...prev,
      columns: [
        ...prev.columns,
        {
          id: newColId,
          title: "新分组",
          links: [{ id: "link_" + Date.now(), title: "示例链接", href: "/" }],
        },
      ],
    }));
  };

  const handleDeleteColumn = (colIndex: number) => {
    if (config.columns.length <= 1) {
      toast.error("至少保留一个分组列");
      return;
    }
    setConfig((prev) => ({
      ...prev,
      columns: prev.columns.filter((_, idx) => idx !== colIndex),
    }));
  };

  const handleMoveColumn = (colIndex: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? colIndex - 1 : colIndex + 1;
    if (targetIndex < 0 || targetIndex >= config.columns.length) return;

    const newCols = [...config.columns];
    const [moved] = newCols.splice(colIndex, 1);
    newCols.splice(targetIndex, 0, moved);
    setConfig((prev) => ({ ...prev, columns: newCols }));
  };

  const handleColumnTitleChange = (colIndex: number, title: string) => {
    setConfig((prev) => {
      const newCols = [...prev.columns];
      newCols[colIndex] = { ...newCols[colIndex], title };
      return { ...prev, columns: newCols };
    });
  };

  const handleAddLink = (colIndex: number) => {
    const newLinkId = "link_" + Date.now();
    setConfig((prev) => {
      const newCols = [...prev.columns];
      const col = newCols[colIndex];
      newCols[colIndex] = {
        ...col,
        links: [...col.links, { id: newLinkId, title: "", href: "" }],
      };
      return { ...prev, columns: newCols };
    });
  };

  const handleDeleteLink = (colIndex: number, linkIndex: number) => {
    setConfig((prev) => {
      const newCols = [...prev.columns];
      const col = newCols[colIndex];
      newCols[colIndex] = {
        ...col,
        links: col.links.filter((_, idx) => idx !== linkIndex),
      };
      return { ...prev, columns: newCols };
    });
  };

  const handleMoveLink = (
    colIndex: number,
    linkIndex: number,
    direction: "up" | "down"
  ) => {
    const targetIndex = direction === "up" ? linkIndex - 1 : linkIndex + 1;
    const col = config.columns[colIndex];
    if (targetIndex < 0 || targetIndex >= col.links.length) return;

    setConfig((prev) => {
      const newCols = [...prev.columns];
      const targetCol = { ...newCols[colIndex] };
      const newLinks = [...targetCol.links];
      const [moved] = newLinks.splice(linkIndex, 1);
      newLinks.splice(targetIndex, 0, moved);
      targetCol.links = newLinks;
      newCols[colIndex] = targetCol;
      return { ...prev, columns: newCols };
    });
  };

  const handleLinkChange = (
    colIndex: number,
    linkIndex: number,
    field: "title" | "href",
    val: string
  ) => {
    setConfig((prev) => {
      const newCols = [...prev.columns];
      const targetCol = { ...newCols[colIndex] };
      const newLinks = [...targetCol.links];
      newLinks[linkIndex] = { ...newLinks[linkIndex], [field]: val };
      targetCol.links = newLinks;
      newCols[colIndex] = targetCol;
      return { ...prev, columns: newCols };
    });
  };

  const handleResetToDefault = () => {
    if (confirm("确定要将页脚重置为初始默认条目吗？")) {
      setConfig(DEFAULT_FOOTER_CONFIG);
      toast.success("已重置为默认条目，点击「保存配置」以提交生效");
    }
  };

  const handleSave = () => {
    startTransition(async () => {
      try {
        const response = await fetch("/api/settings", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            key: "footer_config",
            value: config,
          }),
        });

        if (response.ok) {
          toast.success("页脚配置保存成功！");
        } else {
          toast.error("保存失败，请稍后重试");
        }
      } catch (e) {
        console.error("保存页脚出错:", e);
        toast.error("网络请求错误，保存失败");
      }
    });
  };

  return (
    <VStack gap={6} width="100%">
      {/* Toolbar */}
      <HStack justify="between" vAlign="center" wrap="wrap" gap={3}>
        <VStack gap={0.5} hAlign="start">
          <Heading level={3}>页脚条目管理</Heading>
          <Text type="supporting" color="secondary" hasTabularNumbers>
            共 {config.columns.length} 个分组列
          </Text>
        </VStack>

        <HStack gap={2} wrap="wrap">
          <Button
            label={showPreview ? "隐藏预览" : "展开预览"}
            variant="ghost"
            size="sm"
            icon={<Icon icon={Eye} size="sm" />}
            onClick={() => setShowPreview((v) => !v)}
          />
          <Button
            label="恢复默认"
            variant="secondary"
            size="sm"
            icon={<Icon icon={RotateCcw} size="sm" />}
            onClick={handleResetToDefault}
          />
          <Button
            label={isPending ? "保存中..." : "保存配置"}
            variant="primary"
            size="sm"
            isLoading={isPending}
            icon={<Icon icon={Save} size="sm" />}
            onClick={handleSave}
          />
        </HStack>
      </HStack>

      <Divider />

      {/* Brand description */}
      <TextArea
        label="品牌简介描述"
        description="展示在页脚站点图标与标题下方的简介文字"
        placeholder="输入页脚简介描述..."
        rows={2}
        width="100%"
        value={config.brandDescription || ""}
        onChange={handleBrandDescChange}
      />

      <Divider />

      {/* Columns editor */}
      <VStack gap={4} width="100%">
        <HStack justify="between" vAlign="center" wrap="wrap" gap={3}>
          <Heading level={3}>分组列表</Heading>
          <Button
            label="添加分组列"
            variant="secondary"
            size="sm"
            icon={<Icon icon={Plus} size="sm" />}
            onClick={handleAddColumn}
          />
        </HStack>

        <Grid
          columns={{ minWidth: 300, max: 3, repeat: "fill" }}
          gap={4}
          align="stretch"
        >
          {config.columns.map((col, colIdx) => (
            <Card key={col.id || colIdx} padding={4} variant="muted">
              <VStack gap={4} height="100%" justify="between">
                <VStack gap={3} width="100%">
                  <HStack justify="between" vAlign="end" gap={2}>
                    <TextInput
                      label={`分组 #${colIdx + 1}`}
                      placeholder="分组标题"
                      size="sm"
                      width="100%"
                      value={col.title}
                      onChange={(val) => handleColumnTitleChange(colIdx, val)}
                    />
                    <HStack gap={1} vAlign="center">
                      <IconButton
                        label="前移分组"
                        tooltip="前移分组"
                        variant="ghost"
                        size="sm"
                        isDisabled={colIdx === 0}
                        icon={<Icon icon={ArrowUp} size="sm" />}
                        onClick={() => handleMoveColumn(colIdx, "up")}
                      />
                      <IconButton
                        label="后移分组"
                        tooltip="后移分组"
                        variant="ghost"
                        size="sm"
                        isDisabled={colIdx === config.columns.length - 1}
                        icon={<Icon icon={ArrowDown} size="sm" />}
                        onClick={() => handleMoveColumn(colIdx, "down")}
                      />
                      <IconButton
                        label="删除分组"
                        tooltip="删除分组"
                        variant="ghost"
                        size="sm"
                        icon={<Icon icon={Trash2} size="sm" color="error" />}
                        onClick={() => handleDeleteColumn(colIdx)}
                      />
                    </HStack>
                  </HStack>

                  <Divider />

                  {col.links.length === 0 ? (
                    <EmptyState
                      isCompact
                      title="暂无链接"
                      description="点击下方按钮添加链接条目"
                    />
                  ) : (
                    <VStack gap={3} width="100%">
                      {col.links.map((link, linkIdx) => (
                        <Card key={link.id || linkIdx} padding={3}>
                          <VStack gap={2} width="100%">
                            <HStack justify="between" vAlign="center">
                              <Text
                                type="supporting"
                                color="secondary"
                                hasTabularNumbers
                              >
                                链接 #{linkIdx + 1}
                              </Text>
                              <HStack gap={1} vAlign="center">
                                {link.href && (
                                  <IconButton
                                    label="新窗口打开测试"
                                    tooltip="新窗口打开测试"
                                    variant="ghost"
                                    size="sm"
                                    href={link.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    icon={<Icon icon={ExternalLink} size="xsm" />}
                                  />
                                )}
                                <IconButton
                                  label="上移链接"
                                  variant="ghost"
                                  size="sm"
                                  isDisabled={linkIdx === 0}
                                  icon={<Icon icon={ArrowUp} size="xsm" />}
                                  onClick={() =>
                                    handleMoveLink(colIdx, linkIdx, "up")
                                  }
                                />
                                <IconButton
                                  label="下移链接"
                                  variant="ghost"
                                  size="sm"
                                  isDisabled={linkIdx === col.links.length - 1}
                                  icon={<Icon icon={ArrowDown} size="xsm" />}
                                  onClick={() =>
                                    handleMoveLink(colIdx, linkIdx, "down")
                                  }
                                />
                                <IconButton
                                  label="删除链接"
                                  variant="ghost"
                                  size="sm"
                                  icon={
                                    <Icon
                                      icon={Trash2}
                                      size="xsm"
                                      color="error"
                                    />
                                  }
                                  onClick={() =>
                                    handleDeleteLink(colIdx, linkIdx)
                                  }
                                />
                              </HStack>
                            </HStack>

                            <TextInput
                              label="显示标题"
                              isLabelHidden
                              size="sm"
                              width="100%"
                              placeholder="显示标题（如：小记）"
                              value={link.title}
                              onChange={(val) =>
                                handleLinkChange(colIdx, linkIdx, "title", val)
                              }
                            />

                            <TextInput
                              label="链接地址"
                              isLabelHidden
                              size="sm"
                              width="100%"
                              placeholder="链接地址（如：/notes）"
                              value={link.href}
                              onChange={(val) =>
                                handleLinkChange(colIdx, linkIdx, "href", val)
                              }
                            />
                          </VStack>
                        </Card>
                      ))}
                    </VStack>
                  )}
                </VStack>

                <Button
                  label="添加链接"
                  variant="ghost"
                  size="sm"
                  width="100%"
                  icon={<Icon icon={Plus} size="sm" />}
                  onClick={() => handleAddLink(colIdx)}
                />
              </VStack>
            </Card>
          ))}
        </Grid>
      </VStack>

      {/* Live Preview matching the Astryx Footer */}
      {showPreview && (
        <VStack gap={3} width="100%">
          <Heading level={3}>效果预览</Heading>
          <Card padding={0}>
            <Section variant="transparent" paddingBlock={6} paddingInline={6}>
              <VStack gap={6} width="100%">
                <Grid
                  columns={{ minWidth: 180, max: 4, repeat: "fill" }}
                  gap={6}
                >
                  <VStack gap={2} hAlign="start">
                    <HStack gap={2} vAlign="center">
                      <DorsBrandMark size={28} />
                      <Heading level={4}>{SITE_META.name}</Heading>
                    </HStack>
                    <Text type="supporting" color="secondary" as="p">
                      {config.brandDescription || SITE_META.introduction}
                    </Text>
                  </VStack>

                  {config.columns.map((col, idx) => (
                    <VStack key={col.id || idx} gap={2} hAlign="start">
                      <Text type="label" weight="semibold">
                        {col.title || "未命名分组"}
                      </Text>
                      <VStack gap={1.5} hAlign="start">
                        {col.links?.map((link, lIdx) => (
                          <Link
                            key={link.id || lIdx}
                            href={link.href || "#"}
                            color="secondary"
                            type="supporting"
                          >
                            {link.title || "未命名链接"}
                          </Link>
                        ))}
                      </VStack>
                    </VStack>
                  ))}
                </Grid>

                <Divider />

                <HStack justify="between" vAlign="center" wrap="wrap" gap={2}>
                  <Text type="supporting" color="secondary">
                    © 2022 - present {SITE_META.author.name}. All Rights
                    Reserved.
                    {SITE_META.ICP ? ` · ${SITE_META.ICP}` : ""}
                  </Text>
                  <Text type="supporting" color="secondary">
                    由 {SITE_META.author.name} 悉心耕耘
                  </Text>
                </HStack>
              </VStack>
            </Section>
          </Card>
        </VStack>
      )}

      <Divider />

      <HStack justify="end">
        <Button
          label={isPending ? "保存中..." : "保存配置"}
          variant="primary"
          isLoading={isPending}
          icon={<Icon icon={Save} size="sm" />}
          onClick={handleSave}
        />
      </HStack>
    </VStack>
  );
}
