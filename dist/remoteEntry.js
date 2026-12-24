import { _ as __vitePreload } from "./assets/vite-preload-helper-CYor9y28.js";
import { i as init$1 } from "./assets/index-CJ452gVP.js";
import { s as share } from "./assets/helpers-CSwSbspA.js";
import "./assets/index-In8fTZKM.js";
const cssAssetMap = {"./ChatUI":["./assets/style-CKE9fhzF.css"],"./styles":[],"./metadata":["./assets/style-CKE9fhzF.css"]};
const injectedCssHrefs = /* @__PURE__ */ new Set();
const exposeLoadPromises = /* @__PURE__ */ new Map();
function loadExposedModule(exposeKey, loader) {
  let load = exposeLoadPromises.get(exposeKey);
  if (!load) {
    load = Promise.resolve().then(loader).catch((error) => {
      exposeLoadPromises.delete(exposeKey);
      throw error;
    });
    exposeLoadPromises.set(exposeKey, load);
  }
  return load;
}
async function injectCssAssets(exposeKey) {
  if (typeof document === "undefined") {
    return;
  }
  const cssAssets = cssAssetMap[exposeKey] || [];
  await Promise.all(
    cssAssets.map((cssAsset) => {
      const href = new URL(cssAsset, import.meta.url).href;
      if (injectedCssHrefs.has(href)) {
        return Promise.resolve();
      }
      injectedCssHrefs.add(href);
      const existingLink = document.querySelector(
        `link[rel="stylesheet"][href="${href}"]`
      );
      if (existingLink) {
        return Promise.resolve();
      }
      return new Promise((resolve, reject) => {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        link.onload = () => resolve();
        link.onerror = () => {
          injectedCssHrefs.delete(href);
          link.remove();
          reject(new Error(`[Module Federation] Failed to load CSS asset: ${href}`));
        };
        document.head.appendChild(link);
      });
    })
  );
}
const __mfExposesMap = {
  "./ChatUI": async () => {
    await injectCssAssets("./ChatUI");
    await Promise.all([]);
    const importModule = await loadExposedModule(
      "./ChatUI",
      () => __vitePreload(() => import("./assets/federation-2_Ej7z6h.js").then((n) => n.I), true ? [] : void 0)
    );
    const dependencyPending = importModule && importModule.__mf_remote_dependency_pending;
    if (dependencyPending && typeof dependencyPending.then === "function") {
      await dependencyPending;
    }
    const exportModule = {};
    Object.assign(exportModule, importModule);
    Object.defineProperty(exportModule, "__esModule", {
      value: true,
      enumerable: false
    });
    return exportModule;
  },
  "./styles": async () => {
    await injectCssAssets("./styles");
    await Promise.all([]);
    const importModule = await loadExposedModule(
      "./styles",
      () => __vitePreload(() => Promise.resolve({}), true ? [] : void 0)
    );
    const dependencyPending = importModule && importModule.__mf_remote_dependency_pending;
    if (dependencyPending && typeof dependencyPending.then === "function") {
      await dependencyPending;
    }
    const exportModule = {};
    Object.assign(exportModule, importModule);
    Object.defineProperty(exportModule, "__esModule", {
      value: true,
      enumerable: false
    });
    return exportModule;
  },
  "./metadata": async () => {
    await injectCssAssets("./metadata");
    await Promise.all([]);
    const importModule = await loadExposedModule(
      "./metadata",
      () => __vitePreload(() => import("./assets/chat-llm-metadata-CL3POwKG.js"), true ? [] : void 0)
    );
    const dependencyPending = importModule && importModule.__mf_remote_dependency_pending;
    if (dependencyPending && typeof dependencyPending.then === "function") {
      await dependencyPending;
    }
    const exportModule = {};
    Object.assign(exportModule, importModule);
    Object.defineProperty(exportModule, "__esModule", {
      value: true,
      enumerable: false
    });
    return exportModule;
  }
};
if (typeof __VUE_HMR_RUNTIME__ === "undefined") {
  globalThis.__VUE_HMR_RUNTIME__ = { createRecord() {
  }, rerender() {
  }, reload() {
  } };
}
const __mfResolveGlobalKey = "__mf_init__virtual:mf:__mfe_internal__znode__mf_owner__159134463513031__mf_v__runtimeInit__mf_v__.js__";
let __mfResolveState = globalThis[__mfResolveGlobalKey];
if (!__mfResolveState) {
  let initResolve2, initReject2;
  const initPromise = new Promise((re, rj) => {
    initResolve2 = re;
    initReject2 = rj;
  });
  __mfResolveState = globalThis[__mfResolveGlobalKey] = {
    initPromise,
    initResolve: initResolve2,
    initReject: initReject2
  };
}
const initResolve = __mfResolveState.initResolve;
const { initReject } = __mfResolveState;
const __mfRejectInit = (err) => {
  initReject(err);
  throw err;
};
const __mfCacheGlobalKey = "__mf_module_cache__";
globalThis[__mfCacheGlobalKey] ||= { share: {}, remote: {} };
globalThis[__mfCacheGlobalKey].share ||= {};
globalThis[__mfCacheGlobalKey].remote ||= {};
const __mfModuleCache = globalThis[__mfCacheGlobalKey];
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
const initTokens = {};
const shareScopeNames = Array.isArray("default") ? "default" : ["default"];
const shareScopeName = "default";
const mfName = "znode";
const __mfMaterializedShareBatches = [["react"], ["react/jsx-runtime", "react-dom"], ["react-dom/client"]];
let localSharedImportMapPromise;
let __mfLateBridgeShared;
async function retrySharedInit(fn) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (e) {
      throw e;
    }
  }
}
const __mfOriginalProviderKey = Symbol("mf.originalSharedProvider");
const __mfResolveShareHook = { emit: (params) => params };
const __mfGetShareScopeNames = (share2) => Array.isArray(share2.scope) ? share2.scope : [share2.scope || "default"];
const __mfCreateProviderSelectionVersions = (versions, strategy) => {
  if (strategy !== "version-first") return versions;
  const selectionVersions = {};
  for (const [version, provider] of Object.entries(versions)) {
    selectionVersions[version] = Object.assign({}, provider, {
      [__mfOriginalProviderKey]: provider
    });
  }
  return selectionVersions;
};
const __mfFindSharedProviderEntry = (versions, provider) => {
  if (!provider) return void 0;
  const entries = Object.entries(versions || {});
  const registeredEntry = entries.find(([, candidate]) => candidate === provider);
  if (registeredEntry) {
    return { version: registeredEntry[0], provider, registered: true };
  }
  if (typeof provider.version === "string" && provider.version) {
    return { version: provider.version, provider, registered: false };
  }
  const provenanceEntries = entries.filter(
    ([, candidate]) => candidate === provider || Boolean(provider.from && (candidate == null ? void 0 : candidate.from) === provider.from)
  );
  if (provenanceEntries.length !== 1) return void 0;
  return { version: provenanceEntries[0][0], provider, registered: false };
};
const __mfSelectSharedProvider = (versions, pkg, share$1, strategy) => {
  var _a;
  if (!versions || !share$1) return void 0;
  const candidates = Object.fromEntries(
    Object.entries(versions).filter(([, provider]) => {
      var _a2;
      return ((_a2 = provider == null ? void 0 : provider.shareConfig) == null ? void 0 : _a2.import) !== false;
    })
  );
  if (Object.keys(candidates).length === 0) return void 0;
  const scopes = __mfGetShareScopeNames(share$1);
  const selectionVersions = __mfCreateProviderSelectionVersions(candidates, strategy);
  const shareScopeMap = {};
  for (const scope of scopes) {
    shareScopeMap[scope || "default"] = { [pkg]: selectionVersions };
  }
  const selected = (_a = share.getRegisteredShare(
    shareScopeMap,
    pkg,
    { ...share$1, scope: scopes, strategy },
    __mfResolveShareHook
  )) == null ? void 0 : _a.shared;
  return (selected == null ? void 0 : selected[__mfOriginalProviderKey]) || selected;
};
const __mfSelectExternalSharedProvider = (versions, pkg, localShare, strategy) => {
  var _a;
  const isLocalProvider = (provider2) => __mfMatchesSharedProvider(provider2, localShare);
  const candidates = Object.fromEntries(
    Object.entries(versions || {}).filter(
      ([, provider2]) => {
        var _a2;
        return !isLocalProvider(provider2) && ((_a2 = provider2 == null ? void 0 : provider2.shareConfig) == null ? void 0 : _a2.import) !== false;
      }
    )
  );
  if ((localShare == null ? void 0 : localShare.version) && ((_a = localShare.shareConfig) == null ? void 0 : _a.import) !== false) {
    const sameVersionProvider = candidates[localShare.version];
    if (!sameVersionProvider) {
      candidates[localShare.version] = localShare;
    }
  }
  const provider = __mfSelectSharedProvider(
    candidates,
    pkg,
    localShare,
    strategy
  );
  return isLocalProvider(provider) ? void 0 : provider;
};
const __mfMatchesSharedProvider = (provider, expected) => provider === expected || Boolean(
  (expected == null ? void 0 : expected.from) && (provider == null ? void 0 : provider.from) === expected.from
);
const __mfGetScopeRootProvider = (instances, scopeRoot, shared, scopeName, pkg, version, provider, passedProvider, strategy) => {
  var _a, _b, _c;
  if (!passedProvider) return void 0;
  const scopeRootProviders = (_b = (_a = scopeRoot == null ? void 0 : scopeRoot.options) == null ? void 0 : _a.shared) == null ? void 0 : _b[pkg];
  const configuredScopeRootProvider = Array.isArray(scopeRootProviders) ? scopeRootProviders.find((candidate) => (candidate == null ? void 0 : candidate.version) === version) : void 0;
  const registeredScopeRootProvider = (passedProvider == null ? void 0 : passedProvider.from) === ((_c = scopeRoot == null ? void 0 : scopeRoot.options) == null ? void 0 : _c.name) ? passedProvider : void 0;
  const scopeRootProvider = registeredScopeRootProvider || (__mfMatchesSharedProvider(configuredScopeRootProvider, passedProvider) ? configuredScopeRootProvider : scopeRoot ? void 0 : passedProvider);
  if (!scopeRootProvider) return void 0;
  const selectedFromLaterInstance = instances.some(
    (instance) => {
      var _a2, _b2;
      return instance !== scopeRoot && ((_a2 = instance == null ? void 0 : instance.options) == null ? void 0 : _a2.name) === (provider == null ? void 0 : provider.from) && ((_b2 = instance == null ? void 0 : instance.shareScopeMap) == null ? void 0 : _b2[scopeName]) === shared;
    }
  );
  if (selectedFromLaterInstance && ((provider == null ? void 0 : provider.loaded) || typeof (provider == null ? void 0 : provider.lib) === "function")) return void 0;
  return selectedFromLaterInstance ? scopeRootProvider : void 0;
};
const __mfResolveExternalSharedProvider = (instances, scopeRoot, shared, scopeName, pkg, providerEntry, selectedExternalProvider, passedProvider, strategy) => {
  const scopeRootProvider = providerEntry.registered ? __mfGetScopeRootProvider(
    instances,
    scopeRoot,
    shared,
    scopeName,
    pkg,
    providerEntry.version,
    providerEntry.provider,
    passedProvider
  ) : void 0;
  const provider = scopeRootProvider || selectedExternalProvider;
  if (!provider) return void 0;
  if (providerEntry.registered && !__mfMatchesSharedProvider(provider, passedProvider)) return void 0;
  return { provider, scopeRootProvider };
};
async function getLocalSharedImportMap() {
  if (!localSharedImportMapPromise) {
    localSharedImportMapPromise = retrySharedInit(() => __vitePreload(() => import("./assets/_virtual_mf-localSharedImportMap___mfe_internal__znode__mf_owner__1-CsFiMh2m.js"), true ? [] : void 0)).catch((e) => {
      localSharedImportMapPromise = void 0;
      throw e;
    });
  }
  return localSharedImportMapPromise;
}
async function getExposesMap() {
  return __mfExposesMap;
}
let __mfInitsInFlight = 0;
let __mfInitsSettled = Promise.resolve();
let __mfSettleInits = () => {
};
async function init(shared = {}, initScope = [], remoteEntryInitOptions = {}) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
  if (__mfInitsInFlight++ === 0) __mfInitsSettled = new Promise((resolve) => __mfSettleInits = resolve);
  try {
    let isWebpackProvider = function(provider) {
      if (typeof (provider == null ? void 0 : provider.get) !== "function") return false;
      const source = Function.prototype.toString.call(provider.get);
      return source.includes("__webpack_require__") || /\.\s*e\s*\([^)]*\)\s*\.then\s*\(/.test(source);
    }, __mfSharePinLifecyclePlugin = function() {
      return {
        name: "vite-share-pin-lifecycle-plugin",
        resolveShare(args) {
          var _a2;
          const loadId = (_a2 = args.shareInfo) == null ? void 0 : _a2[__mfRuntimeShareLoadIdKey];
          const lifecycle = loadId === void 0 ? void 0 : __mfRuntimeShareLifecycles.get(loadId);
          if (!lifecycle) return args;
          const defaultResolver = args.resolver;
          args.resolver = (...resolverArgs) => {
            lifecycle.pinned.reapply();
            return defaultResolver(...resolverArgs);
          };
          lifecycle.pinned.reveal();
          return args;
        }
      };
    }, __mfRealNameSnapshotPlugin = function() {
      return {
        name: "vite-real-name-snapshot-plugin",
        afterLoadSnapshot(args) {
          const snapshot = args && args.remoteSnapshot;
          const globalName = snapshot && snapshot.globalName;
          const version = snapshot && snapshot.version;
          if (!globalName || !version || !snapshot.remoteEntry) return args;
          const moduleInfo = globalThis.__FEDERATION__ && globalThis.__FEDERATION__.moduleInfo;
          const realNameKey = globalName + ":" + version;
          if (moduleInfo && !moduleInfo[realNameKey]) {
            moduleInfo[realNameKey] = snapshot;
          }
          return args;
        }
      };
    };
    const __mfGetSharedCacheDescriptor = function createSharedCacheDescriptor(pkg, singleton, version, scope) {
      const scopeName = (Array.isArray(scope) ? scope[0] : scope) || "default";
      const id = singleton || !version ? pkg : pkg + "@" + version;
      const descriptor = { canonical: scopeName + ":" + id };
      if (scopeName === "default") descriptor.aliases = [id];
      return descriptor;
    };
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
    const __mfReadSharedCacheOwner = (cache, descriptor) => {
      var _a2;
      return (_a2 = cache[__mfSharedCacheOwnersKey]) == null ? void 0 : _a2[descriptor.canonical];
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
      var _a2;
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
      const owners = cache[__mfSharedCacheOwnersKey];
      if (owner === void 0) {
        if (owners) delete owners[descriptor.canonical];
      } else {
        __mfGetSharedCacheOwners(cache)[descriptor.canonical] = owner;
      }
      const listeners = (_a2 = cache[__mfSharedCacheListenersKey]) == null ? void 0 : _a2[descriptor.canonical];
      if (listeners) {
        for (const listener of listeners) listener(value);
      }
      return value;
    };
    const __mfTreeShakingSharedCacheKey = Symbol.for("module-federation.tree-shaking-shared-cache");
    const __mfGetTreeShakingSharedCache = (cache) => {
      let metadata = cache[__mfTreeShakingSharedCacheKey];
      if (metadata === void 0) {
        metadata = /* @__PURE__ */ Object.create(null);
        Object.defineProperty(cache, __mfTreeShakingSharedCacheKey, {
          value: metadata,
          enumerable: false,
          configurable: false,
          writable: false
        });
      }
      return metadata;
    };
    const __mfReadTreeShakingSharedCache = (cache, descriptor, requiredExports) => {
      const fullModule = __mfReadSharedCache(cache, descriptor);
      if (fullModule !== void 0) return fullModule;
      if (!Array.isArray(requiredExports)) return void 0;
      const metadata = cache[__mfTreeShakingSharedCacheKey];
      const entries = (metadata == null ? void 0 : metadata[descriptor.canonical]) || [];
      let compatibleEntry;
      for (const entry of entries) {
        if (!requiredExports.every((name) => entry.providedExports.includes(name))) continue;
        if (!compatibleEntry || entry.providedExports.length < compatibleEntry.providedExports.length) {
          compatibleEntry = entry;
        }
      }
      return compatibleEntry == null ? void 0 : compatibleEntry.value;
    };
    const __mfWriteTreeShakingSharedCache = (cache, descriptor, providedExports, value) => {
      if (!Array.isArray(providedExports)) return value;
      const normalizedExports = [...new Set(providedExports)].sort();
      const metadata = __mfGetTreeShakingSharedCache(cache);
      const entries = metadata[descriptor.canonical] ||= [];
      const existing = entries.find(
        (entry) => entry.providedExports.length === normalizedExports.length && entry.providedExports.every((name, index) => name === normalizedExports[index])
      );
      if (existing) existing.value = value;
      else entries.push({ providedExports: normalizedExports, value });
      return value;
    };
    const __mfTreeShakingSelectionCacheKey = Symbol.for("module-federation.tree-shaking-shared-selection-cache");
    const __mfGetTreeShakingSelectionCache = (cache) => {
      let selections = cache[__mfTreeShakingSelectionCacheKey];
      if (selections === void 0) {
        selections = /* @__PURE__ */ Object.create(null);
        Object.defineProperty(cache, __mfTreeShakingSelectionCacheKey, {
          value: selections,
          enumerable: false,
          configurable: false,
          writable: false
        });
      }
      return selections;
    };
    const __mfReadTreeShakingSharedSelection = (cache, descriptor, consumer) => {
      var _a2, _b2;
      const fullModule = __mfReadSharedCache(cache, descriptor);
      if (fullModule !== void 0) return fullModule;
      return (_b2 = (_a2 = cache[__mfTreeShakingSelectionCacheKey]) == null ? void 0 : _a2[descriptor.canonical]) == null ? void 0 : _b2[consumer];
    };
    const __mfWriteTreeShakingSharedSelection = (cache, descriptor, consumer, value) => {
      const selections = __mfGetTreeShakingSelectionCache(cache);
      const byConsumer = selections[descriptor.canonical] ||= /* @__PURE__ */ Object.create(null);
      byConsumer[consumer] = value;
      return value;
    };
    const getShareScope = (scopeName) => {
      var _a2;
      return ((_a2 = remoteEntryInitOptions.shareScopeMap) == null ? void 0 : _a2[scopeName]) ?? (false ? (shared == null ? void 0 : shared[scopeName]) || {} : shared);
    };
    const getShareScopeNames = (share2) => {
      const configuredScopes = Array.isArray(share2 == null ? void 0 : share2.scope) ? share2.scope : [(share2 == null ? void 0 : share2.scope) || shareScopeName];
      if (true) return configuredScopes;
      return [.../* @__PURE__ */ new Set([...configuredScopes, ...shareScopeNames])];
    };
    const getShareScopeName = (pkg, share2) => {
      var _a2;
      for (const scopeName of getShareScopeNames(share2)) {
        if ((_a2 = getShareScope(scopeName)) == null ? void 0 : _a2[pkg]) return scopeName;
      }
      return shareScopeName;
    };
    const getShareVersions = (pkg, share2) => {
      var _a2, _b2;
      for (const scopeName of getShareScopeNames(share2)) {
        const versions = (_a2 = getShareScope(scopeName)) == null ? void 0 : _a2[pkg];
        if (versions) return versions;
      }
      return (_b2 = getShareScope(shareScopeName)) == null ? void 0 : _b2[pkg];
    };
    const federationInstances = ((_a = globalThis.__FEDERATION__) == null ? void 0 : _a.__INSTANCES__) || [];
    const initRootName = (_b = initScope.find((token) => token == null ? void 0 : token.from)) == null ? void 0 : _b.from;
    const scopeRoot = federationInstances.find(
      (instance) => {
        var _a2, _b2;
        return ((_a2 = instance == null ? void 0 : instance.options) == null ? void 0 : _a2.name) === initRootName && ((_b2 = instance == null ? void 0 : instance.shareScopeMap) == null ? void 0 : _b2["default"]) === shared;
      }
    ) || federationInstances.find(
      (instance) => {
        var _a2, _b2;
        return ((_a2 = instance == null ? void 0 : instance.options) == null ? void 0 : _a2.name) !== mfName && ((_b2 = instance == null ? void 0 : instance.shareScopeMap) == null ? void 0 : _b2["default"]) === shared;
      }
    );
    const __mfRuntimeShareScopes = /* @__PURE__ */ Object.create(null);
    const __mfCloneShareScope = (hostScope) => {
      const runtimeScope = /* @__PURE__ */ Object.create(null);
      for (const [pkg, versions] of Object.entries(hostScope || {})) {
        runtimeScope[pkg] = Object.assign(/* @__PURE__ */ Object.create(null), versions);
      }
      return runtimeScope;
    };
    const __mfKeepRegisteredShares = (scopeName, scope) => {
      var _a2, _b2;
      for (const [pkg, versions] of Object.entries(((_a2 = initRes.shareScopeMap) == null ? void 0 : _a2[scopeName]) || {})) {
        for (const [version, provider] of Object.entries(versions || {})) {
          if (!provider || provider.get === ((_b2 = usedShared[pkg]) == null ? void 0 : _b2.get)) continue;
          const target = scope[pkg] ||= {};
          if (target[version] === void 0) target[version] = provider;
        }
      }
    };
    const __mfGetRuntimeShareScope = (scopeName, hostScope) => {
      __mfKeepRegisteredShares(scopeName, hostScope);
      const isWebpackScope = !scopeRoot && Object.values(hostScope || {}).some(
        (versions) => Object.values(versions || {}).some(isWebpackProvider)
      );
      const runtimeScope = isWebpackScope ? __mfCloneShareScope(hostScope) : hostScope;
      __mfRuntimeShareScopes[scopeName] = {
        host: hostScope,
        runtime: runtimeScope,
        isWebpackScope
      };
      return runtimeScope;
    };
    const __mfRestoreForeignSharedProviders = () => {
      const webpackScopes = Object.values(__mfRuntimeShareScopes).filter(
        ({ isWebpackScope }) => isWebpackScope
      );
      if (webpackScopes.length === 0) return;
      for (const { host, runtime } of webpackScopes) {
        for (const [pkg, versions] of Object.entries(host || {})) {
          const runtimeVersions = runtime[pkg] ||= /* @__PURE__ */ Object.create(null);
          for (const [version, provider] of Object.entries(versions || {})) {
            runtimeVersions[version] = provider;
          }
        }
      }
    };
    const initialShared = /* @__PURE__ */ Object.create(null);
    for (const [pkg, versions] of Object.entries(shared)) {
      const initialVersions = initialShared[pkg] = /* @__PURE__ */ Object.create(null);
      for (const [version, provider] of Object.entries(versions)) {
        initialVersions[version] = Object.assign({}, provider);
      }
    }
    const { usedShared, usedRemotes } = await getLocalSharedImportMap();
    const __mfUsesWebpackShareScope = Object.values(initialShared).some(
      (versions) => Object.values(versions || {}).some(isWebpackProvider)
    );
    const __mfGetSharePackageName = (pkg) => {
      const parts = pkg.split("/");
      return pkg.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
    };
    const __mfGetExternalSharedProvider = (pkg, share2, versionMap, includePackage) => {
      if (typeof __mfSelectExternalSharedProvider !== "function") return void 0;
      const packageName = __mfGetSharePackageName(pkg);
      const candidates = !includePackage || packageName === pkg ? [[pkg, share2]] : [[pkg, share2], [packageName, usedShared[packageName]]];
      for (const [candidatePkg, candidateShare] of candidates) {
        if (!candidateShare) continue;
        const candidateVersionMap = versionMap ? candidatePkg === pkg ? versionMap : initialShared[candidatePkg] : initialShared[candidatePkg] ?? shared[candidatePkg];
        const provider = __mfSelectExternalSharedProvider(
          candidateVersionMap,
          candidatePkg,
          candidateShare,
          "version-first"
        );
        if (provider) return provider;
      }
      return void 0;
    };
    const __mfGetPendingExternalSharedProvider = (pkg, share2, versionMap) => {
      const provider = __mfGetExternalSharedProvider(pkg, share2, versionMap, true);
      return provider && isWebpackProvider(provider) && !provider.lib && !provider.loaded ? provider : void 0;
    };
    var initToken = initTokens[shareScopeName];
    if (!initToken)
      initToken = initTokens[shareScopeName] = { from: mfName };
    if (initScope.indexOf(initToken) >= 0) return;
    initScope.push(initToken);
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
    const __browserPlugins = [];
    const __ssrPlugins = typeof globalThis.window === "undefined" ? await Promise.all([]) : [];
    const __mfRuntimeShareLoadIdKey = "__mf_vite_runtime_share_load_id__";
    let __mfRuntimeShareLoadId = 0;
    const __mfRuntimeShareSelections = /* @__PURE__ */ new Map();
    const __mfRuntimeShareLifecycles = /* @__PURE__ */ new Map();
    const initRes = init$1({
      name: mfName,
      remotes: usedRemotes,
      shared: usedShared,
      plugins: [__mfSharePinLifecyclePlugin(), __mfRealNameSnapshotPlugin(), ...__browserPlugins, ...__ssrPlugins],
      shareStrategy: "version-first"
    });
    initRes.initShareScopeMap(
      "default",
      __mfGetRuntimeShareScope("default", shared)
    );
    const runtimeResolveShareHook = initRes.sharedHandler.hooks.lifecycle.resolveShare;
    if (!initRes.__mfKeepAdoptedProviders) {
      initRes.__mfKeepAdoptedProviders = true;
      (_g = (_f = (_e = (_d = (_c = initRes.sharedHandler) == null ? void 0 : _c.hooks) == null ? void 0 : _d.lifecycle) == null ? void 0 : _e.afterRegisterShare) == null ? void 0 : _f.on) == null ? void 0 : _g.call(_f, (args) => {
        var _a2, _b2, _c2, _d2, _e2;
        const { shared: shared2, previousShared, registeredShared } = args || {};
        const versions = (_b2 = (_a2 = initRes.shareScopeMap) == null ? void 0 : _a2[args.scope]) == null ? void 0 : _b2[args.pkgName];
        if (!shared2 || !versions) return;
        if (((_c2 = shared2.shareConfig) == null ? void 0 : _c2.import) !== false) {
          if (registeredShared !== shared2 && ((_d2 = registeredShared == null ? void 0 : registeredShared.shareConfig) == null ? void 0 : _d2.import) === false && !registeredShared.loaded && versions[shared2.version] === registeredShared) versions[shared2.version] = shared2;
          return;
        }
        if (registeredShared !== shared2 || !previousShared || ((_e2 = previousShared.shareConfig) == null ? void 0 : _e2.import) === false) return;
        if (versions[shared2.version] === shared2) versions[shared2.version] = previousShared;
      });
    }
    const __mfRuntimeProviderOrigins = /* @__PURE__ */ new WeakMap();
    runtimeResolveShareHook.on((args) => {
      var _a2;
      const loadId = (_a2 = args.shareInfo) == null ? void 0 : _a2[__mfRuntimeShareLoadIdKey];
      const resolver = args.resolver;
      if (typeof resolver !== "function") return args;
      const instrumentedResolver = (...resolverArgs) => {
        var _a3, _b2, _c2, _d2, _e2;
        let resolved = resolver(...resolverArgs);
        if (((_b2 = (_a3 = resolved == null ? void 0 : resolved.shared) == null ? void 0 : _a3.shareConfig) == null ? void 0 : _b2.import) === false && typeof __mfSelectSharedProvider === "function" && usedShared[args.pkgName]) {
          const provider = __mfSelectSharedProvider(
            (_d2 = (_c2 = args.shareScopeMap) == null ? void 0 : _c2[args.scope]) == null ? void 0 : _d2[args.pkgName],
            args.pkgName,
            usedShared[args.pkgName],
            "version-first"
          );
          if (provider && ((_e2 = provider.shareConfig) == null ? void 0 : _e2.import) !== false) {
            resolved = { shared: provider, useTreesShaking: resolved.useTreesShaking };
          }
        }
        const selectedProvider = resolved == null ? void 0 : resolved.shared;
        if (selectedProvider && (typeof selectedProvider === "object" || typeof selectedProvider === "function") && !__mfRuntimeProviderOrigins.has(selectedProvider)) {
          __mfRuntimeProviderOrigins.set(selectedProvider, { from: selectedProvider.from });
        }
        if (loadId !== void 0 && selectedProvider) {
          __mfRuntimeShareSelections.set(loadId, selectedProvider);
        }
        return resolved;
      };
      args.resolver = instrumentedResolver;
      return args;
    });
    const __mfPinSharedProvider = (versionMap, version, currentProvider, provider) => {
      if (!versionMap || versionMap[version] !== currentProvider) return void 0;
      const pinnedProvider = Object.assign({}, provider, {
        version: provider.version ?? version,
        scope: provider.scope ?? (currentProvider == null ? void 0 : currentProvider.scope) ?? ["default"],
        strategy: "loaded-first"
      });
      const providerFrom = provider.from;
      versionMap[version] = pinnedProvider;
      const isCurrentProviderActive = () => currentProvider === void 0 ? versionMap[version] === void 0 : versionMap[version] === currentProvider;
      return {
        provider: pinnedProvider,
        reveal() {
          if (versionMap[version] !== pinnedProvider) return false;
          if (currentProvider === void 0) delete versionMap[version];
          else versionMap[version] = currentProvider;
          return true;
        },
        reapply() {
          if (!isCurrentProviderActive()) return false;
          versionMap[version] = pinnedProvider;
          return true;
        },
        release(loaded, selected = true) {
          provider.from = providerFrom;
          if (versionMap[version] !== pinnedProvider) {
            return !selected && isCurrentProviderActive();
          }
          if (!selected) {
            if (currentProvider === void 0) delete versionMap[version];
            else versionMap[version] = currentProvider;
            return true;
          }
          if (!loaded) {
            if (currentProvider === void 0) delete versionMap[version];
            else versionMap[version] = currentProvider;
            return false;
          }
          pinnedProvider.from = providerFrom;
          if (loaded && pinnedProvider.lib) pinnedProvider.loaded = true;
          if (provider.strategy === void 0) delete pinnedProvider.strategy;
          else pinnedProvider.strategy = provider.strategy;
          return true;
        }
      };
    };
    const __mfSnapshotSharedProviders = (versionMap) => Object.entries(versionMap || {}).map(([version, provider]) => ({
      provider,
      version,
      from: provider.from,
      registered: true
    }));
    const __mfMatchLoadedSharedProvider = (providerSelections, factory) => {
      if (factory === void 0) return void 0;
      let match;
      for (const selection of providerSelections) {
        const provider = selection.provider;
        const directProvider = provider.treeShaking || provider;
        if (selection.loadedFactory !== factory && provider.lib !== factory && directProvider.lib !== factory) continue;
        if (match) return void 0;
        match = selection;
      }
      return match;
    };
    const __mfLoadRuntimeShare = async (pkg, shareConfig, pinned) => {
      const loadId = ++__mfRuntimeShareLoadId;
      __mfRuntimeShareLifecycles.set(loadId, {
        pinned
      });
      try {
        const factory = await initRes.loadShare(pkg, {
          customShareInfo: {
            shareConfig,
            [__mfRuntimeShareLoadIdKey]: loadId
          }
        });
        return {
          factory: factory === false ? void 0 : factory,
          selectedProvider: __mfRuntimeShareSelections.get(loadId)
        };
      } finally {
        __mfRuntimeShareSelections.delete(loadId);
        __mfRuntimeShareLifecycles.delete(loadId);
      }
    };
    const __mfLoadPinnedRuntimeShare = async (pkg, shareConfig, versionMap, version, currentProvider, provider, providerRegistered = true) => {
      const providerFrom = provider.from;
      const pinned = __mfPinSharedProvider(
        versionMap,
        version,
        currentProvider,
        provider
      );
      if (!pinned) return void 0;
      let runtimeLoad;
      try {
        runtimeLoad = await __mfLoadRuntimeShare(pkg, shareConfig, pinned);
      } catch (error) {
        pinned.release(false);
        throw error;
      }
      const factory = runtimeLoad == null ? void 0 : runtimeLoad.factory;
      if (factory === void 0) {
        pinned.release(false);
        return void 0;
      }
      const providerSelections = __mfSnapshotSharedProviders(versionMap);
      const directPinnedProvider = pinned.provider.treeShaking || pinned.provider;
      const pinnedMatchesFactory = pinned.provider.lib === factory || directPinnedProvider.lib === factory;
      if (!providerRegistered && pinnedMatchesFactory) {
        const pinnedSelectionIndex = providerSelections.findIndex(
          (selection2) => selection2.provider === pinned.provider
        );
        if (pinnedSelectionIndex !== -1) providerSelections.splice(pinnedSelectionIndex, 1);
      }
      if (!providerRegistered && !providerSelections.some((selection2) => selection2.provider === provider)) {
        providerSelections.push({
          provider,
          version,
          from: providerFrom,
          registered: false,
          loadedFactory: pinnedMatchesFactory ? factory : void 0
        });
      }
      const runtimeSelectedProvider = !providerRegistered && runtimeLoad.selectedProvider === pinned.provider && pinnedMatchesFactory ? provider : runtimeLoad.selectedProvider;
      if (runtimeSelectedProvider && !providerSelections.some((selection2) => selection2.provider === runtimeSelectedProvider)) {
        const runtimeProviderOrigin2 = __mfRuntimeProviderOrigins.get(runtimeSelectedProvider);
        const selectedVersion = typeof runtimeSelectedProvider.version === "string" && runtimeSelectedProvider.version ? runtimeSelectedProvider.version : version;
        providerSelections.push({
          provider: runtimeSelectedProvider,
          version: selectedVersion,
          from: runtimeProviderOrigin2 ? runtimeProviderOrigin2.from : runtimeSelectedProvider.from,
          registered: (versionMap == null ? void 0 : versionMap[selectedVersion]) === runtimeSelectedProvider,
          loadedFactory: factory
        });
      }
      const selection = providerSelections.find(
        (candidate) => candidate.provider === runtimeSelectedProvider
      ) ?? __mfMatchLoadedSharedProvider(providerSelections, factory);
      const providerStayedActive = pinned.release(
        true,
        (selection == null ? void 0 : selection.provider) === pinned.provider
      );
      if (!providerStayedActive || !selection) return void 0;
      const runtimeProviderOrigin = __mfRuntimeProviderOrigins.get(selection.provider);
      selection.from = selection.provider === provider ? providerFrom : runtimeProviderOrigin ? runtimeProviderOrigin.from : selection.provider.from;
      if (runtimeProviderOrigin) selection.provider.from = runtimeProviderOrigin.from;
      const mod = typeof factory === "function" ? factory() : factory;
      const resolved = await Promise.resolve(mod);
      if (selection.registered && (versionMap == null ? void 0 : versionMap[selection.version]) !== selection.provider) return void 0;
      return { provider: selection.provider, selection, resolved };
    };
    const bridgedProviders = /* @__PURE__ */ new Set();
    const bridgeSelections = /* @__PURE__ */ new Map();
    const __mfBridgeMaterializedProvider = async (pkg, usedShare, versionMap) => {
      var _a2, _b2, _c2;
      const singleton = Boolean((_a2 = usedShare.shareConfig) == null ? void 0 : _a2.singleton);
      if (singleton && true) return;
      if (usedShare.canLiveRebind === false) return;
      try {
        const provider = __mfSelectExternalSharedProvider(
          versionMap,
          pkg,
          usedShare,
          "version-first"
        );
        const providerEntry = __mfFindSharedProviderEntry(versionMap, provider);
        if (!providerEntry) return;
        if (((_b2 = usedShare.shareConfig) == null ? void 0 : _b2.import) === false && __mfMatchesSharedProvider(provider, usedShare)) return;
        if (((_c2 = provider == null ? void 0 : provider.shareConfig) == null ? void 0 : _c2.import) === false) return;
        const { version } = providerEntry;
        if (!singleton && version !== usedShare.version) return;
        if (!provider.lib && !provider.loading && !(provider.loaded && typeof provider.get === "function")) return;
        const usedCacheDescriptor = __mfGetSharedCacheDescriptor(
          pkg,
          singleton,
          usedShare.version,
          usedShare.scope
        );
        if (__mfReadSharedCache(__mfModuleCache.share, usedCacheDescriptor) !== void 0) return;
        const liveVersionMap = shared[pkg];
        const liveProvider = liveVersionMap == null ? void 0 : liveVersionMap[version];
        if (providerEntry.registered && !__mfMatchesSharedProvider(liveProvider, provider)) return;
        let loadedShare;
        let directFactory = provider.lib;
        if (!directFactory && isWebpackProvider(provider)) return;
        if (!directFactory && provider.loading) directFactory = await provider.loading;
        if (!directFactory && provider.loaded && typeof provider.get === "function") {
          directFactory = await provider.get();
        }
        if (!directFactory) return;
        const directModule = typeof directFactory === "function" ? directFactory() : directFactory;
        const directResolved = await Promise.resolve(directModule);
        const directProvider = providerEntry.registered ? liveProvider : provider;
        loadedShare = {
          provider: directProvider,
          selection: {
            provider: directProvider,
            version,
            from: provider.from,
            registered: providerEntry.registered
          },
          resolved: directResolved
        };
        const actualProvider = loadedShare == null ? void 0 : loadedShare.provider;
        const actualSelection = loadedShare == null ? void 0 : loadedShare.selection;
        if (!actualSelection) return;
        const resolved = loadedShare == null ? void 0 : loadedShare.resolved;
        if (resolved === void 0) return;
        if (__mfReadSharedCache(__mfModuleCache.share, usedCacheDescriptor) !== void 0) return;
        if (actualSelection.registered && (liveVersionMap == null ? void 0 : liveVersionMap[actualSelection.version]) !== actualProvider) return;
        __mfWriteSharedCache(
          __mfModuleCache.share,
          usedCacheDescriptor,
          __mfNormalizeRuntimeShare(resolved),
          actualSelection.from
        );
        bridgedProviders.add(actualProvider);
      } catch (e) {
        console.error('[Module Federation] Failed to bridge materialized shared module "' + pkg + '"', e);
      }
    };
    const __mfBridgeExternalSharedProvider = async (pkg, usedShare, versionMap, passedVersionMap, expectedSelection) => {
      var _a2, _b2, _c2, _d2;
      try {
        const usedCacheDescriptor = __mfGetSharedCacheDescriptor(pkg, (_a2 = usedShare.shareConfig) == null ? void 0 : _a2.singleton, usedShare.version, usedShare.scope);
        const cachedShare = __mfReadSharedCache(__mfModuleCache.share, usedCacheDescriptor);
        const cachedShareOwner = __mfReadSharedCacheOwner(__mfModuleCache.share, usedCacheDescriptor);
        const selectedExternalProvider = __mfSelectExternalSharedProvider(
          versionMap,
          pkg,
          usedShare,
          "version-first"
        );
        const selectedRuntimeProvider = selectedExternalProvider || __mfSelectSharedProvider(versionMap, pkg, usedShare, "version-first") || usedShare;
        const providerEntry = __mfFindSharedProviderEntry(versionMap, selectedRuntimeProvider);
        if (!providerEntry) return;
        const selectedLocalProvider = __mfMatchesSharedProvider(selectedRuntimeProvider, usedShare);
        const { version } = providerEntry;
        if (!((_b2 = usedShare.shareConfig) == null ? void 0 : _b2.singleton) && version !== usedShare.version) return;
        const passedProvider = passedVersionMap == null ? void 0 : passedVersionMap[version];
        const resolvedExternalProvider = __mfResolveExternalSharedProvider(
          federationInstances,
          scopeRoot,
          shared,
          "default",
          pkg,
          providerEntry,
          selectedExternalProvider,
          passedProvider,
          "version-first"
        );
        if (!resolvedExternalProvider && !selectedLocalProvider) return;
        const { provider, scopeRootProvider } = resolvedExternalProvider || {
          provider: selectedRuntimeProvider,
          scopeRootProvider: void 0
        };
        if (usedShare.canLiveRebind === false) return;
        if (((_c2 = usedShare.shareConfig) == null ? void 0 : _c2.import) === false && __mfMatchesSharedProvider(provider, usedShare)) return;
        if (((_d2 = provider == null ? void 0 : provider.shareConfig) == null ? void 0 : _d2.import) === false) return;
        if (cachedShare !== void 0 && cachedShareOwner !== mfName) return;
        const liveVersionMap = shared[pkg];
        const liveProvider = liveVersionMap == null ? void 0 : liveVersionMap[version];
        if (providerEntry.registered && !scopeRootProvider && !__mfMatchesSharedProvider(liveProvider, provider)) return;
        const loadedShare = await __mfLoadPinnedRuntimeShare(
          pkg,
          usedShare.shareConfig,
          liveVersionMap,
          version,
          liveProvider,
          provider,
          providerEntry.registered && !selectedLocalProvider
        );
        const actualProvider = loadedShare == null ? void 0 : loadedShare.provider;
        const actualSelection = loadedShare == null ? void 0 : loadedShare.selection;
        if (!actualSelection) return;
        if (expectedSelection) {
          if (expectedSelection.version !== actualSelection.version || !__mfMatchesSharedProvider({ from: actualSelection.from }, expectedSelection.provider)) return;
        }
        if (bridgedProviders.has(actualProvider)) return;
        const resolved = loadedShare == null ? void 0 : loadedShare.resolved;
        if (resolved === void 0) return;
        const latestCachedShare = __mfReadSharedCache(__mfModuleCache.share, usedCacheDescriptor);
        const latestCachedShareOwner = __mfReadSharedCacheOwner(__mfModuleCache.share, usedCacheDescriptor);
        if (latestCachedShare !== void 0 && latestCachedShareOwner !== mfName) return;
        if (actualSelection.registered && (liveVersionMap == null ? void 0 : liveVersionMap[actualSelection.version]) !== actualProvider) return;
        if (!expectedSelection && !__mfMatchesSharedProvider(actualProvider, usedShare)) {
          bridgeSelections.set(pkg, {
            version: actualSelection.version,
            provider: { from: actualSelection.from }
          });
        }
        bridgedProviders.add(actualProvider);
        const normalized = __mfNormalizeRuntimeShare(resolved);
        __mfWriteSharedCache(
          __mfModuleCache.share,
          usedCacheDescriptor,
          normalized,
          actualSelection.from
        );
      } catch (e) {
        console.error('[Module Federation] Failed to bridge external shared module "' + pkg + '"', e);
      }
    };
    for (const batch of __mfMaterializedShareBatches) await Promise.all(batch.map(async (pkg) => {
      const usedShare = usedShared[pkg];
      if (!usedShare || usedShare.materialize === false || usedShare.treeShaking) return;
      await __mfBridgeMaterializedProvider(pkg, usedShare, initialShared[pkg]);
    }));
    for (const [pkg, share2] of Object.entries(usedShared)) {
      if (share2.treeShaking) continue;
      const cacheDescriptor = __mfGetSharedCacheDescriptor(pkg, (_h = share2.shareConfig) == null ? void 0 : _h.singleton, share2.version, share2.scope);
      if (__mfReadSharedCache(__mfModuleCache.share, cacheDescriptor) !== void 0) continue;
      const singletonCacheDescriptor = __mfGetSharedCacheDescriptor(pkg, true, share2.version, share2.scope);
      const singletonModule = __mfReadSharedCache(__mfModuleCache.share, singletonCacheDescriptor);
      if (singletonModule !== void 0) {
        __mfWriteSharedCache(
          __mfModuleCache.share,
          cacheDescriptor,
          singletonModule,
          __mfReadSharedCacheOwner(__mfModuleCache.share, singletonCacheDescriptor)
        );
      }
    }
    const __mfSeedOrder = ["react", "react/jsx-runtime", "react-dom", "react-dom/client"];
    const __mfVersionFirstDeferredSeeds = /* @__PURE__ */ new Set([]);
    const __mfSeedBatches = [["react"], ["react/jsx-runtime", "react-dom"], ["react-dom/client"]];
    const __mfSeedIndex = new Map(__mfSeedOrder.map((pkg, index) => [pkg, index]));
    const __mfSeedPrerequisites = { "1": [0], "2": [0], "3": [0, 2] };
    const __mfSeedKeys = __mfSeedOrder.filter((pkg) => {
      var _a2;
      return usedShared[pkg] && (usedShared[pkg].materialize !== false || ((_a2 = usedShared[pkg].shareConfig) == null ? void 0 : _a2.import) === false && !usedShared[pkg].lazy);
    });
    __mfModuleCache.providerInit ||= /* @__PURE__ */ new Map();
    const __mfInitializeProviderOnce = (key, initialize) => {
      const existing = __mfModuleCache.providerInit.get(key);
      if (existing) return existing;
      const pending = Promise.resolve().then(initialize);
      __mfModuleCache.providerInit.set(key, pending);
      pending.catch(() => __mfModuleCache.providerInit.delete(key));
      return pending;
    };
    var __mfSeedLocalShared = async (seedKeys) => {
      const requested = new Set(seedKeys);
      const skipped = /* @__PURE__ */ new Set();
      for (const batch of __mfSeedBatches) await Promise.all(batch.filter((pkg) => requested.has(pkg)).map(async (pkg) => {
        var _a2, _b2, _c2, _d2, _e2, _f2;
        const share2 = usedShared[pkg];
        const seedIndex = __mfSeedIndex.get(pkg);
        if ((__mfSeedPrerequisites[seedIndex] || []).some((dependency) => skipped.has(dependency))) {
          skipped.add(seedIndex);
          return;
        }
        const cacheDescriptor = __mfGetSharedCacheDescriptor(pkg, (_a2 = share2.shareConfig) == null ? void 0 : _a2.singleton, share2.version, share2.scope);
        if (((_b2 = share2.shareConfig) == null ? void 0 : _b2.import) === false || Boolean(share2.treeShaking) || __mfReadSharedCache(__mfModuleCache.share, cacheDescriptor) !== void 0) {
          return;
        }
        const singletonCacheDescriptor = __mfGetSharedCacheDescriptor(pkg, true, share2.version, share2.scope);
        const singletonModule = __mfReadSharedCache(__mfModuleCache.share, singletonCacheDescriptor);
        if (singletonModule !== void 0) {
          __mfWriteSharedCache(
            __mfModuleCache.share,
            cacheDescriptor,
            singletonModule,
            __mfReadSharedCacheOwner(__mfModuleCache.share, singletonCacheDescriptor)
          );
          return;
        }
        const externalProvider = typeof __mfGetExternalSharedProvider === "function" ? __mfGetExternalSharedProvider(pkg, share2) : void 0;
        if (externalProvider) {
          let externalFactory = externalProvider.lib;
          if (!externalFactory && externalProvider.loading) externalFactory = await externalProvider.loading;
          if (!externalFactory && externalProvider.loaded && typeof externalProvider.get === "function") {
            externalFactory = await externalProvider.get();
          }
          if (externalFactory) {
            const externalModule = typeof externalFactory === "function" ? externalFactory() : externalFactory;
            const externalResolved = await Promise.resolve(externalModule);
            const __mfNormalizeRuntimeShare3 = (mod) => {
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
            __mfWriteSharedCache(
              __mfModuleCache.share,
              cacheDescriptor,
              __mfNormalizeRuntimeShare3(externalResolved),
              externalProvider.from
            );
            return;
          }
          if (!((_c2 = share2.shareConfig) == null ? void 0 : _c2.singleton) && typeof externalProvider.version === "string") {
            const externalCached = __mfReadSharedCache(
              __mfModuleCache.share,
              __mfGetSharedCacheDescriptor(pkg, false, externalProvider.version, share2.scope)
            );
            if (externalCached !== void 0) {
              __mfWriteSharedCache(__mfModuleCache.share, cacheDescriptor, externalCached, externalProvider.from);
              return;
            }
          }
          if (typeof isWebpackProvider === "function" && isWebpackProvider(externalProvider) && (((_d2 = share2.shareConfig) == null ? void 0 : _d2.singleton) || ((_e2 = __mfFindSharedProviderEntry(initialShared[pkg], externalProvider)) == null ? void 0 : _e2.version) === share2.version)) {
            skipped.add(seedIndex);
            return;
          }
        }
        const providerKey = cacheDescriptor.canonical;
        const resolved = await __mfInitializeProviderOnce(providerKey, async () => {
          const factory = await share2.get();
          const mod = typeof factory === "function" ? factory() : factory;
          return Promise.resolve(mod);
        });
        for (const provider of ((_f2 = initRes.options.shared) == null ? void 0 : _f2[pkg]) || []) {
          if (provider.get === share2.get) provider.eager = true;
        }
        const __mfNormalizeRuntimeShare2 = (mod) => {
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
        const normalizedModule = __mfNormalizeRuntimeShare2(resolved);
        const exportModule = normalizedModule === resolved ? { ...resolved } : normalizedModule;
        if (exportModule.__esModule !== true) Object.defineProperty(exportModule, "__esModule", {
          value: true,
          enumerable: false
        });
        if (__mfReadSharedCache(__mfModuleCache.share, cacheDescriptor) !== void 0) return;
        __mfWriteSharedCache(__mfModuleCache.share, cacheDescriptor, exportModule, mfName);
      }));
    };
    const __mfIsRuntimeOnlySharePending = (pkg) => {
      var _a2, _b2;
      const share2 = usedShared[pkg];
      if (!share2.treeShaking && ((_a2 = share2.shareConfig) == null ? void 0 : _a2.import) !== false) return false;
      const cacheDescriptor = __mfGetSharedCacheDescriptor(
        pkg,
        (_b2 = share2.shareConfig) == null ? void 0 : _b2.singleton,
        share2.version,
        share2.scope
      );
      return share2.treeShaking ? __mfReadTreeShakingSharedSelection(
        __mfModuleCache.share,
        cacheDescriptor,
        mfName
      ) === void 0 && __mfReadSharedCache(__mfModuleCache.share, cacheDescriptor) === void 0 : __mfReadSharedCache(__mfModuleCache.share, cacheDescriptor) === void 0;
    };
    const __mfNeedsPreInitSeedBarrier = (pkg) => {
      var _a2, _b2, _c2;
      const share2 = usedShared[pkg];
      const cacheDescriptor = __mfGetSharedCacheDescriptor(
        pkg,
        (_a2 = share2.shareConfig) == null ? void 0 : _a2.singleton,
        share2.version,
        share2.scope
      );
      const cachedShare = share2.treeShaking ? __mfReadTreeShakingSharedSelection(
        __mfModuleCache.share,
        cacheDescriptor,
        mfName
      ) ?? __mfReadSharedCache(__mfModuleCache.share, cacheDescriptor) : __mfReadSharedCache(__mfModuleCache.share, cacheDescriptor);
      if (cachedShare !== void 0) return false;
      if (share2.treeShaking || ((_b2 = share2.shareConfig) == null ? void 0 : _b2.import) === false) return true;
      if (__mfVersionFirstDeferredSeeds.has(pkg) && ((_c2 = share2.shareConfig) == null ? void 0 : _c2.singleton)) return true;
      if (typeof __mfSelectExternalSharedProvider !== "function") return false;
      return Boolean(__mfSelectExternalSharedProvider(
        initialShared[pkg],
        pkg,
        share2,
        "version-first"
      ));
    };
    const __mfExpandBlockedSeedKeys = (blocked) => {
      let changed = true;
      while (changed) {
        changed = false;
        for (const pkg of __mfSeedKeys) {
          const seedIndex = __mfSeedIndex.get(pkg);
          if (blocked.has(seedIndex)) continue;
          if ((__mfSeedPrerequisites[seedIndex] || []).some((dependency) => blocked.has(dependency))) {
            blocked.add(seedIndex);
            changed = true;
          }
        }
      }
      return blocked;
    };
    const __mfPreInitBlockedSeedKeys = __mfExpandBlockedSeedKeys(new Set(
      __mfSeedKeys.filter(__mfNeedsPreInitSeedBarrier).map((pkg) => __mfSeedIndex.get(pkg))
    ));
    const __mfImmediateSeedKeys = __mfSeedKeys.filter(
      (pkg) => !__mfPreInitBlockedSeedKeys.has(__mfSeedIndex.get(pkg))
    );
    var __mfDeferredSeedKeys = __mfSeedKeys.filter(
      (pkg) => __mfPreInitBlockedSeedKeys.has(__mfSeedIndex.get(pkg))
    );
    await __mfSeedLocalShared(__mfImmediateSeedKeys).catch(__mfRejectInit);
    try {
      await retrySharedInit(async () => {
        await Promise.all(await initRes.initializeSharing("default", {
          strategy: "version-first",
          from: "build",
          initScope
        }));
      });
    } catch (e) {
      console.error("[Module Federation]", e);
    }
    __mfRestoreForeignSharedProviders();
    const __mfBridgeSharedProviders = async () => {
      for (const batch of __mfMaterializedShareBatches) await Promise.all(batch.map(async (pkg) => {
        const usedShare = usedShared[pkg];
        if (!usedShare || usedShare.materialize === false || usedShare.treeShaking) return;
        await __mfBridgeExternalSharedProvider(
          pkg,
          usedShare,
          shared[pkg],
          initialShared[pkg],
          void 0
        );
      }));
    };
    if (__mfUsesWebpackShareScope) {
      __mfLateBridgeShared = __mfBridgeSharedProviders;
    } else {
      await __mfBridgeSharedProviders();
    }
    try {
      const allInstances = (_i = globalThis.__FEDERATION__) == null ? void 0 : _i.__SHARE__;
      const globalVersionsByPackage = /* @__PURE__ */ Object.create(null);
      if (allInstances) {
        for (const [, scopes] of Object.entries(allInstances)) {
          for (const scopeName of shareScopeNames) {
            const scopeShare = scopes == null ? void 0 : scopes[scopeName];
            if (!scopeShare) continue;
            for (const [pkg, versionMap] of Object.entries(scopeShare)) {
              const usedShare = usedShared == null ? void 0 : usedShared[pkg];
              const passedVersions = initialShared[pkg];
              const bridgeSelection = bridgeSelections.get(pkg);
              if (!usedShare) continue;
              if (!passedVersions) continue;
              if (!bridgeSelection) continue;
              if (usedShare.treeShaking) continue;
              const globalVersions = globalVersionsByPackage[pkg] || (globalVersionsByPackage[pkg] = /* @__PURE__ */ Object.create(null));
              for (const [version, provider] of Object.entries(versionMap)) {
                if (!provider.lib) continue;
                if (bridgeSelection.version !== version) continue;
                if (!__mfMatchesSharedProvider(provider, bridgeSelection.provider)) continue;
                const passedProvider = passedVersions[version];
                const matchesPassedProvider = provider === passedProvider || (passedProvider == null ? void 0 : passedProvider.from) && provider.from === passedProvider.from;
                if (!matchesPassedProvider) continue;
                if (provider === usedShare || usedShare.from && provider.from === usedShare.from) continue;
                if (globalVersions[version] === void 0) globalVersions[version] = provider;
              }
            }
          }
        }
      }
      for (const batch of __mfMaterializedShareBatches) await Promise.all(batch.map(async (pkg) => {
        const versionMap = globalVersionsByPackage[pkg];
        if (!versionMap) return;
        await __mfBridgeExternalSharedProvider(
          pkg,
          usedShared[pkg],
          versionMap,
          initialShared[pkg],
          bridgeSelections.get(pkg)
        );
      }));
    } catch (e) {
      console.error("[Module Federation] Failed to bridge external shared modules", e);
    }
    const __mfResolveTreeShakingShared = async () => {
    };
    const __mfResolveImportFalseShared = async (pkg, share2) => {
      var _a2, _b2;
      const cacheDescriptor = __mfGetSharedCacheDescriptor(pkg, (_a2 = share2.shareConfig) == null ? void 0 : _a2.singleton, share2.version, share2.scope);
      const cachedShare = share2.treeShaking ? __mfReadTreeShakingSharedSelection(__mfModuleCache.share, cacheDescriptor, mfName) : __mfReadSharedCache(__mfModuleCache.share, cacheDescriptor);
      if (((_b2 = share2.shareConfig) == null ? void 0 : _b2.import) !== false || cachedShare !== void 0) return;
      if (__mfGetPendingExternalSharedProvider(pkg, share2, initialShared[pkg])) return;
      const __mfNormalizeRuntimeShare2 = (mod) => {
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
      const versionMap = shared == null ? void 0 : shared[pkg];
      const provider = __mfSelectSharedProvider(
        versionMap,
        pkg,
        share2,
        "version-first"
      ) || share2;
      const providerEntry = __mfFindSharedProviderEntry(versionMap, provider);
      if (!providerEntry) return;
      const __mfIsOwnStub = (candidate) => {
        var _a3;
        return candidate === share2 || ((_a3 = candidate == null ? void 0 : candidate.shareConfig) == null ? void 0 : _a3.import) === false;
      };
      if (__mfIsOwnStub(provider)) return;
      const { version } = providerEntry;
      const currentProvider = versionMap == null ? void 0 : versionMap[version];
      const loadedShare = await __mfLoadPinnedRuntimeShare(
        pkg,
        share2.shareConfig,
        versionMap,
        version,
        currentProvider,
        provider,
        providerEntry.registered
      );
      const providerSelection = loadedShare == null ? void 0 : loadedShare.selection;
      const actualProvider = loadedShare == null ? void 0 : loadedShare.provider;
      const resolved = loadedShare == null ? void 0 : loadedShare.resolved;
      if (!providerSelection) return;
      if (__mfIsOwnStub(actualProvider)) return;
      if (resolved === void 0) return;
      const latestCachedShare = share2.treeShaking ? __mfReadTreeShakingSharedSelection(__mfModuleCache.share, cacheDescriptor, mfName) : __mfReadSharedCache(__mfModuleCache.share, cacheDescriptor);
      if (latestCachedShare !== void 0) return;
      if (providerSelection.registered && (versionMap == null ? void 0 : versionMap[providerSelection.version]) !== actualProvider) return;
      const normalizedShared = __mfNormalizeRuntimeShare2(resolved);
      if (share2.treeShaking) {
        const providedExports = share2.treeShaking.providedExports ?? share2.treeShaking.usedExports ?? [];
        __mfWriteTreeShakingSharedCache(
          __mfModuleCache.share,
          cacheDescriptor,
          providedExports,
          normalizedShared
        );
        __mfWriteTreeShakingSharedSelection(
          __mfModuleCache.share,
          cacheDescriptor,
          mfName,
          normalizedShared
        );
      } else {
        __mfWriteSharedCache(
          __mfModuleCache.share,
          cacheDescriptor,
          normalizedShared,
          providerSelection.from
        );
      }
    };
    const __mfReadyDeferredSeedKeys = [];
    const __mfBlockedSeedKeys = /* @__PURE__ */ new Set();
    for (const pkg of __mfDeferredSeedKeys) {
      const share2 = usedShared[pkg];
      const seedIndex = __mfSeedIndex.get(pkg);
      if (__mfIsRuntimeOnlySharePending(pkg)) {
        try {
          if (share2.treeShaking) {
            await __mfResolveTreeShakingShared(pkg, share2);
          } else if (((_j = share2.shareConfig) == null ? void 0 : _j.import) === false) {
            await __mfResolveImportFalseShared(pkg, share2);
          }
        } catch (err) {
          console.error(
            `[Module Federation] Failed to resolve runtime-only shared module "${pkg}"`,
            err
          );
        }
      }
      if (__mfIsRuntimeOnlySharePending(pkg)) {
        __mfBlockedSeedKeys.add(seedIndex);
      }
    }
    __mfExpandBlockedSeedKeys(__mfBlockedSeedKeys);
    __mfReadyDeferredSeedKeys.push(...__mfDeferredSeedKeys.filter(
      (pkg) => !__mfBlockedSeedKeys.has(__mfSeedIndex.get(pkg))
    ));
    await __mfSeedLocalShared(__mfReadyDeferredSeedKeys).catch(__mfRejectInit);
    const __mfLazyShareLoads = /* @__PURE__ */ new Map();
    __mfResolveState.loadLazyShares = async (names) => {
      const requested = new Set(names);
      for (const batch of __mfMaterializedShareBatches) await Promise.all(batch.filter((pkg) => requested.has(pkg)).map((pkg) => {
        const share2 = usedShared[pkg];
        if (!share2 || !share2.lazy || !__mfIsRuntimeOnlySharePending(pkg)) return;
        let load = __mfLazyShareLoads.get(pkg);
        if (!load) {
          load = __mfBridgeExternalSharedProvider(
            pkg,
            share2,
            shared[pkg],
            initialShared[pkg],
            void 0
          ).then(() => __mfIsRuntimeOnlySharePending(pkg) ? __mfResolveImportFalseShared(pkg, share2) : void 0);
          load.catch(() => __mfLazyShareLoads.delete(pkg));
          __mfLazyShareLoads.set(pkg, load);
        }
        return load;
      }));
    };
    initResolve(initRes);
    return initRes;
  } finally {
    if (--__mfInitsInFlight === 0) __mfSettleInits();
  }
}
async function getExposes(moduleName) {
  if (__mfInitsInFlight) await __mfInitsSettled;
  const exposesMap = await getExposesMap();
  if (!(moduleName in exposesMap)) throw new Error(`[Module Federation] Module ${moduleName} does not exist in container.`);
  if (__mfLateBridgeShared) await __mfLateBridgeShared();
  if (__mfModuleCache.pendingShareLoads) {
    await Promise.all(__mfModuleCache.pendingShareLoads);
  }
  const res = await exposesMap[moduleName]();
  if (__mfModuleCache.pendingShareLoads) {
    await Promise.all(__mfModuleCache.pendingShareLoads);
  }
  return () => res;
}
export {
  getExposes as get,
  init
};
