"use client";

import { useRouter } from "next/navigation";
import { TabList, Tab } from "@astryxdesign/core/TabList";

export interface SettingsTabItem {
  label: string;
  value: string;
}

export function SettingsTabs({
  tabs,
  activeTab,
}: {
  tabs: SettingsTabItem[];
  activeTab: string;
}) {
  const router = useRouter();

  return (
    <TabList
      value={activeTab}
      hasDivider
      edge="outset"
      onChange={(next) => {
        router.push(`/admin/settings?tab=${next}`);
      }}
    >
      {tabs.map((tab) => (
        <Tab key={tab.value} value={tab.value} label={tab.label} />
      ))}
    </TabList>
  );
}
