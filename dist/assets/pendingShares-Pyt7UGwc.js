import { _ as __vitePreload } from "./vite-preload-helper-CYor9y28.js";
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
const __mfPendingShareImports = [];
async function preloadPendingShares() {
  if (__mfPendingShareImports.length === 0) return;
  const __mfRendererShare = "react-dom/client";
  const __mfRendererParent = "react-dom";
  const { usedShared } = await __vitePreload(async () => {
    const { usedShared: usedShared2 } = await import("./_virtual_mf-localSharedImportMap___mfe_internal__znode__mf_owner__1-MTqKS6QJ.js");
    return { usedShared: usedShared2 };
  }, true ? [] : void 0);
  await Promise.all(__mfPendingShareImports.map(async ([pkg, load]) => {
    var _a, _b;
    const exactShare = usedShared[pkg];
    const share = exactShare ?? (pkg === __mfRendererShare ? usedShared[__mfRendererParent] : void 0);
    if (!share || share.treeShaking || ((_a = share.shareConfig) == null ? void 0 : _a.import) === false) return;
    if (exactShare && exactShare.materialize === false && pkg !== __mfRendererShare) return;
    const cacheDescriptor = __mfGetSharedCacheDescriptor(pkg, (_b = share.shareConfig) == null ? void 0 : _b.singleton, share.version, share.scope);
    if (__mfReadSharedCache(__mfModuleCache.share, cacheDescriptor) !== void 0) return;
    await load().catch((err) => console.warn("[module-federation] shared preload failed:", pkg, err));
  }));
}
export {
  preloadPendingShares
};
