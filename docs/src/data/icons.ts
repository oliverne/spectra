export interface IconEntry {
  name: string;
  group: "navigation" | "action" | "object";
  keywords: string;
}

export const spectraIcons: IconEntry[] = [
  // Navigation (11)
  { name: "icon-arrow-up", group: "navigation", keywords: "up top north" },
  { name: "icon-arrow-right", group: "navigation", keywords: "right next forward" },
  { name: "icon-arrow-down", group: "navigation", keywords: "down bottom south" },
  { name: "icon-arrow-left", group: "navigation", keywords: "left back previous" },
  { name: "icon-upward", group: "navigation", keywords: "upward chevron" },
  { name: "icon-forward", group: "navigation", keywords: "forward chevron" },
  { name: "icon-downward", group: "navigation", keywords: "downward chevron" },
  { name: "icon-back", group: "navigation", keywords: "back chevron" },
  { name: "icon-caret", group: "navigation", keywords: "caret dropdown triangle" },
  { name: "icon-menu", group: "navigation", keywords: "hamburger drawer nav" },
  { name: "icon-apps", group: "navigation", keywords: "grid launcher" },

  // Action (20)
  { name: "icon-resize-horiz", group: "action", keywords: "expand horizontal" },
  { name: "icon-resize-vert", group: "action", keywords: "expand vertical" },
  { name: "icon-more-horiz", group: "action", keywords: "dots horizontal" },
  { name: "icon-more-vert", group: "action", keywords: "dots vertical" },
  { name: "icon-plus", group: "action", keywords: "add new create" },
  { name: "icon-minus", group: "action", keywords: "remove subtract" },
  { name: "icon-cross", group: "action", keywords: "close cancel x" },
  { name: "icon-check", group: "action", keywords: "done tick success" },
  { name: "icon-stop", group: "action", keywords: "halt square" },
  { name: "icon-shutdown", group: "action", keywords: "power off" },
  { name: "icon-refresh", group: "action", keywords: "reload sync" },
  { name: "icon-search", group: "action", keywords: "find magnifier" },
  { name: "icon-edit", group: "action", keywords: "pencil write" },
  { name: "icon-delete", group: "action", keywords: "trash bin remove" },
  { name: "icon-share", group: "action", keywords: "export send" },
  { name: "icon-flag", group: "action", keywords: "report mark" },
  { name: "icon-bookmark", group: "action", keywords: "save favorite" },
  { name: "icon-download", group: "action", keywords: "cloud down" },
  { name: "icon-upload", group: "action", keywords: "cloud up" },
  { name: "icon-copy", group: "action", keywords: "duplicate clipboard" },

  // Object (8)
  { name: "icon-time", group: "object", keywords: "clock schedule" },
  { name: "icon-mail", group: "object", keywords: "email envelope message" },
  { name: "icon-people", group: "object", keywords: "users group profile" },
  { name: "icon-message", group: "object", keywords: "chat bubble comment" },
  { name: "icon-photo", group: "object", keywords: "image picture" },
  { name: "icon-link", group: "object", keywords: "url chain" },
  { name: "icon-location", group: "object", keywords: "pin map" },
  { name: "icon-emoji", group: "object", keywords: "smile face" },
];
