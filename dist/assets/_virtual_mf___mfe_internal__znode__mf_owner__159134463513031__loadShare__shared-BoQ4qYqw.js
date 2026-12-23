import { _ as __vitePreload } from "./vite-preload-helper-CYor9y28.js";
function _mergeNamespaces(n, m) {
  for (var i = 0; i < m.length; i++) {
    const e = m[i];
    if (typeof e !== "string" && !Array.isArray(e)) {
      for (const k in e) {
        if (k !== "default" && !(k in n)) {
          const d = Object.getOwnPropertyDescriptor(e, k);
          if (d) {
            Object.defineProperty(n, k, d.get ? d : {
              enumerable: true,
              get: () => e[k]
            });
          }
        }
      }
    }
  }
  return Object.freeze(Object.defineProperty(n, Symbol.toStringTag, { value: "Module" }));
}
const __mfReadSharedCache = (cache, descriptor) => {
  const value = cache[descriptor.canonical];
  if (value !== void 0) return value;
  const aliases = descriptor.aliases || [];
  for (const alias of aliases) {
    if (!Object.prototype.hasOwnProperty.call(cache, alias)) continue;
    const aliasValue = cache[alias];
    if (aliasValue !== void 0) {
      cache[descriptor.canonical] = aliasValue;
      return aliasValue;
    }
  }
  return void 0;
};
const __mfSharedCacheListenersKey = Symbol.for("module-federation.shared-cache-listeners");
const __mfGetSharedCacheListeners = (cache) => {
  let listeners = cache[__mfSharedCacheListenersKey];
  if (listeners === void 0) {
    listeners = /* @__PURE__ */ Object.create(null);
    Object.defineProperty(cache, __mfSharedCacheListenersKey, {
      value: listeners,
      enumerable: false,
      configurable: false,
      writable: false
    });
  }
  return listeners;
};
const __mfSubscribeSharedCache = (cache, descriptor, listener) => {
  const listeners = __mfGetSharedCacheListeners(cache);
  (listeners[descriptor.canonical] ||= /* @__PURE__ */ new Set()).add(listener);
};
const __mfSharedCacheOwnersKey = Symbol.for("module-federation.shared-cache-owners");
const __mfGetSharedCacheOwners = (cache) => {
  let owners = cache[__mfSharedCacheOwnersKey];
  if (owners === void 0) {
    owners = /* @__PURE__ */ Object.create(null);
    Object.defineProperty(cache, __mfSharedCacheOwnersKey, {
      value: owners,
      enumerable: false,
      configurable: false,
      writable: false
    });
  }
  return owners;
};
const __mfGetSharedModuleIdentity = (value) => {
  const candidates = [value, value == null ? void 0 : value.default];
  for (const candidate of candidates) {
    if (!candidate || typeof candidate !== "object") continue;
    for (const key of ["__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE", "__TEST_INTERNALS", "__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED"]) {
      const internals = candidate[key];
      if (internals && typeof internals === "object") {
        return { internals };
      }
    }
    if (typeof candidate.useState === "function") return { hook: candidate.useState };
  }
  return void 0;
};
const __mfIsSameSharedModule = (current, next) => {
  if (current === next) return true;
  const currentIdentity = __mfGetSharedModuleIdentity(current);
  const nextIdentity = __mfGetSharedModuleIdentity(next);
  if (!currentIdentity || !nextIdentity) return false;
  const currentInternals = currentIdentity.internals;
  const nextInternals = nextIdentity.internals;
  if (currentInternals !== void 0 || nextInternals !== void 0) {
    return currentInternals !== void 0 && currentInternals === nextInternals;
  }
  return typeof currentIdentity.hook === "function" && currentIdentity.hook === nextIdentity.hook;
};
const __mfWriteSharedCache = (cache, descriptor, value, owner) => {
  var _a;
  const current = __mfReadSharedCache(cache, descriptor);
  if (current !== void 0 && __mfIsSameSharedModule(current, value)) return value;
  cache[descriptor.canonical] = value;
  const aliases = descriptor.aliases || [];
  for (const alias of aliases) {
    Object.defineProperty(cache, alias, {
      value,
      enumerable: true,
      configurable: true,
      writable: true
    });
  }
  cache[__mfSharedCacheOwnersKey];
  {
    __mfGetSharedCacheOwners(cache)[descriptor.canonical] = owner;
  }
  const listeners = (_a = cache[__mfSharedCacheListenersKey]) == null ? void 0 : _a[descriptor.canonical];
  if (listeners) {
    for (const listener of listeners) listener(value);
  }
  return value;
};
const __mfPromiseGlobalKey$3 = "__mf_init__virtual:mf:__mfe_internal__znode__mf_owner__159134463513031__mf_v__runtimeInit__mf_v__.js__";
let __mfPromiseState$3 = globalThis[__mfPromiseGlobalKey$3];
if (!__mfPromiseState$3) {
  let initResolve, initReject;
  const initPromise2 = new Promise((re, rj) => {
    initResolve = re;
    initReject = rj;
  });
  __mfPromiseState$3 = globalThis[__mfPromiseGlobalKey$3] = {
    initPromise: initPromise2,
    initResolve,
    initReject
  };
}
const initPromise$3 = __mfPromiseState$3.initPromise;
const __mfCacheGlobalKey$3 = "__mf_module_cache__";
globalThis[__mfCacheGlobalKey$3] ||= { share: {}, remote: {} };
globalThis[__mfCacheGlobalKey$3].share ||= {};
globalThis[__mfCacheGlobalKey$3].remote ||= {};
const __mfModuleCache$3 = globalThis[__mfCacheGlobalKey$3];
const __mfTrackPendingShareLoad$3 = (promise) => {
  const pendingShareLoads = __mfModuleCache$3.pendingShareLoads ||= [];
  pendingShareLoads.push(promise);
  const cleanup = () => {
    const index = pendingShareLoads.indexOf(promise);
    if (index !== -1) pendingShareLoads.splice(index, 1);
  };
  void promise.then(cleanup, cleanup);
  return promise;
};
for (const __mfShareKey of Object.keys(__mfModuleCache$3.share)) {
  if (__mfShareKey.startsWith("default:")) {
    const __mfLegacyShareKey = __mfShareKey.slice("default:".length);
    if (__mfModuleCache$3.share[__mfLegacyShareKey] === void 0) {
      __mfModuleCache$3.share[__mfLegacyShareKey] = __mfModuleCache$3.share[__mfShareKey];
    }
  } else if (!__mfShareKey.includes(":")) {
    const __mfDefaultShareKey = "default:" + __mfShareKey;
    if (__mfModuleCache$3.share[__mfDefaultShareKey] === void 0) {
      __mfModuleCache$3.share[__mfDefaultShareKey] = __mfModuleCache$3.share[__mfShareKey];
    }
  }
}
const __mfNormalizeShareModule$3 = (mod) => {
  const normalized = (() => {
    let current = mod;
    for (let i = 0; i < 5; i++) {
      const defaultExport = current == null ? void 0 : current.default;
      if (!defaultExport || typeof defaultExport !== "object") break;
      const namedValues = Object.keys(current).filter((key) => key !== "default").map((key) => current[key]);
      if (namedValues.length > 0 && namedValues.some((value) => value !== void 0)) break;
      current = defaultExport;
    }
    return current;
  })();
  return normalized && Object.getPrototypeOf(normalized) === null ? Object.assign({}, normalized) : normalized;
};
let __mf_0$2;
let __mf_1$2;
let __mf_2$1;
const __mfApplyLazyShareExports$3 = (mod) => {
  exportModule$3 = mod;
  __mf_0$2 = mod["Fragment"];
  __mf_1$2 = mod["jsx"];
  __mf_2$1 = mod["jsxs"];
  mod.default ?? mod;
};
__mfSubscribeSharedCache(__mfModuleCache$3.share, { "canonical": "default:react/jsx-runtime" }, __mfApplyLazyShareExports$3);
let exportModule$3 = __mfReadSharedCache(__mfModuleCache$3.share, { "canonical": "default:react/jsx-runtime", "aliases": ["react/jsx-runtime"] });
if (exportModule$3 === void 0) {
  {
    __mfTrackPendingShareLoad$3(initPromise$3.then(() => {
      exportModule$3 = __mfReadSharedCache(__mfModuleCache$3.share, { "canonical": "default:react/jsx-runtime", "aliases": ["react/jsx-runtime"] });
      if (exportModule$3 !== void 0) {
        __mfApplyLazyShareExports$3(exportModule$3);
        return;
      }
      return __vitePreload(() => import("./_virtual_mf___mfe_internal__znode__mf_owner__159134463513031__prebuild__react_mf_1_jsx_mf_2_runtime__prebuild__-BlB9X1i9.js"), true ? [] : void 0).then((mod) => {
        exportModule$3 = __mfNormalizeShareModule$3(mod);
        __mfWriteSharedCache(__mfModuleCache$3.share, { "canonical": "default:react/jsx-runtime", "aliases": ["react/jsx-runtime"] }, exportModule$3, "znode");
      });
    }));
  }
} else {
  __mfApplyLazyShareExports$3(exportModule$3);
}
const __mfPromiseGlobalKey$2 = "__mf_init__virtual:mf:__mfe_internal__znode__mf_owner__159134463513031__mf_v__runtimeInit__mf_v__.js__";
let __mfPromiseState$2 = globalThis[__mfPromiseGlobalKey$2];
if (!__mfPromiseState$2) {
  let initResolve, initReject;
  const initPromise2 = new Promise((re, rj) => {
    initResolve = re;
    initReject = rj;
  });
  __mfPromiseState$2 = globalThis[__mfPromiseGlobalKey$2] = {
    initPromise: initPromise2,
    initResolve,
    initReject
  };
}
const initPromise$2 = __mfPromiseState$2.initPromise;
const __mfCacheGlobalKey$2 = "__mf_module_cache__";
globalThis[__mfCacheGlobalKey$2] ||= { share: {}, remote: {} };
globalThis[__mfCacheGlobalKey$2].share ||= {};
globalThis[__mfCacheGlobalKey$2].remote ||= {};
const __mfModuleCache$2 = globalThis[__mfCacheGlobalKey$2];
const __mfTrackPendingShareLoad$2 = (promise) => {
  const pendingShareLoads = __mfModuleCache$2.pendingShareLoads ||= [];
  pendingShareLoads.push(promise);
  const cleanup = () => {
    const index = pendingShareLoads.indexOf(promise);
    if (index !== -1) pendingShareLoads.splice(index, 1);
  };
  void promise.then(cleanup, cleanup);
  return promise;
};
for (const __mfShareKey of Object.keys(__mfModuleCache$2.share)) {
  if (__mfShareKey.startsWith("default:")) {
    const __mfLegacyShareKey = __mfShareKey.slice("default:".length);
    if (__mfModuleCache$2.share[__mfLegacyShareKey] === void 0) {
      __mfModuleCache$2.share[__mfLegacyShareKey] = __mfModuleCache$2.share[__mfShareKey];
    }
  } else if (!__mfShareKey.includes(":")) {
    const __mfDefaultShareKey = "default:" + __mfShareKey;
    if (__mfModuleCache$2.share[__mfDefaultShareKey] === void 0) {
      __mfModuleCache$2.share[__mfDefaultShareKey] = __mfModuleCache$2.share[__mfShareKey];
    }
  }
}
const __mfNormalizeShareModule$2 = (mod) => {
  const normalized = (() => {
    let current = mod;
    for (let i = 0; i < 5; i++) {
      const defaultExport = current == null ? void 0 : current.default;
      if (!defaultExport || typeof defaultExport !== "object") break;
      const namedValues = Object.keys(current).filter((key) => key !== "default").map((key) => current[key]);
      if (namedValues.length > 0 && namedValues.some((value) => value !== void 0)) break;
      current = defaultExport;
    }
    return current;
  })();
  return normalized && Object.getPrototypeOf(normalized) === null ? Object.assign({}, normalized) : normalized;
};
let __mf_default$1;
let __mf_0$1;
let __mf_1$1;
let __mf_2;
let __mf_3;
let __mf_4$1;
let __mf_5;
let __mf_6;
let __mf_7;
let __mf_8;
let __mf_9;
let __mf_10;
let __mf_11;
let __mf_12;
let __mf_13;
let __mf_14;
let __mf_15;
let __mf_16;
let __mf_17;
let __mf_18;
let __mf_19;
let __mf_20;
let __mf_21;
let __mf_22;
let __mf_23;
let __mf_24;
let __mf_25;
let __mf_26;
let __mf_27;
let __mf_28;
let __mf_29;
let __mf_30;
let __mf_31;
let __mf_32;
let __mf_33;
let __mf_34;
let __mf_35;
const __mfApplyLazyShareExports$2 = (mod) => {
  exportModule$2 = mod;
  __mf_0$1 = mod["Children"];
  __mf_1$1 = mod["Component"];
  __mf_2 = mod["Fragment"];
  __mf_3 = mod["Profiler"];
  __mf_4$1 = mod["PureComponent"];
  __mf_5 = mod["StrictMode"];
  __mf_6 = mod["Suspense"];
  __mf_7 = mod["__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED"];
  __mf_8 = mod["act"];
  __mf_9 = mod["cloneElement"];
  __mf_10 = mod["createContext"];
  __mf_11 = mod["createElement"];
  __mf_12 = mod["createFactory"];
  __mf_13 = mod["createRef"];
  __mf_14 = mod["forwardRef"];
  __mf_15 = mod["isValidElement"];
  __mf_16 = mod["lazy"];
  __mf_17 = mod["memo"];
  __mf_18 = mod["startTransition"];
  __mf_19 = mod["unstable_act"];
  __mf_20 = mod["useCallback"];
  __mf_21 = mod["useContext"];
  __mf_22 = mod["useDebugValue"];
  __mf_23 = mod["useDeferredValue"];
  __mf_24 = mod["useEffect"];
  __mf_25 = mod["useId"];
  __mf_26 = mod["useImperativeHandle"];
  __mf_27 = mod["useInsertionEffect"];
  __mf_28 = mod["useLayoutEffect"];
  __mf_29 = mod["useMemo"];
  __mf_30 = mod["useReducer"];
  __mf_31 = mod["useRef"];
  __mf_32 = mod["useState"];
  __mf_33 = mod["useSyncExternalStore"];
  __mf_34 = mod["useTransition"];
  __mf_35 = mod["version"];
  __mf_default$1 = mod.default ?? mod;
};
__mfSubscribeSharedCache(__mfModuleCache$2.share, { "canonical": "default:react" }, __mfApplyLazyShareExports$2);
let exportModule$2 = __mfReadSharedCache(__mfModuleCache$2.share, { "canonical": "default:react", "aliases": ["react"] });
if (exportModule$2 === void 0) {
  {
    __mfTrackPendingShareLoad$2(initPromise$2.then(() => {
      exportModule$2 = __mfReadSharedCache(__mfModuleCache$2.share, { "canonical": "default:react", "aliases": ["react"] });
      if (exportModule$2 !== void 0) {
        __mfApplyLazyShareExports$2(exportModule$2);
        return;
      }
      return __vitePreload(() => import("./_virtual_mf___mfe_internal__znode__mf_owner__159134463513031__prebuild__react__prebuild__-BUfOo3-o.js"), true ? [] : void 0).then((mod) => {
        exportModule$2 = __mfNormalizeShareModule$2(mod);
        __mfWriteSharedCache(__mfModuleCache$2.share, { "canonical": "default:react", "aliases": ["react"] }, exportModule$2, "znode");
      });
    }));
  }
} else {
  __mfApplyLazyShareExports$2(exportModule$2);
}
const React = /* @__PURE__ */ _mergeNamespaces({
  __proto__: null,
  get Children() {
    return __mf_0$1;
  },
  get Component() {
    return __mf_1$1;
  },
  get Fragment() {
    return __mf_2;
  },
  get Profiler() {
    return __mf_3;
  },
  get PureComponent() {
    return __mf_4$1;
  },
  get StrictMode() {
    return __mf_5;
  },
  get Suspense() {
    return __mf_6;
  },
  get __SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED() {
    return __mf_7;
  },
  get act() {
    return __mf_8;
  },
  get cloneElement() {
    return __mf_9;
  },
  get createContext() {
    return __mf_10;
  },
  get createElement() {
    return __mf_11;
  },
  get createFactory() {
    return __mf_12;
  },
  get createRef() {
    return __mf_13;
  },
  get default() {
    return __mf_default$1;
  },
  get forwardRef() {
    return __mf_14;
  },
  get isValidElement() {
    return __mf_15;
  },
  get lazy() {
    return __mf_16;
  },
  get memo() {
    return __mf_17;
  },
  get startTransition() {
    return __mf_18;
  },
  get unstable_act() {
    return __mf_19;
  },
  get useCallback() {
    return __mf_20;
  },
  get useContext() {
    return __mf_21;
  },
  get useDebugValue() {
    return __mf_22;
  },
  get useDeferredValue() {
    return __mf_23;
  },
  get useEffect() {
    return __mf_24;
  },
  get useId() {
    return __mf_25;
  },
  get useImperativeHandle() {
    return __mf_26;
  },
  get useInsertionEffect() {
    return __mf_27;
  },
  get useLayoutEffect() {
    return __mf_28;
  },
  get useMemo() {
    return __mf_29;
  },
  get useReducer() {
    return __mf_30;
  },
  get useRef() {
    return __mf_31;
  },
  get useState() {
    return __mf_32;
  },
  get useSyncExternalStore() {
    return __mf_33;
  },
  get useTransition() {
    return __mf_34;
  },
  get version() {
    return __mf_35;
  }
}, [exportModule$2]);
const __mfPromiseGlobalKey$1 = "__mf_init__virtual:mf:__mfe_internal__znode__mf_owner__159134463513031__mf_v__runtimeInit__mf_v__.js__";
let __mfPromiseState$1 = globalThis[__mfPromiseGlobalKey$1];
if (!__mfPromiseState$1) {
  let initResolve, initReject;
  const initPromise2 = new Promise((re, rj) => {
    initResolve = re;
    initReject = rj;
  });
  __mfPromiseState$1 = globalThis[__mfPromiseGlobalKey$1] = {
    initPromise: initPromise2,
    initResolve,
    initReject
  };
}
const initPromise$1 = __mfPromiseState$1.initPromise;
const __mfCacheGlobalKey$1 = "__mf_module_cache__";
globalThis[__mfCacheGlobalKey$1] ||= { share: {}, remote: {} };
globalThis[__mfCacheGlobalKey$1].share ||= {};
globalThis[__mfCacheGlobalKey$1].remote ||= {};
const __mfModuleCache$1 = globalThis[__mfCacheGlobalKey$1];
const __mfTrackPendingShareLoad$1 = (promise) => {
  const pendingShareLoads = __mfModuleCache$1.pendingShareLoads ||= [];
  pendingShareLoads.push(promise);
  const cleanup = () => {
    const index = pendingShareLoads.indexOf(promise);
    if (index !== -1) pendingShareLoads.splice(index, 1);
  };
  void promise.then(cleanup, cleanup);
  return promise;
};
for (const __mfShareKey of Object.keys(__mfModuleCache$1.share)) {
  if (__mfShareKey.startsWith("default:")) {
    const __mfLegacyShareKey = __mfShareKey.slice("default:".length);
    if (__mfModuleCache$1.share[__mfLegacyShareKey] === void 0) {
      __mfModuleCache$1.share[__mfLegacyShareKey] = __mfModuleCache$1.share[__mfShareKey];
    }
  } else if (!__mfShareKey.includes(":")) {
    const __mfDefaultShareKey = "default:" + __mfShareKey;
    if (__mfModuleCache$1.share[__mfDefaultShareKey] === void 0) {
      __mfModuleCache$1.share[__mfDefaultShareKey] = __mfModuleCache$1.share[__mfShareKey];
    }
  }
}
const __mfNormalizeShareModule$1 = (mod) => {
  const normalized = (() => {
    let current = mod;
    for (let i = 0; i < 5; i++) {
      const defaultExport = current == null ? void 0 : current.default;
      if (!defaultExport || typeof defaultExport !== "object") break;
      const namedValues = Object.keys(current).filter((key) => key !== "default").map((key) => current[key]);
      if (namedValues.length > 0 && namedValues.some((value) => value !== void 0)) break;
      current = defaultExport;
    }
    return current;
  })();
  return normalized && Object.getPrototypeOf(normalized) === null ? Object.assign({}, normalized) : normalized;
};
let __mf_default;
let __mf_1;
let __mf_4;
const __mfApplyLazyShareExports$1 = (mod) => {
  exportModule$1 = mod;
  mod["__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED"];
  __mf_1 = mod["createPortal"];
  mod["createRoot"];
  mod["findDOMNode"];
  __mf_4 = mod["flushSync"];
  mod["hydrate"];
  mod["hydrateRoot"];
  mod["render"];
  mod["unmountComponentAtNode"];
  mod["unstable_batchedUpdates"];
  mod["unstable_renderSubtreeIntoContainer"];
  mod["version"];
  __mf_default = mod.default ?? mod;
};
__mfSubscribeSharedCache(__mfModuleCache$1.share, { "canonical": "default:react-dom" }, __mfApplyLazyShareExports$1);
let exportModule$1 = __mfReadSharedCache(__mfModuleCache$1.share, { "canonical": "default:react-dom", "aliases": ["react-dom"] });
if (exportModule$1 === void 0) {
  {
    __mfTrackPendingShareLoad$1(initPromise$1.then(() => {
      exportModule$1 = __mfReadSharedCache(__mfModuleCache$1.share, { "canonical": "default:react-dom", "aliases": ["react-dom"] });
      if (exportModule$1 !== void 0) {
        __mfApplyLazyShareExports$1(exportModule$1);
        return;
      }
      return __vitePreload(() => import("./_virtual_mf___mfe_internal__znode__mf_owner__159134463513031__prebuild__react_mf_2_dom__prebuild__-BCHNGlIg.js"), true ? [] : void 0).then((mod) => {
        exportModule$1 = __mfNormalizeShareModule$1(mod);
        __mfWriteSharedCache(__mfModuleCache$1.share, { "canonical": "default:react-dom", "aliases": ["react-dom"] }, exportModule$1, "znode");
      });
    }));
  }
} else {
  __mfApplyLazyShareExports$1(exportModule$1);
}
const __mfPromiseGlobalKey = "__mf_init__virtual:mf:__mfe_internal__znode__mf_owner__159134463513031__mf_v__runtimeInit__mf_v__.js__";
let __mfPromiseState = globalThis[__mfPromiseGlobalKey];
if (!__mfPromiseState) {
  let initResolve, initReject;
  const initPromise2 = new Promise((re, rj) => {
    initResolve = re;
    initReject = rj;
  });
  __mfPromiseState = globalThis[__mfPromiseGlobalKey] = {
    initPromise: initPromise2,
    initResolve,
    initReject
  };
}
const initPromise = __mfPromiseState.initPromise;
const __mfCacheGlobalKey = "__mf_module_cache__";
globalThis[__mfCacheGlobalKey] ||= { share: {}, remote: {} };
globalThis[__mfCacheGlobalKey].share ||= {};
globalThis[__mfCacheGlobalKey].remote ||= {};
const __mfModuleCache = globalThis[__mfCacheGlobalKey];
const __mfTrackPendingShareLoad = (promise) => {
  const pendingShareLoads = __mfModuleCache.pendingShareLoads ||= [];
  pendingShareLoads.push(promise);
  const cleanup = () => {
    const index = pendingShareLoads.indexOf(promise);
    if (index !== -1) pendingShareLoads.splice(index, 1);
  };
  void promise.then(cleanup, cleanup);
  return promise;
};
for (const __mfShareKey of Object.keys(__mfModuleCache.share)) {
  if (__mfShareKey.startsWith("default:")) {
    const __mfLegacyShareKey = __mfShareKey.slice("default:".length);
    if (__mfModuleCache.share[__mfLegacyShareKey] === void 0) {
      __mfModuleCache.share[__mfLegacyShareKey] = __mfModuleCache.share[__mfShareKey];
    }
  } else if (!__mfShareKey.includes(":")) {
    const __mfDefaultShareKey = "default:" + __mfShareKey;
    if (__mfModuleCache.share[__mfDefaultShareKey] === void 0) {
      __mfModuleCache.share[__mfDefaultShareKey] = __mfModuleCache.share[__mfShareKey];
    }
  }
}
const __mfNormalizeShareModule = (mod) => {
  const normalized = (() => {
    let current = mod;
    for (let i = 0; i < 5; i++) {
      const defaultExport = current == null ? void 0 : current.default;
      if (!defaultExport || typeof defaultExport !== "object") break;
      const namedValues = Object.keys(current).filter((key) => key !== "default").map((key) => current[key]);
      if (namedValues.length > 0 && namedValues.some((value) => value !== void 0)) break;
      current = defaultExport;
    }
    return current;
  })();
  return normalized && Object.getPrototypeOf(normalized) === null ? Object.assign({}, normalized) : normalized;
};
let __mf_0;
const __mfApplyLazyShareExports = (mod) => {
  exportModule = mod;
  __mf_0 = mod["createRoot"];
  mod["hydrateRoot"];
  mod.default ?? mod;
};
__mfSubscribeSharedCache(__mfModuleCache.share, { "canonical": "default:react-dom/client" }, __mfApplyLazyShareExports);
let exportModule = __mfReadSharedCache(__mfModuleCache.share, { "canonical": "default:react-dom/client", "aliases": ["react-dom/client"] });
if (exportModule === void 0) {
  {
    __mfTrackPendingShareLoad(initPromise.then(() => {
      exportModule = __mfReadSharedCache(__mfModuleCache.share, { "canonical": "default:react-dom/client", "aliases": ["react-dom/client"] });
      if (exportModule !== void 0) {
        __mfApplyLazyShareExports(exportModule);
        return;
      }
      return __vitePreload(() => import("./_virtual_mf___mfe_internal__znode__mf_owner__159134463513031__prebuild__react_mf_2_dom_mf_1_client__prebuild__-D-hUvphB.js"), true ? [] : void 0).then((mod) => {
        exportModule = __mfNormalizeShareModule(mod);
        __mfWriteSharedCache(__mfModuleCache.share, { "canonical": "default:react-dom/client", "aliases": ["react-dom/client"] }, exportModule, "znode");
      });
    }));
  }
} else {
  __mfApplyLazyShareExports(exportModule);
}
export {
  __mf_26 as A,
  __mf_0 as B,
  __mf_17 as C,
  React as R,
  __mf_1$1 as _,
  __mf_31 as a,
  __mf_24 as b,
  __mf_29 as c,
  __mf_1$2 as d,
  __mf_2$1 as e,
  __mf_0$2 as f,
  __mf_25 as g,
  __mf_20 as h,
  __mf_14 as i,
  __mf_0$1 as j,
  __mf_9 as k,
  __mf_15 as l,
  __mf_2 as m,
  __mf_11 as n,
  __mf_32 as o,
  __mf_28 as p,
  __mf_10 as q,
  __mf_21 as r,
  __mf_4 as s,
  __mf_1 as t,
  __mf_30 as u,
  __mf_default$1 as v,
  __mf_33 as w,
  exportModule$2 as x,
  __mf_22 as y,
  __mf_default as z
};
