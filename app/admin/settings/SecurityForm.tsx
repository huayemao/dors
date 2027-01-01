"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import { ShieldCheck } from "lucide-react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";

export function SecurityForm({
  initialUsername,
}: {
  initialUsername: string;
}) {
  const [username, setUsername] = useState(initialUsername);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword) {
      toast.error("请输入当前密码");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("新密码长度不能少于 8 位");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("两次输入的新密码不一致");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newUsername: username.trim(),
          newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || "修改密码失败");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("账号与密码已更新，其他设备的旧会话已自动失效");
    } catch {
      toast.error("网络请求失败，请重试");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <VStack gap={4} width="100%">
        <Text type="supporting" color="secondary">
          密码采用 scrypt 内存硬化加盐哈希存储。修改密码后，当前浏览器将自动续期新会话，其他设备上的旧登录态将立即失效。
        </Text>

        <Divider />

        <TextInput
          label="登录账号"
          placeholder="例如：admin"
          value={username}
          onChange={(val) => setUsername(val)}
          width="100%"
        />

        <TextInput
          type="password"
          label="当前密码"
          placeholder="输入当前正在使用的密码"
          value={currentPassword}
          onChange={(val) => setCurrentPassword(val)}
          width="100%"
        />

        <TextInput
          type="password"
          label="新密码（至少 8 位）"
          placeholder="输入新密码"
          value={newPassword}
          onChange={(val) => setNewPassword(val)}
          width="100%"
        />

        <TextInput
          type="password"
          label="确认新密码"
          placeholder="再次输入新密码"
          value={confirmPassword}
          onChange={(val) => setConfirmPassword(val)}
          width="100%"
        />

        <HStack justify="end" width="100%" className="pt-1">
          <Button
            type="submit"
            variant="primary"
            label={saving ? "保存中…" : "更新密码"}
            icon={<ShieldCheck className="size-4" />}
            isLoading={saving}
            isDisabled={saving}
          />
        </HStack>
      </VStack>
    </form>
  );
}
