"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Lock } from "lucide-react";
import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Switch } from "@astryxdesign/core/Switch";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { DorsBrandMark } from "@/components/Nav/Logo";

export function LoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password) {
      setError("请输入管理员账号与密码");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
          remember,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data?.error || "账号或密码错误");
        setLoading(false);
        return;
      }

      router.replace(nextPath);
      router.refresh();
    } catch {
      setError("网络请求失败，请稍后重试");
      setLoading(false);
    }
  };

  return (
    <Card padding={6} width="100%" maxWidth={420} className="shadow-sm">
      <form onSubmit={handleSubmit} className="w-full">
        <VStack gap={5} width="100%">
          <VStack gap={2} hAlign="center" width="100%">
            <DorsBrandMark size={40} />
            <Heading level={1} type="display-3" justify="center">
              管理员登录
            </Heading>
            <Text type="supporting" color="secondary" justify="center">
              登录后可访问管理后台、私密笔记与前台快捷编辑
            </Text>
          </VStack>

          <Divider />

          <VStack gap={4} width="100%">
            <TextInput
              label="账号"
              placeholder="输入管理员账号"
              hasAutoFocus
              value={username}
              onChange={(val) => setUsername(val)}
              width="100%"
            />

            <TextInput
              type="password"
              label="密码"
              placeholder="输入登录密码"
              value={password}
              onChange={(val) => setPassword(val)}
              width="100%"
              status={error ? { type: "error", message: error } : undefined}
              statusVariant="detached"
            />

            <HStack justify="between" vAlign="center" width="100%">
              <Switch
                size="sm"
                label="保持登录状态（30 天）"
                value={remember}
                onChange={(checked) => setRemember(checked)}
              />
              <Lock className="size-3.5 text-[var(--color-text-secondary)]" />
            </HStack>
          </VStack>

          <Button
            type="submit"
            variant="primary"
            size="md"
            width="100%"
            label={loading ? "验证登录中…" : "登录"}
            icon={<KeyRound className="size-4" />}
            isLoading={loading}
            isDisabled={loading}
          />
        </VStack>
      </form>
    </Card>
  );
}
