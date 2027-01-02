import { defineTheme } from "@astryxdesign/core/theme";
import { stoneTheme } from "@astryxdesign/theme-stone";

const DIALOG_EXIT_TRANSITION = [
  "opacity var(--duration-fast-max, 200ms) var(--ease-standard, ease)",
  "transform var(--duration-fast-max, 200ms) var(--ease-standard, ease)",
  "overlay var(--duration-fast-max, 200ms) var(--ease-standard, ease) allow-discrete",
  "display var(--duration-fast-max, 200ms) var(--ease-standard, ease) allow-discrete",
].join(", ");

const DIALOG_BACKDROP_EXIT_TRANSITION = [
  "opacity var(--duration-fast-max, 200ms) var(--ease-standard, ease)",
  "overlay var(--duration-fast-max, 200ms) var(--ease-standard, ease) allow-discrete",
  "display var(--duration-fast-max, 200ms) var(--ease-standard, ease) allow-discrete",
].join(", ");

const DIALOG_REDUCED_MOTION_EXIT_TRANSITION = [
  "opacity 200ms cubic-bezier(0.42, 0, 0.58, 1)",
  "overlay 200ms cubic-bezier(0.42, 0, 0.58, 1) allow-discrete",
  "display 200ms cubic-bezier(0.42, 0, 0.58, 1) allow-discrete",
].join(", ");

export const dorsTheme = defineTheme({
  name: "dors",
  extends: stoneTheme,
  components: {
    dialog: {
      base: {
        opacity: "0",
        transform:
          "translate(var(--dialog-dir-x, 0px), var(--dialog-dir-y, 16px)) scale(0.95)",
        transition: DIALOG_EXIT_TRANSITION,
        ":is([open])": {
          opacity: "1",
          transform: "translate(0, 0) scale(1)",
        },
        "::backdrop": {
          opacity: "0",
          transition: DIALOG_BACKDROP_EXIT_TRANSITION,
        },
        ":is([open])::backdrop": {
          opacity: "1",
        },
      },
      "variant:fullscreen": {
        transform: "none",
        ":is([open])": {
          transform: "none",
        },
      },
    },
  },
  adaptations: {
    rules: [
      {
        when: { motion: "reduce" },
        value: {
          components: {
            dialog: {
              base: {
                transform: "none",
                transition: DIALOG_REDUCED_MOTION_EXIT_TRANSITION,
                ":is([open])": {
                  transform: "none",
                },
                "::backdrop": {
                  transition: DIALOG_REDUCED_MOTION_EXIT_TRANSITION,
                },
              },
            },
          },
        },
      },
    ],
  },
});
