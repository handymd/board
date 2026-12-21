// Generated from SPEC.md by node tests/vocabulary.mjs
export const kinds = [
  "text",
  "note",
  "rect",
  "round-rect",
  "capsule",
  "ellipse",
  "diamond",
  "parallelogram",
  "trapezoid",
  "hexagon",
  "triangle",
  "cylinder",
  "queue",
  "document",
  "cloud",
  "actor",
  "pentagon",
  "octagon",
  "cross",
  "right-triangle",
  "star",
  "four-point-star",
  "six-point-star",
  "burst",
  "chevron",
  "tag",
  "forward-arrow",
  "backward-arrow",
  "double-arrow",
  "bubble",
  "rect-bubble",
  "pie",
  "ring-sector",
  "cube",
  "collection",
  "brace",
  "brace-reverse",
  "predefined-process",
  "data-process",
  "manual-input",
  "manual-operation",
  "delay",
  "off-page-connector",
  "annotation",
  "tape",
  "data-store",
  "data-store-open",
  "data-store-divided",
  "start",
  "end",
  "fork",
  "fragment",
  "fragment-top",
  "component",
  "component-box",
  "provided-interface",
  "required-interface",
  "assembly",
  "boundary",
  "control",
  "entity"
];
export const aliases = {
  "picture": "image",
  "img": "image",
  "stadium": "capsule",
  "pill": "capsule",
  "circle": "ellipse",
  "oval": "ellipse",
  "rectangle": "rect",
  "box": "rect",
  "square": "rect",
  "rounded": "round-rect",
  "roundrect": "round-rect",
  "decision": "diamond",
  "rhombus": "diamond",
  "database": "cylinder",
  "db": "cylinder",
  "person": "actor",
  "user": "actor",
  "sticky": "note",
  "round-rect-2": "capsule",
  "flow-chart-round-rect-2": "capsule",
  "document-shape": "document",
  "mind-node-full-round-rect": "rect",
  "mind-node-round-rect": "rect",
  "mind-node-text": "rect",
  "flow-chart-round-rect": "round-rect",
  "data-flow-round-rect": "round-rect",
  "data-flow-round-rect-3": "round-rect",
  "class-interface": "round-rect",
  "object-life-line": "round-rect",
  "data-flow-ellipse": "ellipse",
  "flow-chart-diamond": "diamond",
  "flow-chart-parallelogram": "parallelogram",
  "flow-chart-hexagon": "hexagon",
  "flow-chart-cylinder": "cylinder",
  "data-base": "cylinder",
  "horiz-cylinder": "queue",
  "actor-life-line": "actor",
  "classifier": "predefined-process",
  "flow-chart-trapezoid": "manual-operation",
  "flow-chart-mq": "tape",
  "delay-shape": "delay",
  "note-shape": "annotation",
  "data-store-2": "data-store-divided",
  "data-store-3": "data-store-open",
  "step": "chevron",
  "step-2": "tag",
  "star-2": "burst",
  "star-3": "four-point-star",
  "star-4": "six-point-star",
  "circular-ring": "ring-sector",
  "state-start": "start",
  "state-end": "end",
  "state-concurrence": "fork",
  "condition-shape": "fragment",
  "condition-shape-2": "fragment-top",
  "component-shape": "component",
  "component-shape-2": "component-box",
  "component-interface": "provided-interface",
  "component-required-interface": "required-interface",
  "component-assembly": "assembly"
};
export const colors = {
  "card": {
    "fill": [
      "#ffffff",
      "#14120f"
    ],
    "ink": [
      "#1c1917",
      "#efebe3"
    ],
    "outline": [
      "#373432",
      "#d2cfc8"
    ],
    "line": [
      "#898683",
      "#7c7a76"
    ]
  },
  "gray-soft": {
    "fill": [
      "#efede8",
      "#111010"
    ],
    "ink": [
      "#1c1917",
      "#efebe3"
    ],
    "outline": [
      "#b6b4b0",
      "#4c4b49"
    ],
    "line": [
      "#898683",
      "#7c7a76"
    ]
  },
  "gray-mid": {
    "fill": [
      "#bbb9b5",
      "#484744"
    ],
    "ink": [
      "#1c1917",
      "#ffffff"
    ],
    "outline": null,
    "line": [
      "#898683",
      "#7c7a76"
    ]
  },
  "gray": {
    "fill": [
      "#767470",
      "#6c6a66"
    ],
    "ink": [
      "#ffffff",
      "#ffffff"
    ],
    "outline": null,
    "line": [
      "#767470",
      "#6c6a66"
    ]
  },
  "text": {
    "fill": [
      "#1c1917",
      "#efebe3"
    ],
    "ink": [
      "#fffdf8",
      "#000000"
    ],
    "outline": null,
    "line": [
      "#1c1917",
      "#efebe3"
    ]
  },
  "purple-soft": {
    "fill": [
      "#f2edf7",
      "#100e19"
    ],
    "ink": [
      "#1c1917",
      "#efebe3"
    ],
    "outline": [
      "#7a5af0",
      "#9e8cfc"
    ],
    "line": [
      "#7a5af0",
      "#9e8cfc"
    ]
  },
  "blue-soft": {
    "fill": [
      "#eaeff6",
      "#09101a"
    ],
    "ink": [
      "#1c1917",
      "#efebe3"
    ],
    "outline": [
      "#2b6fe0",
      "#5b9bff"
    ],
    "line": [
      "#2b6fe0",
      "#5b9bff"
    ]
  },
  "indigo-soft": {
    "fill": [
      "#ededf5",
      "#0e0f1a"
    ],
    "ink": [
      "#1c1917",
      "#efebe3"
    ],
    "outline": [
      "#4f5bd5",
      "#8b93ff"
    ],
    "line": [
      "#4f5bd5",
      "#8b93ff"
    ]
  },
  "green-soft": {
    "fill": [
      "#eaf3e9",
      "#08140e"
    ],
    "ink": [
      "#1c1917",
      "#efebe3"
    ],
    "outline": [
      "#2b9a66",
      "#4cc38a"
    ],
    "line": [
      "#2b9a66",
      "#4cc38a"
    ]
  },
  "yellow-soft": {
    "fill": [
      "#fff4da",
      "#2c220b"
    ],
    "ink": [
      "#8f5a00",
      "#ffc94d"
    ],
    "outline": [
      "#af882f",
      "#f5bc3f"
    ],
    "line": [
      "#af882f",
      "#f5bc3f"
    ]
  },
  "orange-soft": {
    "fill": [
      "#fdeee2",
      "#1a0e06"
    ],
    "ink": [
      "#1c1917",
      "#efebe3"
    ],
    "outline": [
      "#de651f",
      "#ff8b3e"
    ],
    "line": [
      "#ea6a1f",
      "#ff8b3e"
    ]
  },
  "red-soft": {
    "fill": [
      "#fcebe7",
      "#1a0a0b"
    ],
    "ink": [
      "#1c1917",
      "#efebe3"
    ],
    "outline": [
      "#e0464e",
      "#ff6369"
    ],
    "line": [
      "#e0464e",
      "#ff6369"
    ]
  },
  "purple": {
    "fill": [
      "#7a5af0",
      "#9e8cfc"
    ],
    "ink": [
      "#ffffff",
      "#1c1917"
    ],
    "outline": null,
    "line": [
      "#7a5af0",
      "#9e8cfc"
    ]
  },
  "blue": {
    "fill": [
      "#2b6fe0",
      "#5b9bff"
    ],
    "ink": [
      "#ffffff",
      "#1c1917"
    ],
    "outline": null,
    "line": [
      "#2b6fe0",
      "#5b9bff"
    ]
  },
  "indigo": {
    "fill": [
      "#4f5bd5",
      "#8b93ff"
    ],
    "ink": [
      "#ffffff",
      "#1c1917"
    ],
    "outline": null,
    "line": [
      "#4f5bd5",
      "#8b93ff"
    ]
  },
  "green": {
    "fill": [
      "#288459",
      "#4cc38a"
    ],
    "ink": [
      "#ffffff",
      "#1c1917"
    ],
    "outline": null,
    "line": [
      "#2b9a66",
      "#4cc38a"
    ]
  },
  "yellow": {
    "fill": [
      "#ffc53d",
      "#f5bc3f"
    ],
    "ink": [
      "#1c1917",
      "#1c1917"
    ],
    "outline": [
      "#af882f",
      "#f5bc3f"
    ],
    "line": [
      "#af882f",
      "#f5bc3f"
    ]
  },
  "orange": {
    "fill": [
      "#bd581f",
      "#ff8b3e"
    ],
    "ink": [
      "#ffffff",
      "#1c1917"
    ],
    "outline": null,
    "line": [
      "#ea6a1f",
      "#ff8b3e"
    ]
  },
  "red": {
    "fill": [
      "#c94048",
      "#ff6369"
    ],
    "ink": [
      "#ffffff",
      "#1c1917"
    ],
    "outline": null,
    "line": [
      "#e0464e",
      "#ff6369"
    ]
  },
  "mint": {
    "fill": [
      "#cdf7cc",
      "#cdf7cc"
    ],
    "ink": null,
    "outline": null,
    "line": null
  },
  "cyan": {
    "fill": [
      "#c9e8ef",
      "#c9e8ef"
    ],
    "ink": null,
    "outline": null,
    "line": null
  },
  "pink": {
    "fill": [
      "#f1c5e7",
      "#f1c5e7"
    ],
    "ink": null,
    "outline": null,
    "line": null
  }
};
export const notes = {
  "yellow": [
    "#fef1ce",
    "#eacc7c"
  ],
  "orange": [
    "#f5d1a7",
    "#f5d1a7"
  ],
  "green": [
    "#dff5e5",
    "#9ad9a0"
  ],
  "mint": [
    "#cdf7cc",
    "#cdf7cc"
  ],
  "cyan": [
    "#c9e8ef",
    "#c9e8ef"
  ],
  "blue": [
    "#d6dcf3",
    "#99aae3"
  ],
  "purple": [
    "#d3ccee",
    "#c9bcfe"
  ],
  "pink": [
    "#f1c5e7",
    "#f1c5e7"
  ],
  "red": [
    "#f6c8c8",
    "#f6c8c8"
  ]
};
