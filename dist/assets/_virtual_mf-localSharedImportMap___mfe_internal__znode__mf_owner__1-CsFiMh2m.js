import { _ as __vitePreload } from "./vite-preload-helper-CYor9y28.js";
import "./index-CJ452gVP.js";
import "./index-In8fTZKM.js";
const __mfNormalizeRuntimeShare = (mod) => {
  let current = mod;
  for (let i = 0; i < 5; i++) {
    const defaultExport = current == null ? void 0 : current.default;
    if (!defaultExport || typeof defaultExport !== "object" || Object.keys(defaultExport).length === 0) break;
    const proto = Object.getPrototypeOf(defaultExport);
    if (proto !== null && proto !== Object.prototype) break;
    const namedValues = Object.keys(current).filter((key) => key !== "default").map((key) => current[key]);
    if (namedValues.length > 0 && namedValues.some((value) => value !== void 0)) break;
    current = defaultExport;
  }
  return current;
};
const __mfGetCachedReactFamily = (keys, reactKeys, localVersion, requiredExport) => {
  var _a, _b, _c, _d;
  const cache = (_a = globalThis.__mf_module_cache__) == null ? void 0 : _a.share;
  const react = reactKeys.map((key) => cache == null ? void 0 : cache[key]).find((value) => value !== void 0);
  const isOlder = (version) => {
    const actual = String(version || "").split(/[^0-9]+/).map(Number);
    const expected = String(localVersion).split(/[^0-9]+/).map(Number);
    for (let index = 0; index < Math.max(actual.length, expected.length); index++) {
      if ((actual[index] || 0) < (expected[index] || 0)) return true;
      if ((actual[index] || 0) > (expected[index] || 0)) return false;
    }
    return false;
  };
  if (isOlder((react == null ? void 0 : react.version) ?? ((_b = react == null ? void 0 : react.default) == null ? void 0 : _b.version))) return void 0;
  for (const key of keys) {
    const cached = cache == null ? void 0 : cache[key];
    if (cached === void 0) continue;
    const cachedVersion = (cached == null ? void 0 : cached.version) ?? ((_c = cached == null ? void 0 : cached.default) == null ? void 0 : _c.version);
    if (cachedVersion !== void 0 && isOlder(cachedVersion)) continue;
    if (!requiredExport || typeof (cached == null ? void 0 : cached[requiredExport]) === "function" || typeof ((_d = cached == null ? void 0 : cached.default) == null ? void 0 : _d[requiredExport]) === "function") {
      const dom = typeof (cached == null ? void 0 : cached[requiredExport]) === "function" ? cached : cached == null ? void 0 : cached.default;
      const internals = dom == null ? void 0 : dom.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED;
      if (!requiredExport || key.endsWith("/client") || !internals) return cached;
      const client = {};
      for (const name of ["createRoot", "hydrateRoot"]) {
        client[name] = (...args) => {
          internals.usingClientEntryPoint = true;
          try {
            return dom[name](...args);
          } finally {
            internals.usingClientEntryPoint = false;
          }
        };
      }
      return { ...client, default: client };
    }
  }
  return void 0;
};
const importMap = {
  "react": async () => {
    let pkg = await __vitePreload(() => import("./_virtual_mf___mfe_internal__znode__mf_owner__159134463513031__prebuild__react__prebuild__-BUfOo3-o.js"), true ? [] : void 0);
    return pkg;
  },
  "react/jsx-runtime": async () => {
    let pkg = await __vitePreload(() => import("./_virtual_mf___mfe_internal__znode__mf_owner__159134463513031__prebuild__react_mf_1_jsx_mf_2_runtime__prebuild__-BlB9X1i9.js"), true ? [] : void 0);
    return pkg;
  },
  "react-dom": async () => {
    let pkg = await __vitePreload(() => import("./_virtual_mf___mfe_internal__znode__mf_owner__159134463513031__prebuild__react_mf_2_dom__prebuild__-BCHNGlIg.js"), true ? [] : void 0);
    return pkg;
  },
  "react-dom/client": async () => {
    let pkg = await __vitePreload(() => import("./_virtual_mf___mfe_internal__znode__mf_owner__159134463513031__prebuild__react_mf_2_dom_mf_1_client__prebuild__-D-hUvphB.js"), true ? [] : void 0);
    return pkg;
  }
};
const usedShared = {
  "react": {
    name: "react",
    version: "18.3.1",
    scope: ["default"],
    loaded: false,
    materialize: true,
    eager: false,
    from: "znode",
    canLiveRebind: true,
    get() {
      const share = usedShared["react"];
      if (share.lib) return share.lib;
      if (share.loading) return share.loading;
      share.loading = (async () => {
        try {
          const { "react": pkgDynamicImport } = importMap;
          const res = await pkgDynamicImport();
          const exportModule = false ? (res == null ? void 0 : res.default) ?? res : __mfNormalizeRuntimeShare({ ...res });
          if (exportModule.__esModule !== true) {
            Object.defineProperty(exportModule, "__esModule", {
              value: true,
              enumerable: false
            });
          }
          share.lib = function() {
            return exportModule;
          };
          share.loaded = true;
          return share.lib;
        } finally {
          share.loading = void 0;
        }
      })();
      return share.loading;
    },
    shareConfig: {
      singleton: true,
      requiredVersion: "^18.3.0",
      strictVersion: false,
      eager: false
    }
  },
  "react/jsx-runtime": {
    name: "react/jsx-runtime",
    version: "18.3.1",
    scope: ["default"],
    loaded: false,
    materialize: true,
    eager: false,
    from: "znode",
    canLiveRebind: true,
    get() {
      const share = usedShared["react/jsx-runtime"];
      if (share.lib) return share.lib;
      if (share.loading) return share.loading;
      const cachedSingleton = __mfGetCachedReactFamily(
        ["default:react/jsx-runtime", "react/jsx-runtime"],
        ["default:react", "react"],
        "18.3.1",
        void 0
      );
      if (cachedSingleton !== void 0) {
        share.lib = function() {
          return cachedSingleton;
        };
        share.loaded = true;
        return share.lib;
      }
      share.loading = (async () => {
        try {
          const { "react/jsx-runtime": pkgDynamicImport } = importMap;
          const res = await pkgDynamicImport();
          const exportModule = false ? (res == null ? void 0 : res.default) ?? res : __mfNormalizeRuntimeShare({ ...res });
          if (exportModule.__esModule !== true) {
            Object.defineProperty(exportModule, "__esModule", {
              value: true,
              enumerable: false
            });
          }
          share.lib = function() {
            return exportModule;
          };
          share.loaded = true;
          return share.lib;
        } finally {
          share.loading = void 0;
        }
      })();
      return share.loading;
    },
    shareConfig: {
      singleton: true,
      requiredVersion: "^18.3.0",
      strictVersion: false,
      eager: false
    }
  },
  "react-dom": {
    name: "react-dom",
    version: "18.3.1",
    scope: ["default"],
    loaded: false,
    materialize: true,
    eager: false,
    from: "znode",
    canLiveRebind: true,
    get() {
      const share = usedShared["react-dom"];
      if (share.lib) return share.lib;
      if (share.loading) return share.loading;
      share.loading = (async () => {
        try {
          const { "react-dom": pkgDynamicImport } = importMap;
          const res = await pkgDynamicImport();
          const exportModule = false ? (res == null ? void 0 : res.default) ?? res : __mfNormalizeRuntimeShare({ ...res });
          if (exportModule.__esModule !== true) {
            Object.defineProperty(exportModule, "__esModule", {
              value: true,
              enumerable: false
            });
          }
          share.lib = function() {
            return exportModule;
          };
          share.loaded = true;
          return share.lib;
        } finally {
          share.loading = void 0;
        }
      })();
      return share.loading;
    },
    shareConfig: {
      singleton: true,
      requiredVersion: "^18.3.0",
      strictVersion: false,
      eager: false
    }
  },
  "react-dom/client": {
    name: "react-dom/client",
    version: "18.3.1",
    scope: ["default"],
    loaded: false,
    materialize: true,
    eager: false,
    from: "znode",
    canLiveRebind: true,
    get() {
      const share = usedShared["react-dom/client"];
      if (share.lib) return share.lib;
      if (share.loading) return share.loading;
      const cachedSingleton = __mfGetCachedReactFamily(
        ["default:react-dom/client", "react-dom/client", "default:react-dom", "react-dom"],
        ["default:react", "react"],
        "18.3.1",
        "createRoot"
      );
      if (cachedSingleton !== void 0) {
        share.lib = function() {
          return cachedSingleton;
        };
        share.loaded = true;
        return share.lib;
      }
      share.loading = (async () => {
        try {
          const { "react-dom/client": pkgDynamicImport } = importMap;
          const res = await pkgDynamicImport();
          const exportModule = false ? (res == null ? void 0 : res.default) ?? res : __mfNormalizeRuntimeShare({ ...res });
          if (exportModule.__esModule !== true) {
            Object.defineProperty(exportModule, "__esModule", {
              value: true,
              enumerable: false
            });
          }
          share.lib = function() {
            return exportModule;
          };
          share.loaded = true;
          return share.lib;
        } finally {
          share.loading = void 0;
        }
      })();
      return share.loading;
    },
    shareConfig: {
      singleton: true,
      requiredVersion: "^18.3.0",
      strictVersion: false,
      eager: false
    }
  }
};
const usedRemotes = [];
export {
  usedRemotes,
  usedShared
};
