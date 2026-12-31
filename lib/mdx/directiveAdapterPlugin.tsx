import { h } from "hastscript";
import { visit } from "unist-util-visit";

const CARD_DIRECTIVES = new Set(["attachment", "video", "social"]);

function extractPlainText(node: any): string {
  if (!node) return "";
  if (typeof node.value === "string") return node.value;
  if (Array.isArray(node.children)) {
    return node.children.map(extractPlainText).join("");
  }
  return "";
}

export function directiveAdapterPlugin() {
  return (tree: any) => {
    visit(tree, (node: any) => {
      if (
        node.type === "containerDirective" ||
        node.type === "leafDirective" ||
        node.type === "textDirective"
      ) {
        const data = node.data || (node.data = {});
        const tagName = node.type === "textDirective" ? "span" : "div";
        const directiveName = String(node.name || "").toLowerCase();
        const rawAttrs: Record<string, any> = { ...(node.attributes || {}) };

        if (CARD_DIRECTIVES.has(directiveName)) {
          let labelText = "";

          if (node.type === "leafDirective") {
            labelText = extractPlainText(node).trim();
            node.children = [];
          } else if (
            node.type === "containerDirective" &&
            Array.isArray(node.children) &&
            node.children[0]?.data?.directiveLabel
          ) {
            labelText = extractPlainText(node.children[0]).trim();
            node.children = node.children.slice(1);
          }

          const htmlProps: Record<string, string> = {
            "data-remark-directive": directiveName,
          };

          if (labelText) {
            htmlProps["data-label"] = labelText;
          }

          for (const [key, val] of Object.entries(rawAttrs)) {
            if (val !== undefined && val !== null && String(val).length > 0) {
              htmlProps[`data-${key.toLowerCase()}`] = String(val);
            }
          }

          data.hName = tagName;
          data.hProperties = h(tagName, htmlProps).properties;
          return;
        }

        data.hName = tagName;
        rawAttrs["data-remark-directive"] = node.name;
        data.hProperties = h(tagName, rawAttrs).properties;
      }
    });
  };
}
