window.__ModuleLoader__.load({ id: "wechat-newsstand", factory: (require) => { var module = { exports: {} }; var exports = module.exports;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/dsh/client.jsx
var client_exports = {};
__export(client_exports, {
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(client_exports);
var import_react = __toESM(require("react"), 1);
var import_jsx_runtime = require("react/jsx-runtime");
var name = "wechat-newsstand";
var inject = ["slots"];
function NewsstandIcon({ size = 16, width, height, className, style, ...rest } = {}) {
  const iconWidth = width ?? size;
  const iconHeight = height ?? size;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      viewBox: "0 0 128 128",
      width: iconWidth,
      height: iconHeight,
      className,
      style: { display: "block", flexShrink: 0, ...style },
      "aria-hidden": "true",
      ...rest,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("clipPath", { id: "dshHmTileClip", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M35 10.5 C52 9.7 76 9.8 93 10.7 C109.2 11.5 116.5 18.7 117.2 35 C117.9 52 117.8 75 117.0 92.5 C116.2 109.1 108.9 116.3 92.5 117.1 C75.5 117.9 52.5 117.8 35.5 117.0 C18.9 116.2 11.6 108.9 10.8 92.5 C10.0 75.5 10.1 52.5 10.9 35.5 C11.7 18.9 19.0 11.3 35 10.5 Z" }) }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "path",
          {
            d: "M38.4 13.9 C55.4 13.1 79.4 13.2 96.4 14.1 C112.6 14.9 119.9 22.1 120.6 38.4 C121.3 55.4 121.2 78.4 120.4 95.9 C119.6 112.5 112.3 119.7 95.9 120.5 C78.9 121.3 55.9 121.2 38.9 120.4 C22.3 119.6 15.0 112.3 14.2 95.9 C13.4 78.9 13.5 55.9 14.3 38.9 C15.1 22.3 22.4 14.7 38.4 13.9 Z",
            fill: "#EBDCE3",
            opacity: "0.95"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "path",
          {
            d: "M35 10.5 C52 9.7 76 9.8 93 10.7 C109.2 11.5 116.5 18.7 117.2 35 C117.9 52 117.8 75 117.0 92.5 C116.2 109.1 108.9 116.3 92.5 117.1 C75.5 117.9 52.5 117.8 35.5 117.0 C18.9 116.2 11.6 108.9 10.8 92.5 C10.0 75.5 10.1 52.5 10.9 35.5 C11.7 18.9 19.0 11.3 35 10.5 Z",
            fill: "#FFFDF7"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", { clipPath: "url(#dshHmTileClip)", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "path",
          {
            d: "M12 12 L116 12 L116 56 C86 62 42 60 12 52 Z",
            fill: "#FAF3E8",
            opacity: "0.72"
          }
        ) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "path",
          {
            d: "M35 10.5 C52 9.7 76 9.8 93 10.7 C109.2 11.5 116.5 18.7 117.2 35 C117.9 52 117.8 75 117.0 92.5 C116.2 109.1 108.9 116.3 92.5 117.1 C75.5 117.9 52.5 117.8 35.5 117.0 C18.9 116.2 11.6 108.9 10.8 92.5 C10.0 75.5 10.1 52.5 10.9 35.5 C11.7 18.9 19.0 11.3 35 10.5 Z",
            fill: "none",
            stroke: "#4A4246",
            strokeWidth: "2.5",
            strokeLinecap: "round",
            strokeLinejoin: "round"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { transform: "translate(2.6, 2.4)", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "path",
            {
              d: "M36 53.5 C26.2 53.0 21.8 45.4 25.0 37.8 C27.2 32.6 33.2 30.0 38.8 30.8 C41.4 22.0 51.0 17.6 59.8 20.6 C65.4 16.6 75.2 17.6 80.2 24.0 C85.8 23.4 93.0 26.6 95.8 33.0 C102.0 36.4 102.4 45.8 96.2 50.8 C92.4 53.8 86.2 54.4 79.8 53.4 C73.5 55.6 64.5 55.8 58.2 53.8 C51.2 55.4 42.5 55.0 36 53.5 Z",
              fill: "#E5D5EE",
              opacity: "0.88"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "path",
            {
              d: "M64 20 C74 17 90 22 95 32 C101 38 99 49 91 53 C82 56 70 54 63 47 C58 42 58 24 64 20 Z",
              fill: "#F4C9D3",
              opacity: "0.68"
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "path",
          {
            d: "M38.5 53.6 C35.2 53.8 32.0 53.0 29.4 51.2 C24.2 47.6 22.8 41.6 25.4 36.6 C27.6 32.2 33.4 29.8 38.8 30.8 C41.4 22.0 51.0 17.6 59.6 20.8 C65.2 16.8 75.0 17.8 80.0 24.2 C85.6 23.6 92.6 26.8 95.4 33.2 C101.6 36.6 102.0 45.6 96.0 50.4 C92.6 53.2 87.2 54.0 81.8 53.0",
            fill: "none",
            stroke: "#363033",
            strokeWidth: "3.0",
            strokeLinecap: "round",
            strokeLinejoin: "round"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "path",
          {
            d: "M38.5 53.6 C42.8 54.8 46.8 54.4 49.6 52.8 M74.0 53.2 C76.8 54.2 79.4 54.0 81.8 53.0",
            fill: "none",
            stroke: "#363033",
            strokeWidth: "2.6",
            strokeLinecap: "round",
            opacity: "0.85"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "path",
          {
            d: "M49.5 49.8 C45.8 44.0 46.0 35.4 51.4 30.0 C57.2 24.2 66.8 23.6 73.0 28.2 C79.0 32.6 80.0 41.2 75.4 46.6 C71.2 51.6 63.4 52.2 58.8 48.0 C54.8 44.4 54.8 38.4 58.6 35.4 C62.0 32.8 67.0 34.0 68.0 37.6 C68.8 40.4 66.5 43.0 63.6 42.4",
            transform: "translate(2.2, 2.0)",
            fill: "none",
            stroke: "#A4CAE6",
            strokeWidth: "7.2",
            strokeLinecap: "round"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "path",
          {
            d: "M49.5 49.8 C45.8 44.0 46.0 35.4 51.4 30.0 C57.2 24.2 66.8 23.6 73.0 28.2 C79.0 32.6 80.0 41.2 75.4 46.6 C71.2 51.6 63.4 52.2 58.8 48.0 C54.8 44.4 54.8 38.4 58.6 35.4 C62.0 32.8 67.0 34.0 68.0 37.6 C68.8 40.4 66.5 43.0 63.6 42.4",
            fill: "none",
            stroke: "#3A5872",
            strokeWidth: "3.4",
            strokeLinecap: "round",
            strokeLinejoin: "round"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "64.0", cy: "39.8", r: "4.2", fill: "#F7D272" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "63.2", cy: "39.0", r: "2.8", fill: "none", stroke: "#363033", strokeWidth: "1.8" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { transform: "translate(64, 83.8) rotate(-1.5)", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "path",
            {
              d: "M-38 -13.5 L-29 -19.5 L29 -19.5 L38 -13.5 L38 6 L-38 6 Z",
              fill: "#A6D0BC",
              opacity: "0.62"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M-29 -24.0 L17.5 -24.0 L29 -12.5 L29 8 L-29 8 Z", fill: "#FFFDF8" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "path",
            {
              d: "M-20.5 -15.2 C-10 -15.8 0 -15.6 9.5 -15.0",
              fill: "none",
              stroke: "#FBE29D",
              strokeWidth: "5.6",
              strokeLinecap: "round"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "path",
            {
              d: "M-29 4 L-29 -23.6 C-14 -24.2 3 -24.1 17.5 -23.6 L29 -12.4 L29 4",
              fill: "none",
              stroke: "#363033",
              strokeWidth: "2.7",
              strokeLinecap: "round",
              strokeLinejoin: "round"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "path",
            {
              d: "M17.5 -23.6 L17.5 -12.4 L29 -12.4",
              fill: "#EFE4D2",
              stroke: "#363033",
              strokeWidth: "2.3",
              strokeLinecap: "round",
              strokeLinejoin: "round"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "path",
            {
              d: "M-20 -15.2 C-10.5 -15.7 0 -15.5 8.8 -15.1 M-20 -7.9 C-7.5 -8.3 6 -8.1 17.5 -7.7",
              fill: "none",
              stroke: "#363033",
              strokeWidth: "2.0",
              strokeLinecap: "round",
              opacity: "0.72"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "path",
            {
              d: "M-38 -13.8 L0 9.6 L38 -13.8 L38 15.8 C38 21.4 34.2 24.4 28.5 24.6 C10 25.2 -10 25.2 -28.5 24.6 C-34.2 24.4 -38 21.4 -38 15.8 Z",
              transform: "translate(2.8, 2.5)",
              fill: "#BBE0CE",
              opacity: "0.93"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "path",
            {
              d: "M-35.5 22.0 L0 2.6 L35.5 22.0 C31.5 24.4 23.5 25.0 0 25.0 C-23.5 25.0 -31.5 24.4 -35.5 22.0 Z",
              transform: "translate(2.2, 2.0)",
              fill: "#9ACAB4",
              opacity: "0.62"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "path",
            {
              d: "M-32 10 L-22 20 M-32 2 L-16 18 M-27 -3 L-12 12 M26 14 L33 7 M20 18 L33 5",
              fill: "none",
              stroke: "#5B927A",
              strokeWidth: "1.6",
              strokeLinecap: "round",
              opacity: "0.42"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "path",
            {
              d: "M-38.4 -13.5 C-38.7 -1.5 -38.6 8.2 -38.3 15.6 C-38.1 21.2 -34.2 24.2 -28.5 24.4 C-10 25.0 10 25.0 28.5 24.4 C34.2 24.2 38.1 21.2 38.3 15.6 C38.6 8.2 38.7 -1.5 38.4 -13.5",
              fill: "none",
              stroke: "#363033",
              strokeWidth: "3.2",
              strokeLinecap: "round",
              strokeLinejoin: "round"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "path",
            {
              d: "M-38.2 -13.5 C-24.5 -4.8 -11 3.2 0 9.8 C11 3.2 24.5 -4.8 38.2 -13.5",
              fill: "none",
              stroke: "#363033",
              strokeWidth: "3.0",
              strokeLinecap: "round",
              strokeLinejoin: "round"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "path",
            {
              d: "M-35.5 21.6 L-10.8 4.0 M35.5 21.6 L10.8 4.0",
              fill: "none",
              stroke: "#363033",
              strokeWidth: "2.1",
              strokeLinecap: "round",
              opacity: "0.55"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "path",
            {
              d: "M1.2 15.8 C-3.2 12.2 -5.8 9.0 -4.7 6.2 C-3.7 3.6 -0.6 3.6 1.2 6.0 C3.0 3.6 6.1 3.6 7.1 6.2 C8.2 9.0 5.6 12.2 1.2 15.8 Z",
              fill: "#E592A3"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "path",
            {
              d: "M0 14.6 C-4.2 11.2 -6.6 8.2 -5.6 5.5 C-4.6 3.0 -1.6 3.0 0 5.3 C1.6 3.0 4.6 3.0 5.6 5.5 C6.6 8.2 4.2 11.2 0 14.6 Z",
              fill: "none",
              stroke: "#363033",
              strokeWidth: "2.2",
              strokeLinecap: "round",
              strokeLinejoin: "round"
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "103.0", cy: "24.4", r: "6.4", fill: "#FBE5A8", opacity: "0.86" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "path",
          {
            d: "M101.6 17.2 C102.1 21.4 103.3 22.6 107.5 23.1 C103.3 23.6 102.1 24.8 101.6 29.0 C101.1 24.8 99.9 23.6 95.7 23.1 C99.9 22.6 101.1 21.4 101.6 17.2 Z",
            fill: "#FFFDF7",
            stroke: "#363033",
            strokeWidth: "1.9",
            strokeLinejoin: "round"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "24.2", cy: "24.6", r: "4.0", fill: "#F2C6CE", opacity: "0.88" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "path",
          {
            d: "M23.4 19.8 C23.7 22.4 24.4 23.1 27.0 23.4 C24.4 23.7 23.7 24.4 23.4 27.0 C23.1 24.4 22.4 23.7 19.8 23.4 C22.4 23.1 23.1 22.4 23.4 19.8 Z",
            fill: "#FFFDF7",
            stroke: "#363033",
            strokeWidth: "1.6",
            strokeLinejoin: "round"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "105.5", cy: "54.2", r: "2.0", fill: "#363033", opacity: "0.62" })
      ]
    }
  );
}
function NewsstandFrame({ onPrompt }) {
  const iframeRef = (0, import_react.useRef)(null);
  const onPromptRef = (0, import_react.useRef)(onPrompt);
  onPromptRef.current = onPrompt;
  (0, import_react.useEffect)(() => {
    const handleMessage = (ev) => {
      const frameWindow = iframeRef.current?.contentWindow;
      if (!frameWindow || ev.source !== frameWindow) return;
      const data = ev.data;
      if (!data || data.type !== "wechat-newsstand:prompt") return;
      const text = typeof data.text === "string" ? data.text.trim() : "";
      if (!text) return;
      onPromptRef.current?.(text);
    };
    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, []);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        minWidth: 0,
        minHeight: 0,
        background: "#f8f9fb",
        overflow: "hidden"
      },
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "iframe",
        {
          ref: iframeRef,
          src: "/api/wechat-newsstand/app",
          title: "\u6D77\u9A6C\u4F53\u5C45\u59D4\u4F1A",
          style: {
            width: "100%",
            height: "100%",
            border: "none",
            flex: 1,
            background: "#f8f9fb"
          }
        }
      )
    }
  );
}
function apply(ctx) {
  const sendPromptToNewChat = (text) => {
    const prompt = typeof text === "string" ? text.trim() : "";
    if (!prompt) return;
    ctx.get("layout")?.selectPanel?.(null);
    ctx.get("uiWorkspace")?.startSession?.(void 0, {
      prompt,
      whenDraftExists: "append"
    });
  };
  ctx.effect(
    () => ctx.slots.inject(
      "main",
      () => ctx.slots.register(
        {
          name: "main",
          key: "wechat-newsstand",
          inject: () => ({ onPrompt: sendPromptToNewChat })
        },
        (props) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsstandFrame, { onPrompt: props?.onPrompt })
      )
    ),
    "wechat-newsstand: main panel"
  );
  ctx.effect(
    () => ctx.slots.inject(
      "sidebar.panellist",
      () => ctx.slots.register(
        {
          name: "sidebar.panellist",
          id: "wechat-newsstand",
          order: 20,
          label: () => "\u6D77\u9A6C\u4F53\u5C45\u59D4\u4F1A"
        },
        NewsstandIcon
      )
    ),
    "wechat-newsstand: left sidebar entry"
  );
  ctx.inject(["sidebarRightTabs"], (rightCtx) => {
    rightCtx.effect(
      () => rightCtx.sidebarRightTabs.register({
        id: "wechat-newsstand/board",
        kind: "wechat-newsstand",
        priority: "extension",
        keepMounted: true,
        title: () => "\u6D77\u9A6C\u4F53\u5C45\u59D4\u4F1A",
        guide: [
          {
            id: "board",
            order: 30,
            title: () => "\u6D77\u9A6C\u4F53\u5C45\u59D4\u4F1A",
            description: () => "\u5FAE\u4FE1\u65E5\u62A5\u3001\u90AE\u4EF6\u4E2D\u8F6C\u53F0\u4E0E\u4E09\u6E90\u65E5\u7A0B\u770B\u677F",
            icon: NewsstandIcon
          }
        ]
      }),
      "wechat-newsstand: right sidebar tab type"
    );
    rightCtx.effect(
      () => rightCtx.slots.inject(
        "sidebar.right.pane.tab",
        () => rightCtx.slots.register(
          {
            name: "sidebar.right.pane.tab",
            key: "wechat-newsstand/board",
            inject: () => ({ onPrompt: sendPromptToNewChat })
          },
          (props) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsstandFrame, { onPrompt: props?.onPrompt })
        )
      ),
      "wechat-newsstand: right sidebar tab pane"
    );
  });
}
return module.exports; } });
