import { _ as __vitePreload } from "./vite-preload-helper-CYor9y28.js";
import { s as share } from "./helpers-CSwSbspA.js";
import "./index-In8fTZKM.js";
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
let hostInitPromise;
async function initHost() {
  if (!hostInitPromise) {
    hostInitPromise = (async () => {
      var _a, _b, _c, _d;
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
        cache[__mfSharedCacheOwnersKey];
        {
          __mfGetSharedCacheOwners(cache)[descriptor.canonical] = owner;
        }
        const listeners = (_a2 = cache[__mfSharedCacheListenersKey]) == null ? void 0 : _a2[descriptor.canonical];
        if (listeners) {
          for (const listener of listeners) listener(value);
        }
        return value;
      };
      const remoteEntry = await __vitePreload(() => import("../remoteEntry.js"), true ? [] : void 0);
      const runtime = await remoteEntry.init();
      const { usedShared } = await __vitePreload(async () => {
        const { usedShared: usedShared2 } = await import("./_virtual_mf-localSharedImportMap___mfe_internal__znode__mf_owner__1-CsFiMh2m.js");
        return { usedShared: usedShared2 };
      }, true ? [] : void 0);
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
      const __mfHasAlternativeSharedVersion = (pkg, share2) => __mfGetShareScopeNames(share2).some(
        (scopeName) => {
          var _a2, _b2;
          return Object.keys(((_b2 = (_a2 = runtime.shareScopeMap) == null ? void 0 : _a2[scopeName]) == null ? void 0 : _b2[pkg]) || {}).some(
            (version) => version !== share2.version
          );
        }
      );
      const __mfHostInitShareBatches = [["react"], ["react-dom"]];
      {
        const bakedKeys = new Set(__mfHostInitShareBatches.flat());
        const lateKeys = Object.keys(usedShared).filter((pkg) => !bakedKeys.has(pkg));
        if (lateKeys.length) __mfHostInitShareBatches.push(lateKeys);
      }
      const __mfOriginalProviderKey = Symbol("mf.originalSharedProvider");
      const __mfResolveShareHook = { emit: (params) => params };
      const __mfGetShareScopeNames = (share2) => Array.isArray(share2.scope) ? share2.scope : [share2.scope || "default"];
      const __mfCreateProviderSelectionVersions = (versions, strategy) => {
        const selectionVersions = {};
        for (const [version, provider] of Object.entries(versions)) {
          selectionVersions[version] = Object.assign({}, provider, {
            [__mfOriginalProviderKey]: provider
          });
        }
        return selectionVersions;
      };
      const __mfSelectSharedProvider = (versions, pkg, share$1, strategy) => {
        var _a2;
        if (!versions || !share$1) return void 0;
        const candidates = Object.fromEntries(
          Object.entries(versions).filter(([, provider]) => {
            var _a3;
            return ((_a3 = provider == null ? void 0 : provider.shareConfig) == null ? void 0 : _a3.import) !== false;
          })
        );
        if (Object.keys(candidates).length === 0) return void 0;
        const scopes = __mfGetShareScopeNames(share$1);
        const selectionVersions = __mfCreateProviderSelectionVersions(candidates);
        const shareScopeMap = {};
        for (const scope of scopes) {
          shareScopeMap[scope || "default"] = { [pkg]: selectionVersions };
        }
        const selected = (_a2 = share.getRegisteredShare(
          shareScopeMap,
          pkg,
          { ...share$1, scope: scopes, strategy },
          __mfResolveShareHook
        )) == null ? void 0 : _a2.shared;
        return (selected == null ? void 0 : selected[__mfOriginalProviderKey]) || selected;
      };
      const __mfHasUsableProvider = (versions, pkg, share2, scopeName) => {
        var _a2;
        if ((_a2 = share2.shareConfig) == null ? void 0 : _a2.singleton) {
          return Object.values(versions || {}).some(
            (provider) => {
              var _a3;
              return ((_a3 = provider == null ? void 0 : provider.shareConfig) == null ? void 0 : _a3.import) !== false;
            }
          );
        }
        return Boolean(__mfSelectSharedProvider(
          versions,
          pkg,
          { ...share2, scope: [scopeName] },
          "version-first"
        ));
      };
      const __mfPinnedShareOwners = __mfModuleCache.pinnedShareOwners ||= /* @__PURE__ */ new Set();
      const __mfPreviousHostShareInit = __mfModuleCache.hostShareInit;
      let __mfReleaseHostShareInit;
      __mfModuleCache.hostShareInit = new Promise((resolve) => {
        __mfReleaseHostShareInit = resolve;
      });
      await __mfPreviousHostShareInit;
      try {
        for (const __mfHostInitShareBatch of __mfHostInitShareBatches) {
          await Promise.all(__mfHostInitShareBatch.map(async (pkg) => {
            var _a2, _b2, _c2, _d2, _e, _f, _g, _h, _i, _j, _k, _l, _m;
            const share2 = usedShared[pkg];
            if (!share2 || share2.materialize === false && !share2.lazy) return;
            if (share2.treeShaking) return;
            const cacheDescriptor = __mfGetSharedCacheDescriptor(pkg, (_a2 = share2.shareConfig) == null ? void 0 : _a2.singleton, share2.version, share2.scope);
            const __mfKeepsCachedSingleton = () => {
              var _a3, _b3;
              if (!((_a3 = share2.shareConfig) == null ? void 0 : _a3.singleton)) return false;
              if (__mfReadSharedCache(__mfModuleCache.share, cacheDescriptor) === void 0) return false;
              const owner = __mfReadSharedCacheOwner(__mfModuleCache.share, cacheDescriptor);
              if (owner === void 0) return false;
              if (owner === "znode") return __mfPinnedShareOwners.has(owner);
              if ((((_b3 = runtime.options) == null ? void 0 : _b3.remotes) || []).some((remote) => remote.name === owner)) return false;
              __mfPinnedShareOwners.add(owner);
              return true;
            };
            if (__mfKeepsCachedSingleton()) return;
            if (__mfReadSharedCache(__mfModuleCache.share, cacheDescriptor) !== void 0 && (!__mfHasAlternativeSharedVersion(pkg, share2) && (((_b2 = share2.shareConfig) == null ? void 0 : _b2.singleton) || __mfReadSharedCacheOwner(__mfModuleCache.share, cacheDescriptor) === "znode"))) return;
            if (((_c2 = share2.shareConfig) == null ? void 0 : _c2.import) === false) {
              const __mfScopeNames = __mfGetShareScopeNames(share2);
              const __mfNeedsSiblingProvider = (scopeName) => {
                var _a3, _b3;
                return !__mfHasUsableProvider(
                  (_b3 = (_a3 = runtime.shareScopeMap) == null ? void 0 : _a3[scopeName]) == null ? void 0 : _b3[pkg],
                  pkg,
                  share2,
                  scopeName
                );
              };
              if (__mfScopeNames.some(__mfNeedsSiblingProvider)) {
                if (!runtime.__mfKeepAdoptedProviders) {
                  runtime.__mfKeepAdoptedProviders = true;
                  (_h = (_g = (_f = (_e = (_d2 = runtime.sharedHandler) == null ? void 0 : _d2.hooks) == null ? void 0 : _e.lifecycle) == null ? void 0 : _f.afterRegisterShare) == null ? void 0 : _g.on) == null ? void 0 : _h.call(_g, (args) => {
                    var _a3, _b3, _c3, _d3, _e2;
                    const { shared, previousShared, registeredShared } = args || {};
                    const versions = (_b3 = (_a3 = runtime.shareScopeMap) == null ? void 0 : _a3[args.scope]) == null ? void 0 : _b3[args.pkgName];
                    if (!shared || !versions) return;
                    if (((_c3 = shared.shareConfig) == null ? void 0 : _c3.import) !== false) {
                      if (registeredShared !== shared && ((_d3 = registeredShared == null ? void 0 : registeredShared.shareConfig) == null ? void 0 : _d3.import) === false && !registeredShared.loaded && versions[shared.version] === registeredShared) versions[shared.version] = shared;
                      return;
                    }
                    if (registeredShared !== shared || !previousShared || ((_e2 = previousShared.shareConfig) == null ? void 0 : _e2.import) === false) return;
                    if (versions[shared.version] === shared) versions[shared.version] = previousShared;
                  });
                }
                for (const instance of ((_i = globalThis.__FEDERATION__) == null ? void 0 : _i.__INSTANCES__) || []) {
                  for (const scopeName of __mfScopeNames) {
                    const versions = (_k = (_j = instance == null ? void 0 : instance.shareScopeMap) == null ? void 0 : _j[scopeName]) == null ? void 0 : _k[pkg];
                    if (!__mfHasUsableProvider(versions, pkg, share2, scopeName)) continue;
                    if (!__mfNeedsSiblingProvider(scopeName)) continue;
                    const target = (runtime.shareScopeMap[scopeName] ||= {})[pkg] ||= {};
                    for (const [version, provider] of Object.entries(versions)) {
                      if (((_l = provider == null ? void 0 : provider.shareConfig) == null ? void 0 : _l.import) === false) continue;
                      if (target[version] && ((_m = target[version].shareConfig) == null ? void 0 : _m.import) !== false) continue;
                      target[version] = provider;
                    }
                  }
                }
              }
              if (__mfScopeNames.every(__mfNeedsSiblingProvider)) return;
            }
            await runtime.loadShare(pkg, {
              customShareInfo: { shareConfig: share2.shareConfig }
            }).then(async (factory) => {
              if (factory === false) return;
              if (__mfKeepsCachedSingleton()) return;
              const mod = typeof factory === "function" ? factory() : factory;
              let resolved = __mfNormalizeRuntimeShare(await Promise.resolve(mod));
              __mfWriteSharedCache(
                __mfModuleCache.share,
                cacheDescriptor,
                resolved,
                "znode"
              );
            });
          }));
        }
      } finally {
        __mfReleaseHostShareInit();
      }
      for (const [pkg, share2] of Object.entries(usedShared)) {
        if (!share2.lib || share2.treeShaking || ((_a = share2.shareConfig) == null ? void 0 : _a.import) === false) continue;
        const cacheDescriptor = __mfGetSharedCacheDescriptor(pkg, (_b = share2.shareConfig) == null ? void 0 : _b.singleton, share2.version, share2.scope);
        if (__mfReadSharedCacheOwner(__mfModuleCache.share, cacheDescriptor) !== "znode") continue;
        for (const scopeName of Array.isArray(share2.scope) ? share2.scope : [share2.scope || "default"]) {
          const versions = (_d = (_c = runtime.shareScopeMap) == null ? void 0 : _c[scopeName]) == null ? void 0 : _d[pkg];
          const provider = versions == null ? void 0 : versions[share2.version];
          if (!provider || provider.get !== share2.get || provider.lib) continue;
          if (Object.values(versions).some((other) => other !== provider && ((other == null ? void 0 : other.lib) || (other == null ? void 0 : other.loaded)))) continue;
          provider.lib = share2.lib;
          provider.loaded = true;
        }
      }
      return runtime;
    })();
  }
  return hostInitPromise;
}
hostInitPromise = initHost();
export {
  hostInitPromise,
  initHost
};
