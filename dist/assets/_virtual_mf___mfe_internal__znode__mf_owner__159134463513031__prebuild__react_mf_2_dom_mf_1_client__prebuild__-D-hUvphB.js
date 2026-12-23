import { r as reactDomExports } from "./index-D799r79Y.js";
import "./index-DL5tRmEs.js";
function _mergeNamespaces(n, m2) {
  for (var i = 0; i < m2.length; i++) {
    const e = m2[i];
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
var client = {};
var hydrateRoot;
var createRoot;
var m = reactDomExports;
{
  createRoot = client.createRoot = m.createRoot;
  hydrateRoot = client.hydrateRoot = m.hydrateRoot;
}
const __mfPrebuildNamespace = /* @__PURE__ */ _mergeNamespaces({
  __proto__: null,
  get createRoot() {
    return createRoot;
  },
  default: client,
  get hydrateRoot() {
    return hydrateRoot;
  }
}, [client]);
const __mfPrebuildExports = __mfPrebuildNamespace;
const __mf_0 = __mfPrebuildExports["createRoot"];
const __mf_1 = __mfPrebuildExports["hydrateRoot"];
const _virtual_mf___mfe_internal__znode__mf_owner__159134463513031__prebuild__react_mf_2_dom_mf_1_client__prebuild__ = Reflect.get(__mfPrebuildNamespace, "default") ?? __mfPrebuildNamespace;
export {
  __mf_0 as createRoot,
  _virtual_mf___mfe_internal__znode__mf_owner__159134463513031__prebuild__react_mf_2_dom_mf_1_client__prebuild__ as default,
  __mf_1 as hydrateRoot
};
