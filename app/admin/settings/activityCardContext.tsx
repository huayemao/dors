import { createEntityContext } from "@/lib/client/createEntity/createEntityContext";
import type {
  EvergreenBlockType,
  EvergreenColSpan,
  EvergreenLinkItem,
  EvergreenOverlayStyle,
  EvergreenRowSpan,
  EvergreenTone,
} from "@/lib/isomorphic/evergreen";

export interface ActivityCardEntity {
  id: string | number;
  postId: number;
  title: string;
  description: string;
  actionName: string;
  imgUrl: string;
  info?: string;
  href: string;
  postIds?: number[];
  displayMode?: "carousel" | "list";
  blockType?: EvergreenBlockType;
  colSpan?: EvergreenColSpan;
  rowSpan?: EvergreenRowSpan;
  eyebrow?: string;
  tone?: EvergreenTone;
  overlayStyle?: EvergreenOverlayStyle;
  align?: "left" | "center";
  imagePosition?: "left" | "right";
  showThumbnails?: boolean;
  autoPlay?: boolean;
  metricValue?: string;
  metricLabel?: string;
  links?: EvergreenLinkItem[];
}

export const DEFAULT_ACTIVITY_CARD = {
  id: "",
  postId: 0,
  title: "",
  description: "",
  actionName: "开始探索",
  imgUrl: "",
  info: "",
  href: "",
  blockType: "hero-image",
  colSpan: 6,
  rowSpan: 2,
  tone: "default",
  overlayStyle: "dark",
  links: [],
} as ActivityCardEntity;

export const DEFAULT_ACTIVITY_CARD_COLLECTION = {
  id: Date.now(),
  name: "ActivityCard 配置",
  online: false,
};

export const {
  EntityContext,
  EntityDispatchContext,
  EntityContextProvider,
  useEntity,
  useEntityDispatch,
} = createEntityContext<
  ActivityCardEntity,
  typeof DEFAULT_ACTIVITY_CARD_COLLECTION
>({
  defaultEntity: DEFAULT_ACTIVITY_CARD,
  defaultCollection: DEFAULT_ACTIVITY_CARD_COLLECTION,
  key: "activityCards",
  inMemory: true,
});
