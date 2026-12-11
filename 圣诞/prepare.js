(function() {
	//#region \0rolldown/runtime.js
	var __create = Object.create;
	var __defProp = Object.defineProperty;
	var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
	var __getOwnPropNames = Object.getOwnPropertyNames;
	var __getProtoOf = Object.getPrototypeOf;
	var __hasOwnProp = Object.prototype.hasOwnProperty;
	var __commonJSMin = (cb, mod) => () => (mod || cb((mod = { exports: {} }).exports, mod), mod.exports);
	var __copyProps = (to, from, except, desc) => {
		if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
			key = keys[i];
			if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
				get: ((k) => from[k]).bind(null, key),
				enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
			});
		}
		return to;
	};
	var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", {
		value: mod,
		enumerable: true
	}) : target, mod));
	//#endregion
	//#region ../shared/src/env.ts
	const isBrowser = typeof navigator !== "undefined";
	const target = typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : typeof global !== "undefined" ? global : {};
	typeof target.chrome !== "undefined" && target.chrome.devtools;
	isBrowser && (target.self, target.top);
	typeof navigator !== "undefined" && navigator.userAgent?.toLowerCase().includes("electron");
	const isNuxtApp = typeof window !== "undefined" && !!window.__NUXT__;
	//#endregion
	//#region ../shared/src/general.ts
	var import_rfdc = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports, module) => {
		module.exports = rfdc;
		function copyBuffer(cur) {
			if (cur instanceof Buffer) return Buffer.from(cur);
			return new cur.constructor(cur.buffer.slice(), cur.byteOffset, cur.length);
		}
		function rfdc(opts) {
			opts = opts || {};
			if (opts.circles) return rfdcCircles(opts);
			const constructorHandlers = /* @__PURE__ */ new Map();
			constructorHandlers.set(Date, (o) => new Date(o));
			constructorHandlers.set(Map, (o, fn) => new Map(cloneArray(Array.from(o), fn)));
			constructorHandlers.set(Set, (o, fn) => new Set(cloneArray(Array.from(o), fn)));
			if (opts.constructorHandlers) for (const handler of opts.constructorHandlers) constructorHandlers.set(handler[0], handler[1]);
			let handler = null;
			return opts.proto ? cloneProto : clone;
			function cloneArray(a, fn) {
				const keys = Object.keys(a);
				const a2 = new Array(keys.length);
				for (let i = 0; i < keys.length; i++) {
					const k = keys[i];
					const cur = a[k];
					if (typeof cur !== "object" || cur === null) a2[k] = cur;
					else if (cur.constructor !== Object && (handler = constructorHandlers.get(cur.constructor))) a2[k] = handler(cur, fn);
					else if (ArrayBuffer.isView(cur)) a2[k] = copyBuffer(cur);
					else a2[k] = fn(cur);
				}
				return a2;
			}
			function clone(o) {
				if (typeof o !== "object" || o === null) return o;
				if (Array.isArray(o)) return cloneArray(o, clone);
				if (o.constructor !== Object && (handler = constructorHandlers.get(o.constructor))) return handler(o, clone);
				const o2 = {};
				for (const k in o) {
					if (Object.hasOwnProperty.call(o, k) === false) continue;
					const cur = o[k];
					if (typeof cur !== "object" || cur === null) o2[k] = cur;
					else if (cur.constructor !== Object && (handler = constructorHandlers.get(cur.constructor))) o2[k] = handler(cur, clone);
					else if (ArrayBuffer.isView(cur)) o2[k] = copyBuffer(cur);
					else o2[k] = clone(cur);
				}
				return o2;
			}
			function cloneProto(o) {
				if (typeof o !== "object" || o === null) return o;
				if (Array.isArray(o)) return cloneArray(o, cloneProto);
				if (o.constructor !== Object && (handler = constructorHandlers.get(o.constructor))) return handler(o, cloneProto);
				const o2 = {};
				for (const k in o) {
					const cur = o[k];
					if (typeof cur !== "object" || cur === null) o2[k] = cur;
					else if (cur.constructor !== Object && (handler = constructorHandlers.get(cur.constructor))) o2[k] = handler(cur, cloneProto);
					else if (ArrayBuffer.isView(cur)) o2[k] = copyBuffer(cur);
					else o2[k] = cloneProto(cur);
				}
				return o2;
			}
		}
		function rfdcCircles(opts) {
			const refs = [];
			const refsNew = [];
			const constructorHandlers = /* @__PURE__ */ new Map();
			constructorHandlers.set(Date, (o) => new Date(o));
			constructorHandlers.set(Map, (o, fn) => new Map(cloneArray(Array.from(o), fn)));
			constructorHandlers.set(Set, (o, fn) => new Set(cloneArray(Array.from(o), fn)));
			if (opts.constructorHandlers) for (const handler of opts.constructorHandlers) constructorHandlers.set(handler[0], handler[1]);
			let handler = null;
			return opts.proto ? cloneProto : clone;
			function cloneArray(a, fn) {
				const keys = Object.keys(a);
				const a2 = new Array(keys.length);
				for (let i = 0; i < keys.length; i++) {
					const k = keys[i];
					const cur = a[k];
					if (typeof cur !== "object" || cur === null) a2[k] = cur;
					else if (cur.constructor !== Object && (handler = constructorHandlers.get(cur.constructor))) a2[k] = handler(cur, fn);
					else if (ArrayBuffer.isView(cur)) a2[k] = copyBuffer(cur);
					else {
						const index = refs.indexOf(cur);
						if (index !== -1) a2[k] = refsNew[index];
						else a2[k] = fn(cur);
					}
				}
				return a2;
			}
			function clone(o) {
				if (typeof o !== "object" || o === null) return o;
				if (Array.isArray(o)) return cloneArray(o, clone);
				if (o.constructor !== Object && (handler = constructorHandlers.get(o.constructor))) return handler(o, clone);
				const o2 = {};
				refs.push(o);
				refsNew.push(o2);
				for (const k in o) {
					if (Object.hasOwnProperty.call(o, k) === false) continue;
					const cur = o[k];
					if (typeof cur !== "object" || cur === null) o2[k] = cur;
					else if (cur.constructor !== Object && (handler = constructorHandlers.get(cur.constructor))) o2[k] = handler(cur, clone);
					else if (ArrayBuffer.isView(cur)) o2[k] = copyBuffer(cur);
					else {
						const i = refs.indexOf(cur);
						if (i !== -1) o2[k] = refsNew[i];
						else o2[k] = clone(cur);
					}
				}
				refs.pop();
				refsNew.pop();
				return o2;
			}
			function cloneProto(o) {
				if (typeof o !== "object" || o === null) return o;
				if (Array.isArray(o)) return cloneArray(o, cloneProto);
				if (o.constructor !== Object && (handler = constructorHandlers.get(o.constructor))) return handler(o, cloneProto);
				const o2 = {};
				refs.push(o);
				refsNew.push(o2);
				for (const k in o) {
					const cur = o[k];
					if (typeof cur !== "object" || cur === null) o2[k] = cur;
					else if (cur.constructor !== Object && (handler = constructorHandlers.get(cur.constructor))) o2[k] = handler(cur, cloneProto);
					else if (ArrayBuffer.isView(cur)) o2[k] = copyBuffer(cur);
					else {
						const i = refs.indexOf(cur);
						if (i !== -1) o2[k] = refsNew[i];
						else o2[k] = cloneProto(cur);
					}
				}
				refs.pop();
				refsNew.pop();
				return o2;
			}
		}
	})))(), 1);
	const classifyRE = /(?:^|[-_/])(\w)/g;
	const camelizeRE = /-(\w)/g;
	const kebabizeRE = /([a-z0-9])([A-Z])/g;
	function toUpper(_, c) {
		return c ? c.toUpperCase() : "";
	}
	function classify(str) {
		return str && `${str}`.replace(classifyRE, toUpper);
	}
	function camelize(str) {
		return str && str.replace(camelizeRE, toUpper);
	}
	function kebabize(str) {
		return str && str.replace(kebabizeRE, (_, lowerCaseCharacter, upperCaseLetter) => {
			return `${lowerCaseCharacter}-${upperCaseLetter}`;
		}).toLowerCase();
	}
	function basename(filename, ext) {
		let normalizedFilename = filename.replace(/^[a-z]:/i, "").replace(/\\/g, "/");
		if (normalizedFilename.endsWith(`index${ext}`)) normalizedFilename = normalizedFilename.replace(`/index${ext}`, ext);
		const lastSlashIndex = normalizedFilename.lastIndexOf("/");
		const baseNameWithExt = normalizedFilename.substring(lastSlashIndex + 1);
		if (ext) {
			const extIndex = baseNameWithExt.lastIndexOf(ext);
			return baseNameWithExt.substring(0, extIndex);
		}
		return "";
	}
	/**
	* @copyright [rfdc](https://github.com/davidmarkclements/rfdc)
	* @description A really fast deep clone alternative
	*/
	const deepClone = (0, import_rfdc.default)({ circles: true });
	//#endregion
	//#region ../devtools-kit/src/compat/index.ts
	function onLegacyDevToolsPluginApiAvailable(cb) {
		if (target.__VUE_DEVTOOLS_PLUGIN_API_AVAILABLE__) {
			cb();
			return;
		}
		Object.defineProperty(target, "__VUE_DEVTOOLS_PLUGIN_API_AVAILABLE__", {
			set(value) {
				if (value) cb();
			},
			configurable: true
		});
	}
	//#endregion
	//#region ../devtools-kit/src/core/component/utils/index.ts
	function getComponentTypeName(options) {
		if (typeof options === "function") return options.displayName || options.name || options.__VUE_DEVTOOLS_COMPONENT_GUSSED_NAME__ || "";
		const name = options.name || options._componentTag || options.__VUE_DEVTOOLS_COMPONENT_GUSSED_NAME__ || options.__name;
		if (name === "index" && options.__file?.endsWith("index.vue")) return "";
		return name;
	}
	function getComponentFileName(options) {
		const file = options.__file;
		if (file) return classify(basename(file, ".vue"));
	}
	function saveComponentGussedName(instance, name) {
		instance.type.__VUE_DEVTOOLS_COMPONENT_GUSSED_NAME__ = name;
		return name;
	}
	function getAppRecord(instance) {
		if (instance.__VUE_DEVTOOLS_NEXT_APP_RECORD__) return instance.__VUE_DEVTOOLS_NEXT_APP_RECORD__;
		else if (instance.root) return instance.appContext.app.__VUE_DEVTOOLS_NEXT_APP_RECORD__;
	}
	async function getComponentId(options) {
		const { app, uid, instance } = options;
		try {
			if (instance.__VUE_DEVTOOLS_NEXT_UID__) return instance.__VUE_DEVTOOLS_NEXT_UID__;
			const appRecord = await getAppRecord(app);
			if (!appRecord) return null;
			const isRoot = appRecord.rootInstance === instance;
			return `${appRecord.id}:${isRoot ? "root" : uid}`;
		} catch (e) {}
	}
	function isFragment(instance) {
		const subTreeType = instance.subTree?.type;
		const appRecord = getAppRecord(instance);
		if (appRecord) return appRecord?.types?.Fragment === subTreeType;
		return false;
	}
	function isBeingDestroyed(instance) {
		return instance._isBeingDestroyed || instance.isUnmounted;
	}
	/**
	* Get the appropriate display name for an instance.
	*
	* @param {Vue} instance
	* @return {string}
	*/
	function getInstanceName(instance) {
		const name = getComponentTypeName(instance?.type || {});
		if (name) return name;
		if (instance?.root === instance) return "Root";
		for (const key in instance.parent?.type?.components) if (instance.parent.type.components[key] === instance?.type) return saveComponentGussedName(instance, key);
		for (const key in instance.appContext?.components) if (instance.appContext.components[key] === instance?.type) return saveComponentGussedName(instance, key);
		const fileName = getComponentFileName(instance?.type || {});
		if (fileName) return fileName;
		return "Anonymous Component";
	}
	/**
	* Returns a devtools unique id for instance.
	* @param {Vue} instance
	*/
	function getUniqueComponentId(instance) {
		return `${instance?.appContext?.app?.__VUE_DEVTOOLS_NEXT_APP_RECORD_ID__ ?? 0}:${instance === instance?.root ? "root" : instance.uid}`;
	}
	function getRenderKey(value) {
		if (value == null) return "";
		if (typeof value === "number") return value;
		else if (typeof value === "string") return `'${value}'`;
		else if (Array.isArray(value)) return "Array";
		else return "Object";
	}
	function returnError(cb) {
		try {
			return cb();
		} catch (e) {
			return e;
		}
	}
	function getComponentInstance(appRecord, instanceId) {
		instanceId = instanceId || `${appRecord.id}:root`;
		return appRecord.instanceMap.get(instanceId) || appRecord.instanceMap.get(":root");
	}
	function ensurePropertyExists(obj, key, skipObjCheck = false) {
		return skipObjCheck ? key in obj : typeof obj === "object" && obj !== null ? key in obj : false;
	}
	//#endregion
	//#region ../devtools-kit/src/core/component/state/bounding-rect.ts
	function createRect() {
		const rect = {
			top: 0,
			bottom: 0,
			left: 0,
			right: 0,
			get width() {
				return rect.right - rect.left;
			},
			get height() {
				return rect.bottom - rect.top;
			}
		};
		return rect;
	}
	let range;
	function getTextRect(node) {
		if (!range) range = document.createRange();
		range.selectNode(node);
		return range.getBoundingClientRect();
	}
	function getFragmentRect(vnode) {
		const rect = createRect();
		if (!vnode.children) return rect;
		for (let i = 0, l = vnode.children.length; i < l; i++) {
			const childVnode = vnode.children[i];
			let childRect;
			if (childVnode.component) childRect = getComponentBoundingRect(childVnode.component);
			else if (childVnode.el) {
				const el = childVnode.el;
				if (el.nodeType === 1 || el.getBoundingClientRect) childRect = el.getBoundingClientRect();
				else if (el.nodeType === 3 && el.data.trim()) childRect = getTextRect(el);
			}
			if (childRect) mergeRects(rect, childRect);
		}
		return rect;
	}
	function mergeRects(a, b) {
		if (!a.top || b.top < a.top) a.top = b.top;
		if (!a.bottom || b.bottom > a.bottom) a.bottom = b.bottom;
		if (!a.left || b.left < a.left) a.left = b.left;
		if (!a.right || b.right > a.right) a.right = b.right;
		return a;
	}
	const DEFAULT_RECT = {
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		width: 0,
		height: 0
	};
	function getComponentBoundingRect(instance) {
		const el = instance.subTree.el;
		if (typeof window === "undefined") return DEFAULT_RECT;
		if (isFragment(instance)) return getFragmentRect(instance.subTree);
		else if (el?.nodeType === 1) return el?.getBoundingClientRect();
		else if (instance.subTree.component) return getComponentBoundingRect(instance.subTree.component);
		else return DEFAULT_RECT;
	}
	//#endregion
	//#region ../devtools-kit/src/core/component/tree/el.ts
	function getRootElementsFromComponentInstance(instance) {
		if (isFragment(instance)) return getFragmentRootElements(instance.subTree);
		if (!instance.subTree) return [];
		return [instance.subTree.el];
	}
	function getFragmentRootElements(vnode) {
		if (!vnode.children) return [];
		const list = [];
		vnode.children.forEach((childVnode) => {
			if (childVnode.component) list.push(...getRootElementsFromComponentInstance(childVnode.component));
			else if (childVnode?.el) list.push(childVnode.el);
		});
		return list;
	}
	//#endregion
	//#region ../devtools-kit/src/core/component-highlighter/index.ts
	const CONTAINER_ELEMENT_ID = "__vue-devtools-component-inspector__";
	const CARD_ELEMENT_ID = "__vue-devtools-component-inspector__card__";
	const COMPONENT_NAME_ELEMENT_ID = "__vue-devtools-component-inspector__name__";
	const INDICATOR_ELEMENT_ID = "__vue-devtools-component-inspector__indicator__";
	const containerStyles = {
		display: "block",
		zIndex: 2147483640,
		position: "fixed",
		backgroundColor: "#42b88325",
		border: "1px solid #42b88350",
		borderRadius: "5px",
		transition: "all 0.1s ease-in",
		pointerEvents: "none"
	};
	const cardStyles = {
		fontFamily: "Arial, Helvetica, sans-serif",
		padding: "5px 8px",
		borderRadius: "4px",
		textAlign: "left",
		position: "absolute",
		left: 0,
		color: "#e9e9e9",
		fontSize: "14px",
		fontWeight: 600,
		lineHeight: "24px",
		backgroundColor: "#42b883",
		boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)"
	};
	const indicatorStyles = {
		display: "inline-block",
		fontWeight: 400,
		fontStyle: "normal",
		fontSize: "12px",
		opacity: .7
	};
	function getContainerElement() {
		return document.getElementById(CONTAINER_ELEMENT_ID);
	}
	function getCardElement() {
		return document.getElementById(CARD_ELEMENT_ID);
	}
	function getIndicatorElement() {
		return document.getElementById(INDICATOR_ELEMENT_ID);
	}
	function getNameElement() {
		return document.getElementById(COMPONENT_NAME_ELEMENT_ID);
	}
	function getStyles(bounds) {
		return {
			left: `${Math.round(bounds.left * 100) / 100}px`,
			top: `${Math.round(bounds.top * 100) / 100}px`,
			width: `${Math.round(bounds.width * 100) / 100}px`,
			height: `${Math.round(bounds.height * 100) / 100}px`
		};
	}
	function create(options) {
		const containerEl = document.createElement("div");
		containerEl.id = options.elementId ?? CONTAINER_ELEMENT_ID;
		Object.assign(containerEl.style, {
			...containerStyles,
			...getStyles(options.bounds),
			...options.style
		});
		const cardEl = document.createElement("span");
		cardEl.id = CARD_ELEMENT_ID;
		Object.assign(cardEl.style, {
			...cardStyles,
			top: options.bounds.top < 35 ? 0 : "-35px"
		});
		const nameEl = document.createElement("span");
		nameEl.id = COMPONENT_NAME_ELEMENT_ID;
		nameEl.innerHTML = `&lt;${options.name}&gt;&nbsp;&nbsp;`;
		const indicatorEl = document.createElement("i");
		indicatorEl.id = INDICATOR_ELEMENT_ID;
		indicatorEl.innerHTML = `${Math.round(options.bounds.width * 100) / 100} x ${Math.round(options.bounds.height * 100) / 100}`;
		Object.assign(indicatorEl.style, indicatorStyles);
		cardEl.appendChild(nameEl);
		cardEl.appendChild(indicatorEl);
		containerEl.appendChild(cardEl);
		document.body.appendChild(containerEl);
		return containerEl;
	}
	function update(options) {
		const containerEl = getContainerElement();
		const cardEl = getCardElement();
		const nameEl = getNameElement();
		const indicatorEl = getIndicatorElement();
		if (containerEl) {
			Object.assign(containerEl.style, {
				...containerStyles,
				...getStyles(options.bounds)
			});
			Object.assign(cardEl.style, { top: options.bounds.top < 35 ? 0 : "-35px" });
			nameEl.innerHTML = `&lt;${options.name}&gt;&nbsp;&nbsp;`;
			indicatorEl.innerHTML = `${Math.round(options.bounds.width * 100) / 100} x ${Math.round(options.bounds.height * 100) / 100}`;
		}
	}
	function highlight(instance) {
		const bounds = getComponentBoundingRect(instance);
		if (!bounds.width && !bounds.height) return;
		const name = getInstanceName(instance);
		getContainerElement() ? update({
			bounds,
			name
		}) : create({
			bounds,
			name
		});
	}
	function unhighlight() {
		const el = getContainerElement();
		if (el) el.style.display = "none";
	}
	let inspectInstance = null;
	function inspectFn(e) {
		const target = e.target;
		if (target) {
			const instance = target.__vueParentComponent;
			if (instance) {
				inspectInstance = instance;
				if (instance.vnode.el) {
					const bounds = getComponentBoundingRect(instance);
					const name = getInstanceName(instance);
					getContainerElement() ? update({
						bounds,
						name
					}) : create({
						bounds,
						name
					});
				}
			}
		}
	}
	function selectComponentFn(e, cb) {
		e.preventDefault();
		e.stopPropagation();
		if (inspectInstance) cb(getUniqueComponentId(inspectInstance));
	}
	let inspectComponentHighLighterSelectFn = null;
	function cancelInspectComponentHighLighter() {
		unhighlight();
		window.removeEventListener("mouseover", inspectFn);
		window.removeEventListener("click", inspectComponentHighLighterSelectFn, true);
		inspectComponentHighLighterSelectFn = null;
	}
	function inspectComponentHighLighter() {
		window.addEventListener("mouseover", inspectFn);
		return new Promise((resolve) => {
			function onSelect(e) {
				e.preventDefault();
				e.stopPropagation();
				selectComponentFn(e, (id) => {
					window.removeEventListener("click", onSelect, true);
					inspectComponentHighLighterSelectFn = null;
					window.removeEventListener("mouseover", inspectFn);
					const el = getContainerElement();
					if (el) el.style.display = "none";
					resolve(JSON.stringify({ id }));
				});
			}
			inspectComponentHighLighterSelectFn = onSelect;
			window.addEventListener("click", onSelect, true);
		});
	}
	function scrollToComponent(options) {
		const instance = getComponentInstance(activeAppRecord.value, options.id);
		if (instance) {
			const [el] = getRootElementsFromComponentInstance(instance);
			if (typeof el.scrollIntoView === "function") el.scrollIntoView({ behavior: "smooth" });
			else {
				const bounds = getComponentBoundingRect(instance);
				const scrollTarget = document.createElement("div");
				const styles = {
					...getStyles(bounds),
					position: "absolute"
				};
				Object.assign(scrollTarget.style, styles);
				document.body.appendChild(scrollTarget);
				scrollTarget.scrollIntoView({ behavior: "smooth" });
				setTimeout(() => {
					document.body.removeChild(scrollTarget);
				}, 2e3);
			}
			setTimeout(() => {
				const bounds = getComponentBoundingRect(instance);
				if (bounds.width || bounds.height) {
					const name = getInstanceName(instance);
					const el = getContainerElement();
					el ? update({
						...options,
						name,
						bounds
					}) : create({
						...options,
						name,
						bounds
					});
					setTimeout(() => {
						if (el) el.style.display = "none";
					}, 1500);
				}
			}, 1200);
		}
	}
	//#endregion
	//#region ../devtools-kit/src/core/component-inspector/index.ts
	target.__VUE_DEVTOOLS_COMPONENT_INSPECTOR_ENABLED__ ??= true;
	function waitForInspectorInit(cb) {
		let total = 0;
		const timer = setInterval(() => {
			if (target.__VUE_INSPECTOR__) {
				clearInterval(timer);
				total += 30;
				cb();
			}
			if (total >= 5e3) clearInterval(timer);
		}, 30);
	}
	function setupInspector() {
		const inspector = target.__VUE_INSPECTOR__;
		const _openInEditor = inspector.openInEditor;
		inspector.openInEditor = async (...params) => {
			inspector.disable();
			_openInEditor(...params);
		};
	}
	function getComponentInspector() {
		return new Promise((resolve) => {
			function setup() {
				setupInspector();
				resolve(target.__VUE_INSPECTOR__);
			}
			if (!target.__VUE_INSPECTOR__) waitForInspectorInit(() => {
				setup();
			});
			else setup();
		});
	}
	//#endregion
	//#region ../devtools-kit/src/shared/stub-vue.ts
	/**
	* To prevent include a **HUGE** vue package in the final bundle of chrome ext / electron
	* we stub the necessary vue module.
	* This implementation is based on the 1c3327a0fa5983aa9078e3f7bb2330f572435425 commit
	*/
	/**
	* @from [@vue/reactivity](https://github.com/vuejs/core/blob/1c3327a0fa5983aa9078e3f7bb2330f572435425/packages/reactivity/src/constants.ts#L17-L23)
	*/
	let ReactiveFlags = /* @__PURE__ */ function(ReactiveFlags) {
		ReactiveFlags["SKIP"] = "__v_skip";
		ReactiveFlags["IS_REACTIVE"] = "__v_isReactive";
		ReactiveFlags["IS_READONLY"] = "__v_isReadonly";
		ReactiveFlags["IS_SHALLOW"] = "__v_isShallow";
		ReactiveFlags["RAW"] = "__v_raw";
		return ReactiveFlags;
	}({});
	/**
	* @from [@vue/reactivity](https://github.com/vuejs/core/blob/1c3327a0fa5983aa9078e3f7bb2330f572435425/packages/reactivity/src/reactive.ts#L330-L332)
	*/
	function isReadonly(value) {
		return !!(value && value[ReactiveFlags.IS_READONLY]);
	}
	/**
	* @from [@vue/reactivity](https://github.com/vuejs/core/blob/1c3327a0fa5983aa9078e3f7bb2330f572435425/packages/reactivity/src/reactive.ts#L312-L317)
	*/
	function isReactive$1(value) {
		if (isReadonly(value)) return isReactive$1(value[ReactiveFlags.RAW]);
		return !!(value && value[ReactiveFlags.IS_REACTIVE]);
	}
	function isRef$1(r) {
		return !!(r && r.__v_isRef === true);
	}
	/**
	* @from [@vue/reactivity](https://github.com/vuejs/core/blob/1c3327a0fa5983aa9078e3f7bb2330f572435425/packages/reactivity/src/reactive.ts#L372-L375)
	*/
	function toRaw$1(observed) {
		const raw = observed && observed[ReactiveFlags.RAW];
		return raw ? toRaw$1(raw) : observed;
	}
	//#endregion
	//#region ../devtools-kit/src/core/component/state/editor.ts
	var StateEditor = class {
		constructor() {
			this.refEditor = new RefStateEditor();
		}
		set(object, path, value, cb) {
			const sections = Array.isArray(path) ? path : path.split(".");
			while (sections.length > 1) {
				const section = sections.shift();
				if (object instanceof Map) object = object.get(section);
				else if (object instanceof Set) object = Array.from(object.values())[section];
				else object = object[section];
				if (this.refEditor.isRef(object)) object = this.refEditor.get(object);
			}
			const field = sections[0];
			const item = this.refEditor.get(object)[field];
			if (cb) cb(object, field, value);
			else if (this.refEditor.isRef(item)) this.refEditor.set(item, value);
			else object[field] = value;
		}
		get(object, path) {
			const sections = Array.isArray(path) ? path : path.split(".");
			for (let i = 0; i < sections.length; i++) {
				if (object instanceof Map) object = object.get(sections[i]);
				else object = object[sections[i]];
				if (this.refEditor.isRef(object)) object = this.refEditor.get(object);
				if (!object) return void 0;
			}
			return object;
		}
		has(object, path, parent = false) {
			if (typeof object === "undefined") return false;
			const sections = Array.isArray(path) ? path.slice() : path.split(".");
			const size = !parent ? 1 : 2;
			while (object && sections.length > size) {
				const section = sections.shift();
				object = object[section];
				if (this.refEditor.isRef(object)) object = this.refEditor.get(object);
			}
			return object != null && Object.prototype.hasOwnProperty.call(object, sections[0]);
		}
		createDefaultSetCallback(state) {
			return (object, field, value) => {
				if (state.remove || state.newKey) if (Array.isArray(object)) object.splice(field, 1);
				else if (toRaw$1(object) instanceof Map) object.delete(field);
				else if (toRaw$1(object) instanceof Set) object.delete(Array.from(object.values())[field]);
				else Reflect.deleteProperty(object, field);
				if (!state.remove) {
					const target = object[state.newKey || field];
					if (this.refEditor.isRef(target)) this.refEditor.set(target, value);
					else if (toRaw$1(object) instanceof Map) object.set(state.newKey || field, value);
					else if (toRaw$1(object) instanceof Set) object.add(value);
					else object[state.newKey || field] = value;
				}
			};
		}
	};
	var RefStateEditor = class {
		set(ref, value) {
			if (isRef$1(ref)) ref.value = value;
			else {
				if (ref instanceof Set && Array.isArray(value)) {
					ref.clear();
					value.forEach((v) => ref.add(v));
					return;
				}
				const currentKeys = Object.keys(value);
				if (ref instanceof Map) {
					const previousKeysSet = new Set(ref.keys());
					currentKeys.forEach((key) => {
						ref.set(key, Reflect.get(value, key));
						previousKeysSet.delete(key);
					});
					previousKeysSet.forEach((key) => ref.delete(key));
					return;
				}
				const previousKeysSet = new Set(Object.keys(ref));
				currentKeys.forEach((key) => {
					Reflect.set(ref, key, Reflect.get(value, key));
					previousKeysSet.delete(key);
				});
				previousKeysSet.forEach((key) => Reflect.deleteProperty(ref, key));
			}
		}
		get(ref) {
			return isRef$1(ref) ? ref.value : ref;
		}
		isRef(ref) {
			return isRef$1(ref) || isReactive$1(ref);
		}
	};
	async function editComponentState(payload, stateEditor) {
		const { path, nodeId, state, type } = payload;
		const instance = getComponentInstance(activeAppRecord.value, nodeId);
		if (!instance) return;
		const targetPath = path.slice();
		let target;
		if (Object.keys(instance.props).includes(path[0])) target = instance.props;
		else if (instance.devtoolsRawSetupState && Object.keys(instance.devtoolsRawSetupState).includes(path[0])) target = instance.devtoolsRawSetupState;
		else if (instance.data && Object.keys(instance.data).includes(path[0])) target = instance.data;
		else target = instance.proxy;
		if (target && targetPath) {
			if (state.type === "object" && type === "reactive") {}
			stateEditor.set(target, targetPath, state.value, stateEditor.createDefaultSetCallback(state));
		}
	}
	const stateEditor = new StateEditor();
	async function editState(payload) {
		editComponentState(payload, stateEditor);
	}
	//#endregion
	//#region ../../node_modules/.pnpm/perfect-debounce@2.0.0/node_modules/perfect-debounce/dist/index.mjs
	const DEBOUNCE_DEFAULTS = { trailing: true };
	/**
	Debounce functions
	@param fn - Promise-returning/async function to debounce.
	@param wait - Milliseconds to wait before calling `fn`. Default value is 25ms
	@returns A function that delays calling `fn` until after `wait` milliseconds have elapsed since the last time it was called.
	@example
	```
	import { debounce } from 'perfect-debounce';
	const expensiveCall = async input => input;
	const debouncedFn = debounce(expensiveCall, 200);
	for (const number of [1, 2, 3]) {
	console.log(await debouncedFn(number));
	}
	//=> 1
	//=> 2
	//=> 3
	```
	*/
	function debounce(fn, wait = 25, options = {}) {
		options = {
			...DEBOUNCE_DEFAULTS,
			...options
		};
		if (!Number.isFinite(wait)) throw new TypeError("Expected `wait` to be a finite number");
		let leadingValue;
		let timeout;
		let resolveList = [];
		let currentPromise;
		let trailingArgs;
		const applyFn = (_this, args) => {
			currentPromise = _applyPromised(fn, _this, args);
			currentPromise.finally(() => {
				currentPromise = null;
				if (options.trailing && trailingArgs && !timeout) {
					const promise = applyFn(_this, trailingArgs);
					trailingArgs = null;
					return promise;
				}
			});
			return currentPromise;
		};
		const debounced = function(...args) {
			if (options.trailing) trailingArgs = args;
			if (currentPromise) return currentPromise;
			return new Promise((resolve) => {
				const shouldCallNow = !timeout && options.leading;
				clearTimeout(timeout);
				timeout = setTimeout(() => {
					timeout = null;
					const promise = options.leading ? leadingValue : applyFn(this, args);
					trailingArgs = null;
					for (const _resolve of resolveList) _resolve(promise);
					resolveList = [];
				}, wait);
				if (shouldCallNow) {
					leadingValue = applyFn(this, args);
					resolve(leadingValue);
				} else resolveList.push(resolve);
			});
		};
		const _clearTimeout = (timer) => {
			if (timer) {
				clearTimeout(timer);
				timeout = null;
			}
		};
		debounced.isPending = () => !!timeout;
		debounced.cancel = () => {
			_clearTimeout(timeout);
			resolveList = [];
			trailingArgs = null;
		};
		debounced.flush = () => {
			_clearTimeout(timeout);
			if (!trailingArgs || currentPromise) return;
			const args = trailingArgs;
			trailingArgs = null;
			return applyFn(this, args);
		};
		return debounced;
	}
	async function _applyPromised(fn, _this, args) {
		return await fn.apply(_this, args);
	}
	//#endregion
	//#region ../devtools-kit/src/core/timeline/storage.ts
	const TIMELINE_LAYERS_STATE_STORAGE_ID = "__VUE_DEVTOOLS_KIT_TIMELINE_LAYERS_STATE__";
	function getTimelineLayersStateFromStorage() {
		if (typeof window === "undefined" || !isBrowser || typeof localStorage === "undefined" || localStorage === null) return {
			recordingState: false,
			mouseEventEnabled: false,
			keyboardEventEnabled: false,
			componentEventEnabled: false,
			performanceEventEnabled: false,
			selected: ""
		};
		const state = typeof localStorage.getItem !== "undefined" ? localStorage.getItem(TIMELINE_LAYERS_STATE_STORAGE_ID) : null;
		return state ? JSON.parse(state) : {
			recordingState: false,
			mouseEventEnabled: false,
			keyboardEventEnabled: false,
			componentEventEnabled: false,
			performanceEventEnabled: false,
			selected: ""
		};
	}
	//#endregion
	//#region ../../node_modules/.pnpm/hookable@5.5.3/node_modules/hookable/dist/index.mjs
	function flatHooks(configHooks, hooks = {}, parentName) {
		for (const key in configHooks) {
			const subHook = configHooks[key];
			const name = parentName ? `${parentName}:${key}` : key;
			if (typeof subHook === "object" && subHook !== null) flatHooks(subHook, hooks, name);
			else if (typeof subHook === "function") hooks[name] = subHook;
		}
		return hooks;
	}
	const defaultTask = { run: (function_) => function_() };
	const _createTask = () => defaultTask;
	const createTask = typeof console.createTask !== "undefined" ? console.createTask : _createTask;
	function serialTaskCaller(hooks, args) {
		const task = createTask(args.shift());
		return hooks.reduce((promise, hookFunction) => promise.then(() => task.run(() => hookFunction(...args))), Promise.resolve());
	}
	function parallelTaskCaller(hooks, args) {
		const task = createTask(args.shift());
		return Promise.all(hooks.map((hook) => task.run(() => hook(...args))));
	}
	function callEachWith(callbacks, arg0) {
		for (const callback of [...callbacks]) callback(arg0);
	}
	var Hookable = class {
		constructor() {
			this._hooks = {};
			this._before = void 0;
			this._after = void 0;
			this._deprecatedMessages = void 0;
			this._deprecatedHooks = {};
			this.hook = this.hook.bind(this);
			this.callHook = this.callHook.bind(this);
			this.callHookWith = this.callHookWith.bind(this);
		}
		hook(name, function_, options = {}) {
			if (!name || typeof function_ !== "function") return () => {};
			const originalName = name;
			let dep;
			while (this._deprecatedHooks[name]) {
				dep = this._deprecatedHooks[name];
				name = dep.to;
			}
			if (dep && !options.allowDeprecated) {
				let message = dep.message;
				if (!message) message = `${originalName} hook has been deprecated` + (dep.to ? `, please use ${dep.to}` : "");
				if (!this._deprecatedMessages) this._deprecatedMessages = /* @__PURE__ */ new Set();
				if (!this._deprecatedMessages.has(message)) {
					console.warn(message);
					this._deprecatedMessages.add(message);
				}
			}
			if (!function_.name) try {
				Object.defineProperty(function_, "name", {
					get: () => "_" + name.replace(/\W+/g, "_") + "_hook_cb",
					configurable: true
				});
			} catch {}
			this._hooks[name] = this._hooks[name] || [];
			this._hooks[name].push(function_);
			return () => {
				if (function_) {
					this.removeHook(name, function_);
					function_ = void 0;
				}
			};
		}
		hookOnce(name, function_) {
			let _unreg;
			let _function = (...arguments_) => {
				if (typeof _unreg === "function") _unreg();
				_unreg = void 0;
				_function = void 0;
				return function_(...arguments_);
			};
			_unreg = this.hook(name, _function);
			return _unreg;
		}
		removeHook(name, function_) {
			if (this._hooks[name]) {
				const index = this._hooks[name].indexOf(function_);
				if (index !== -1) this._hooks[name].splice(index, 1);
				if (this._hooks[name].length === 0) delete this._hooks[name];
			}
		}
		deprecateHook(name, deprecated) {
			this._deprecatedHooks[name] = typeof deprecated === "string" ? { to: deprecated } : deprecated;
			const _hooks = this._hooks[name] || [];
			delete this._hooks[name];
			for (const hook of _hooks) this.hook(name, hook);
		}
		deprecateHooks(deprecatedHooks) {
			Object.assign(this._deprecatedHooks, deprecatedHooks);
			for (const name in deprecatedHooks) this.deprecateHook(name, deprecatedHooks[name]);
		}
		addHooks(configHooks) {
			const hooks = flatHooks(configHooks);
			const removeFns = Object.keys(hooks).map((key) => this.hook(key, hooks[key]));
			return () => {
				for (const unreg of removeFns.splice(0, removeFns.length)) unreg();
			};
		}
		removeHooks(configHooks) {
			const hooks = flatHooks(configHooks);
			for (const key in hooks) this.removeHook(key, hooks[key]);
		}
		removeAllHooks() {
			for (const key in this._hooks) delete this._hooks[key];
		}
		callHook(name, ...arguments_) {
			arguments_.unshift(name);
			return this.callHookWith(serialTaskCaller, name, ...arguments_);
		}
		callHookParallel(name, ...arguments_) {
			arguments_.unshift(name);
			return this.callHookWith(parallelTaskCaller, name, ...arguments_);
		}
		callHookWith(caller, name, ...arguments_) {
			const event = this._before || this._after ? {
				name,
				args: arguments_,
				context: {}
			} : void 0;
			if (this._before) callEachWith(this._before, event);
			const result = caller(name in this._hooks ? [...this._hooks[name]] : [], arguments_);
			if (result instanceof Promise) return result.finally(() => {
				if (this._after && event) callEachWith(this._after, event);
			});
			if (this._after && event) callEachWith(this._after, event);
			return result;
		}
		beforeEach(function_) {
			this._before = this._before || [];
			this._before.push(function_);
			return () => {
				if (this._before !== void 0) {
					const index = this._before.indexOf(function_);
					if (index !== -1) this._before.splice(index, 1);
				}
			};
		}
		afterEach(function_) {
			this._after = this._after || [];
			this._after.push(function_);
			return () => {
				if (this._after !== void 0) {
					const index = this._after.indexOf(function_);
					if (index !== -1) this._after.splice(index, 1);
				}
			};
		}
	};
	function createHooks() {
		return new Hookable();
	}
	//#endregion
	//#region ../devtools-kit/src/ctx/timeline.ts
	target.__VUE_DEVTOOLS_KIT_TIMELINE_LAYERS ??= [];
	const devtoolsTimelineLayers = new Proxy(target.__VUE_DEVTOOLS_KIT_TIMELINE_LAYERS, { get(target, prop, receiver) {
		return Reflect.get(target, prop, receiver);
	} });
	function addTimelineLayer(options, descriptor) {
		devtoolsState.timelineLayersState[descriptor.id] = false;
		devtoolsTimelineLayers.push({
			...options,
			descriptorId: descriptor.id,
			appRecord: getAppRecord(descriptor.app)
		});
	}
	//#endregion
	//#region ../devtools-kit/src/ctx/inspector.ts
	target.__VUE_DEVTOOLS_KIT_INSPECTOR__ ??= [];
	const devtoolsInspector = new Proxy(target.__VUE_DEVTOOLS_KIT_INSPECTOR__, { get(target, prop, receiver) {
		return Reflect.get(target, prop, receiver);
	} });
	const callInspectorUpdatedHook = debounce(() => {
		devtoolsContext.hooks.callHook(DevToolsMessagingHookKeys.SEND_INSPECTOR_TO_CLIENT, getActiveInspectors());
	});
	function addInspector(inspector, descriptor) {
		devtoolsInspector.push({
			options: inspector,
			descriptor,
			treeFilterPlaceholder: inspector.treeFilterPlaceholder ?? "Search tree...",
			stateFilterPlaceholder: inspector.stateFilterPlaceholder ?? "Search state...",
			treeFilter: "",
			selectedNodeId: "",
			appRecord: getAppRecord(descriptor.app)
		});
		callInspectorUpdatedHook();
	}
	function getActiveInspectors() {
		return devtoolsInspector.filter((inspector) => inspector.descriptor.app === activeAppRecord.value.app).filter((inspector) => inspector.descriptor.id !== "components").map((inspector) => {
			const descriptor = inspector.descriptor;
			const options = inspector.options;
			return {
				id: options.id,
				label: options.label,
				logo: descriptor.logo,
				icon: `custom-ic-baseline-${options?.icon?.replace(/_/g, "-")}`,
				packageName: descriptor.packageName,
				homepage: descriptor.homepage,
				pluginId: descriptor.id
			};
		});
	}
	function getInspector(id, app) {
		return devtoolsInspector.find((inspector) => inspector.options.id === id && (app ? inspector.descriptor.app === app : true));
	}
	//#endregion
	//#region ../devtools-kit/src/ctx/hook.ts
	let DevToolsV6PluginAPIHookKeys = /* @__PURE__ */ function(DevToolsV6PluginAPIHookKeys) {
		DevToolsV6PluginAPIHookKeys["VISIT_COMPONENT_TREE"] = "visitComponentTree";
		DevToolsV6PluginAPIHookKeys["INSPECT_COMPONENT"] = "inspectComponent";
		DevToolsV6PluginAPIHookKeys["EDIT_COMPONENT_STATE"] = "editComponentState";
		DevToolsV6PluginAPIHookKeys["GET_INSPECTOR_TREE"] = "getInspectorTree";
		DevToolsV6PluginAPIHookKeys["GET_INSPECTOR_STATE"] = "getInspectorState";
		DevToolsV6PluginAPIHookKeys["EDIT_INSPECTOR_STATE"] = "editInspectorState";
		DevToolsV6PluginAPIHookKeys["INSPECT_TIMELINE_EVENT"] = "inspectTimelineEvent";
		DevToolsV6PluginAPIHookKeys["TIMELINE_CLEARED"] = "timelineCleared";
		DevToolsV6PluginAPIHookKeys["SET_PLUGIN_SETTINGS"] = "setPluginSettings";
		return DevToolsV6PluginAPIHookKeys;
	}({});
	let DevToolsContextHookKeys = /* @__PURE__ */ function(DevToolsContextHookKeys) {
		DevToolsContextHookKeys["ADD_INSPECTOR"] = "addInspector";
		DevToolsContextHookKeys["SEND_INSPECTOR_TREE"] = "sendInspectorTree";
		DevToolsContextHookKeys["SEND_INSPECTOR_STATE"] = "sendInspectorState";
		DevToolsContextHookKeys["CUSTOM_INSPECTOR_SELECT_NODE"] = "customInspectorSelectNode";
		DevToolsContextHookKeys["TIMELINE_LAYER_ADDED"] = "timelineLayerAdded";
		DevToolsContextHookKeys["TIMELINE_EVENT_ADDED"] = "timelineEventAdded";
		DevToolsContextHookKeys["GET_COMPONENT_INSTANCES"] = "getComponentInstances";
		DevToolsContextHookKeys["GET_COMPONENT_BOUNDS"] = "getComponentBounds";
		DevToolsContextHookKeys["GET_COMPONENT_NAME"] = "getComponentName";
		DevToolsContextHookKeys["COMPONENT_HIGHLIGHT"] = "componentHighlight";
		DevToolsContextHookKeys["COMPONENT_UNHIGHLIGHT"] = "componentUnhighlight";
		return DevToolsContextHookKeys;
	}({});
	let DevToolsMessagingHookKeys = /* @__PURE__ */ function(DevToolsMessagingHookKeys) {
		DevToolsMessagingHookKeys["SEND_INSPECTOR_TREE_TO_CLIENT"] = "sendInspectorTreeToClient";
		DevToolsMessagingHookKeys["SEND_INSPECTOR_STATE_TO_CLIENT"] = "sendInspectorStateToClient";
		DevToolsMessagingHookKeys["SEND_TIMELINE_EVENT_TO_CLIENT"] = "sendTimelineEventToClient";
		DevToolsMessagingHookKeys["SEND_INSPECTOR_TO_CLIENT"] = "sendInspectorToClient";
		DevToolsMessagingHookKeys["SEND_ACTIVE_APP_UNMOUNTED_TO_CLIENT"] = "sendActiveAppUpdatedToClient";
		DevToolsMessagingHookKeys["DEVTOOLS_STATE_UPDATED"] = "devtoolsStateUpdated";
		DevToolsMessagingHookKeys["DEVTOOLS_CONNECTED_UPDATED"] = "devtoolsConnectedUpdated";
		DevToolsMessagingHookKeys["ROUTER_INFO_UPDATED"] = "routerInfoUpdated";
		return DevToolsMessagingHookKeys;
	}({});
	function createDevToolsCtxHooks() {
		const hooks = createHooks();
		hooks.hook(DevToolsContextHookKeys.ADD_INSPECTOR, ({ inspector, plugin }) => {
			addInspector(inspector, plugin.descriptor);
		});
		const debounceSendInspectorTree = debounce(async ({ inspectorId, plugin }) => {
			if (!inspectorId || !plugin?.descriptor?.app || devtoolsState.highPerfModeEnabled) return;
			const inspector = getInspector(inspectorId, plugin.descriptor.app);
			const _payload = {
				app: plugin.descriptor.app,
				inspectorId,
				filter: inspector?.treeFilter || "",
				rootNodes: []
			};
			await new Promise((resolve) => {
				hooks.callHookWith(async (callbacks) => {
					await Promise.all(callbacks.map((cb) => cb(_payload)));
					resolve();
				}, DevToolsV6PluginAPIHookKeys.GET_INSPECTOR_TREE);
			});
			hooks.callHookWith(async (callbacks) => {
				await Promise.all(callbacks.map((cb) => cb({
					inspectorId,
					rootNodes: _payload.rootNodes
				})));
			}, DevToolsMessagingHookKeys.SEND_INSPECTOR_TREE_TO_CLIENT);
		}, 120);
		hooks.hook(DevToolsContextHookKeys.SEND_INSPECTOR_TREE, debounceSendInspectorTree);
		const debounceSendInspectorState = debounce(async ({ inspectorId, plugin }) => {
			if (!inspectorId || !plugin?.descriptor?.app || devtoolsState.highPerfModeEnabled) return;
			const inspector = getInspector(inspectorId, plugin.descriptor.app);
			const _payload = {
				app: plugin.descriptor.app,
				inspectorId,
				nodeId: inspector?.selectedNodeId || "",
				state: null
			};
			const ctx = { currentTab: `custom-inspector:${inspectorId}` };
			if (_payload.nodeId) await new Promise((resolve) => {
				hooks.callHookWith(async (callbacks) => {
					await Promise.all(callbacks.map((cb) => cb(_payload, ctx)));
					resolve();
				}, DevToolsV6PluginAPIHookKeys.GET_INSPECTOR_STATE);
			});
			hooks.callHookWith(async (callbacks) => {
				await Promise.all(callbacks.map((cb) => cb({
					inspectorId,
					nodeId: _payload.nodeId,
					state: _payload.state
				})));
			}, DevToolsMessagingHookKeys.SEND_INSPECTOR_STATE_TO_CLIENT);
		}, 120);
		hooks.hook(DevToolsContextHookKeys.SEND_INSPECTOR_STATE, debounceSendInspectorState);
		hooks.hook(DevToolsContextHookKeys.CUSTOM_INSPECTOR_SELECT_NODE, ({ inspectorId, nodeId, plugin }) => {
			const inspector = getInspector(inspectorId, plugin.descriptor.app);
			if (!inspector) return;
			inspector.selectedNodeId = nodeId;
		});
		hooks.hook(DevToolsContextHookKeys.TIMELINE_LAYER_ADDED, ({ options, plugin }) => {
			addTimelineLayer(options, plugin.descriptor);
		});
		hooks.hook(DevToolsContextHookKeys.TIMELINE_EVENT_ADDED, ({ options, plugin }) => {
			if (devtoolsState.highPerfModeEnabled || !devtoolsState.timelineLayersState?.[plugin.descriptor.id] && ![
				"performance",
				"component-event",
				"keyboard",
				"mouse"
			].includes(options.layerId)) return;
			hooks.callHookWith(async (callbacks) => {
				await Promise.all(callbacks.map((cb) => cb(options)));
			}, DevToolsMessagingHookKeys.SEND_TIMELINE_EVENT_TO_CLIENT);
		});
		hooks.hook(DevToolsContextHookKeys.GET_COMPONENT_INSTANCES, async ({ app }) => {
			const appRecord = app.__VUE_DEVTOOLS_NEXT_APP_RECORD__;
			if (!appRecord) return null;
			const appId = appRecord.id.toString();
			return [...appRecord.instanceMap].filter(([key]) => key.split(":")[0] === appId).map(([, instance]) => instance);
		});
		hooks.hook(DevToolsContextHookKeys.GET_COMPONENT_BOUNDS, async ({ instance }) => {
			return getComponentBoundingRect(instance);
		});
		hooks.hook(DevToolsContextHookKeys.GET_COMPONENT_NAME, ({ instance }) => {
			return getInstanceName(instance);
		});
		hooks.hook(DevToolsContextHookKeys.COMPONENT_HIGHLIGHT, ({ uid }) => {
			const instance = activeAppRecord.value.instanceMap.get(uid);
			if (instance) highlight(instance);
		});
		hooks.hook(DevToolsContextHookKeys.COMPONENT_UNHIGHLIGHT, () => {
			unhighlight();
		});
		return hooks;
	}
	//#endregion
	//#region ../devtools-kit/src/ctx/state.ts
	target.__VUE_DEVTOOLS_KIT_APP_RECORDS__ ??= [];
	target.__VUE_DEVTOOLS_KIT_ACTIVE_APP_RECORD__ ??= {};
	target.__VUE_DEVTOOLS_KIT_ACTIVE_APP_RECORD_ID__ ??= "";
	target.__VUE_DEVTOOLS_KIT_CUSTOM_TABS__ ??= [];
	target.__VUE_DEVTOOLS_KIT_CUSTOM_COMMANDS__ ??= [];
	const STATE_KEY = "__VUE_DEVTOOLS_KIT_GLOBAL_STATE__";
	function initStateFactory() {
		return {
			connected: false,
			clientConnected: false,
			vitePluginDetected: true,
			appRecords: [],
			activeAppRecordId: "",
			tabs: [],
			commands: [],
			highPerfModeEnabled: true,
			devtoolsClientDetected: {},
			perfUniqueGroupId: 0,
			timelineLayersState: getTimelineLayersStateFromStorage()
		};
	}
	target[STATE_KEY] ??= initStateFactory();
	const callStateUpdatedHook = debounce((state) => {
		devtoolsContext.hooks.callHook(DevToolsMessagingHookKeys.DEVTOOLS_STATE_UPDATED, { state });
	});
	const callConnectedUpdatedHook = debounce((state, oldState) => {
		devtoolsContext.hooks.callHook(DevToolsMessagingHookKeys.DEVTOOLS_CONNECTED_UPDATED, {
			state,
			oldState
		});
	});
	const devtoolsAppRecords = new Proxy(target.__VUE_DEVTOOLS_KIT_APP_RECORDS__, { get(_target, prop, receiver) {
		if (prop === "value") return target.__VUE_DEVTOOLS_KIT_APP_RECORDS__;
		return target.__VUE_DEVTOOLS_KIT_APP_RECORDS__[prop];
	} });
	const addDevToolsAppRecord = (app) => {
		target.__VUE_DEVTOOLS_KIT_APP_RECORDS__ = [...target.__VUE_DEVTOOLS_KIT_APP_RECORDS__, app];
	};
	const removeDevToolsAppRecord = (app) => {
		target.__VUE_DEVTOOLS_KIT_APP_RECORDS__ = devtoolsAppRecords.value.filter((record) => record.app !== app);
	};
	const activeAppRecord = new Proxy(target.__VUE_DEVTOOLS_KIT_ACTIVE_APP_RECORD__, { get(_target, prop, receiver) {
		if (prop === "value") return target.__VUE_DEVTOOLS_KIT_ACTIVE_APP_RECORD__;
		else if (prop === "id") return target.__VUE_DEVTOOLS_KIT_ACTIVE_APP_RECORD_ID__;
		return target.__VUE_DEVTOOLS_KIT_ACTIVE_APP_RECORD__[prop];
	} });
	function updateAllStates() {
		callStateUpdatedHook({
			...target[STATE_KEY],
			appRecords: devtoolsAppRecords.value,
			activeAppRecordId: activeAppRecord.id,
			tabs: target.__VUE_DEVTOOLS_KIT_CUSTOM_TABS__,
			commands: target.__VUE_DEVTOOLS_KIT_CUSTOM_COMMANDS__
		});
	}
	function setActiveAppRecord(app) {
		target.__VUE_DEVTOOLS_KIT_ACTIVE_APP_RECORD__ = app;
		updateAllStates();
	}
	function setActiveAppRecordId(id) {
		target.__VUE_DEVTOOLS_KIT_ACTIVE_APP_RECORD_ID__ = id;
		updateAllStates();
	}
	const devtoolsState = new Proxy(target[STATE_KEY], {
		get(target$3, property) {
			if (property === "appRecords") return devtoolsAppRecords;
			else if (property === "activeAppRecordId") return activeAppRecord.id;
			else if (property === "tabs") return target.__VUE_DEVTOOLS_KIT_CUSTOM_TABS__;
			else if (property === "commands") return target.__VUE_DEVTOOLS_KIT_CUSTOM_COMMANDS__;
			return target[STATE_KEY][property];
		},
		deleteProperty(target, property) {
			delete target[property];
			return true;
		},
		set(target$4, property, value) {
			target$4[property] = value;
			target[STATE_KEY][property] = value;
			return true;
		}
	});
	function updateDevToolsState(state) {
		const oldState = {
			...target[STATE_KEY],
			appRecords: devtoolsAppRecords.value,
			activeAppRecordId: activeAppRecord.id
		};
		if (oldState.connected !== state.connected && state.connected || oldState.clientConnected !== state.clientConnected && state.clientConnected) callConnectedUpdatedHook(target[STATE_KEY], oldState);
		Object.assign(target[STATE_KEY], state);
		updateAllStates();
	}
	//#endregion
	//#region ../devtools-kit/src/core/open-in-editor/index.ts
	function openInEditor(options = {}) {
		const { file, host, baseUrl = window.location.origin, line = 0, column = 0 } = options;
		if (file) {
			if (host === "chrome-extension") {
				const fileName = file.replace(/\\/g, "\\\\");
				const _baseUrl = window.VUE_DEVTOOLS_CONFIG?.openInEditorHost ?? "/";
				fetch(`${_baseUrl}__open-in-editor?file=${encodeURI(file)}`).then((response) => {
					if (!response.ok) {
						const msg = `Opening component ${fileName} failed`;
						console.log(`%c${msg}`, "color:red");
					}
				});
			} else if (devtoolsState.vitePluginDetected) {
				const _baseUrl = target.__VUE_DEVTOOLS_OPEN_IN_EDITOR_BASE_URL__ ?? baseUrl;
				target.__VUE_INSPECTOR__.openInEditor(_baseUrl, file, line, column);
			}
		}
	}
	//#endregion
	//#region ../devtools-kit/src/ctx/plugin.ts
	target.__VUE_DEVTOOLS_KIT_PLUGIN_BUFFER__ ??= [];
	const devtoolsPluginBuffer = new Proxy(target.__VUE_DEVTOOLS_KIT_PLUGIN_BUFFER__, { get(target, prop, receiver) {
		return Reflect.get(target, prop, receiver);
	} });
	function addDevToolsPluginToBuffer(pluginDescriptor, setupFn) {
		devtoolsPluginBuffer.push([pluginDescriptor, setupFn]);
	}
	//#endregion
	//#region ../devtools-kit/src/core/plugin/plugin-settings.ts
	function _getSettings(settings) {
		const _settings = {};
		Object.keys(settings).forEach((key) => {
			_settings[key] = settings[key].defaultValue;
		});
		return _settings;
	}
	function getPluginLocalKey(pluginId) {
		return `__VUE_DEVTOOLS_NEXT_PLUGIN_SETTINGS__${pluginId}__`;
	}
	function getPluginSettingsOptions(pluginId) {
		return (devtoolsPluginBuffer.find((item) => item[0].id === pluginId && !!item[0]?.settings)?.[0] ?? null)?.settings ?? null;
	}
	function getPluginSettings(pluginId, fallbackValue) {
		const localKey = getPluginLocalKey(pluginId);
		if (localKey) {
			const localSettings = localStorage.getItem(localKey);
			if (localSettings) return JSON.parse(localSettings);
		}
		if (pluginId) return _getSettings((devtoolsPluginBuffer.find((item) => item[0].id === pluginId)?.[0] ?? null)?.settings ?? {});
		return _getSettings(fallbackValue);
	}
	function initPluginSettings(pluginId, settings) {
		const localKey = getPluginLocalKey(pluginId);
		if (!localStorage.getItem(localKey)) localStorage.setItem(localKey, JSON.stringify(_getSettings(settings)));
	}
	function setPluginSettings(pluginId, key, value) {
		const localKey = getPluginLocalKey(pluginId);
		const localSettings = localStorage.getItem(localKey);
		const parsedLocalSettings = JSON.parse(localSettings || "{}");
		const updated = {
			...parsedLocalSettings,
			[key]: value
		};
		localStorage.setItem(localKey, JSON.stringify(updated));
		devtoolsContext.hooks.callHookWith((callbacks) => {
			callbacks.forEach((cb) => cb({
				pluginId,
				key,
				oldValue: parsedLocalSettings[key],
				newValue: value,
				settings: updated
			}));
		}, DevToolsV6PluginAPIHookKeys.SET_PLUGIN_SETTINGS);
	}
	//#endregion
	//#region ../devtools-kit/src/types/hook.ts
	let DevToolsHooks = /* @__PURE__ */ function(DevToolsHooks) {
		DevToolsHooks["APP_INIT"] = "app:init";
		DevToolsHooks["APP_UNMOUNT"] = "app:unmount";
		DevToolsHooks["COMPONENT_UPDATED"] = "component:updated";
		DevToolsHooks["COMPONENT_ADDED"] = "component:added";
		DevToolsHooks["COMPONENT_REMOVED"] = "component:removed";
		DevToolsHooks["COMPONENT_EMIT"] = "component:emit";
		DevToolsHooks["PERFORMANCE_START"] = "perf:start";
		DevToolsHooks["PERFORMANCE_END"] = "perf:end";
		DevToolsHooks["ADD_ROUTE"] = "router:add-route";
		DevToolsHooks["REMOVE_ROUTE"] = "router:remove-route";
		DevToolsHooks["RENDER_TRACKED"] = "render:tracked";
		DevToolsHooks["RENDER_TRIGGERED"] = "render:triggered";
		DevToolsHooks["APP_CONNECTED"] = "app:connected";
		DevToolsHooks["SETUP_DEVTOOLS_PLUGIN"] = "devtools-plugin:setup";
		return DevToolsHooks;
	}({});
	//#endregion
	//#region ../devtools-kit/src/hook/index.ts
	const devtoolsHooks = target.__VUE_DEVTOOLS_HOOK ??= createHooks();
	const on = {
		vueAppInit(fn) {
			devtoolsHooks.hook(DevToolsHooks.APP_INIT, fn);
		},
		vueAppUnmount(fn) {
			devtoolsHooks.hook(DevToolsHooks.APP_UNMOUNT, fn);
		},
		vueAppConnected(fn) {
			devtoolsHooks.hook(DevToolsHooks.APP_CONNECTED, fn);
		},
		componentAdded(fn) {
			return devtoolsHooks.hook(DevToolsHooks.COMPONENT_ADDED, fn);
		},
		componentEmit(fn) {
			return devtoolsHooks.hook(DevToolsHooks.COMPONENT_EMIT, fn);
		},
		componentUpdated(fn) {
			return devtoolsHooks.hook(DevToolsHooks.COMPONENT_UPDATED, fn);
		},
		componentRemoved(fn) {
			return devtoolsHooks.hook(DevToolsHooks.COMPONENT_REMOVED, fn);
		},
		setupDevtoolsPlugin(fn) {
			devtoolsHooks.hook(DevToolsHooks.SETUP_DEVTOOLS_PLUGIN, fn);
		},
		perfStart(fn) {
			return devtoolsHooks.hook(DevToolsHooks.PERFORMANCE_START, fn);
		},
		perfEnd(fn) {
			return devtoolsHooks.hook(DevToolsHooks.PERFORMANCE_END, fn);
		}
	};
	function createDevToolsHook() {
		return {
			id: "vue-devtools-next",
			devtoolsVersion: "7.0",
			enabled: false,
			appRecords: [],
			apps: [],
			events: /* @__PURE__ */ new Map(),
			on(event, fn) {
				if (!this.events.has(event)) this.events.set(event, []);
				this.events.get(event)?.push(fn);
				return () => this.off(event, fn);
			},
			once(event, fn) {
				const onceFn = (...args) => {
					this.off(event, onceFn);
					fn(...args);
				};
				this.on(event, onceFn);
				return [event, onceFn];
			},
			off(event, fn) {
				if (this.events.has(event)) {
					const eventCallbacks = this.events.get(event);
					const index = eventCallbacks.indexOf(fn);
					if (index !== -1) eventCallbacks.splice(index, 1);
				}
			},
			emit(event, ...payload) {
				if (this.events.has(event)) this.events.get(event).forEach((fn) => fn(...payload));
			}
		};
	}
	function subscribeDevToolsHook(hook) {
		hook.on(DevToolsHooks.APP_INIT, (app, version, types) => {
			if (app?._instance?.type?.devtools?.hide) return;
			devtoolsHooks.callHook(DevToolsHooks.APP_INIT, app, version, types);
		});
		hook.on(DevToolsHooks.APP_UNMOUNT, (app) => {
			devtoolsHooks.callHook(DevToolsHooks.APP_UNMOUNT, app);
		});
		hook.on(DevToolsHooks.COMPONENT_ADDED, async (app, uid, parentUid, component) => {
			if (app?._instance?.type?.devtools?.hide || devtoolsState.highPerfModeEnabled) return;
			if (!app || typeof uid !== "number" && !uid || !component) return;
			devtoolsHooks.callHook(DevToolsHooks.COMPONENT_ADDED, app, uid, parentUid, component);
		});
		hook.on(DevToolsHooks.COMPONENT_UPDATED, (app, uid, parentUid, component) => {
			if (!app || typeof uid !== "number" && !uid || !component || devtoolsState.highPerfModeEnabled) return;
			devtoolsHooks.callHook(DevToolsHooks.COMPONENT_UPDATED, app, uid, parentUid, component);
		});
		hook.on(DevToolsHooks.COMPONENT_REMOVED, async (app, uid, parentUid, component) => {
			if (!app || typeof uid !== "number" && !uid || !component || devtoolsState.highPerfModeEnabled) return;
			devtoolsHooks.callHook(DevToolsHooks.COMPONENT_REMOVED, app, uid, parentUid, component);
		});
		hook.on(DevToolsHooks.COMPONENT_EMIT, async (app, instance, event, params) => {
			if (!app || !instance || devtoolsState.highPerfModeEnabled) return;
			devtoolsHooks.callHook(DevToolsHooks.COMPONENT_EMIT, app, instance, event, params);
		});
		hook.on(DevToolsHooks.PERFORMANCE_START, (app, uid, vm, type, time) => {
			if (!app || devtoolsState.highPerfModeEnabled) return;
			devtoolsHooks.callHook(DevToolsHooks.PERFORMANCE_START, app, uid, vm, type, time);
		});
		hook.on(DevToolsHooks.PERFORMANCE_END, (app, uid, vm, type, time) => {
			if (!app || devtoolsState.highPerfModeEnabled) return;
			devtoolsHooks.callHook(DevToolsHooks.PERFORMANCE_END, app, uid, vm, type, time);
		});
		hook.on(DevToolsHooks.SETUP_DEVTOOLS_PLUGIN, (pluginDescriptor, setupFn, options) => {
			if (options?.target === "legacy") return;
			devtoolsHooks.callHook(DevToolsHooks.SETUP_DEVTOOLS_PLUGIN, pluginDescriptor, setupFn);
		});
	}
	const hook = {
		on,
		setupDevToolsPlugin(pluginDescriptor, setupFn) {
			return devtoolsHooks.callHook(DevToolsHooks.SETUP_DEVTOOLS_PLUGIN, pluginDescriptor, setupFn);
		}
	};
	//#endregion
	//#region ../devtools-kit/src/api/v6/index.ts
	var DevToolsV6PluginAPI = class {
		constructor({ plugin, ctx }) {
			this.hooks = ctx.hooks;
			this.plugin = plugin;
		}
		get on() {
			return {
				visitComponentTree: (handler) => {
					this.hooks.hook(DevToolsV6PluginAPIHookKeys.VISIT_COMPONENT_TREE, handler);
				},
				inspectComponent: (handler) => {
					this.hooks.hook(DevToolsV6PluginAPIHookKeys.INSPECT_COMPONENT, handler);
				},
				editComponentState: (handler) => {
					this.hooks.hook(DevToolsV6PluginAPIHookKeys.EDIT_COMPONENT_STATE, handler);
				},
				getInspectorTree: (handler) => {
					this.hooks.hook(DevToolsV6PluginAPIHookKeys.GET_INSPECTOR_TREE, handler);
				},
				getInspectorState: (handler) => {
					this.hooks.hook(DevToolsV6PluginAPIHookKeys.GET_INSPECTOR_STATE, handler);
				},
				editInspectorState: (handler) => {
					this.hooks.hook(DevToolsV6PluginAPIHookKeys.EDIT_INSPECTOR_STATE, handler);
				},
				inspectTimelineEvent: (handler) => {
					this.hooks.hook(DevToolsV6PluginAPIHookKeys.INSPECT_TIMELINE_EVENT, handler);
				},
				timelineCleared: (handler) => {
					this.hooks.hook(DevToolsV6PluginAPIHookKeys.TIMELINE_CLEARED, handler);
				},
				setPluginSettings: (handler) => {
					this.hooks.hook(DevToolsV6PluginAPIHookKeys.SET_PLUGIN_SETTINGS, handler);
				}
			};
		}
		notifyComponentUpdate(instance) {
			if (devtoolsState.highPerfModeEnabled) return;
			const inspector = getActiveInspectors().find((i) => i.packageName === this.plugin.descriptor.packageName);
			if (inspector?.id) {
				if (instance) {
					const args = [
						instance.appContext.app,
						instance.uid,
						instance.parent?.uid,
						instance
					];
					devtoolsHooks.callHook(DevToolsHooks.COMPONENT_UPDATED, ...args);
				} else devtoolsHooks.callHook(DevToolsHooks.COMPONENT_UPDATED);
				this.hooks.callHook(DevToolsContextHookKeys.SEND_INSPECTOR_STATE, {
					inspectorId: inspector.id,
					plugin: this.plugin
				});
			}
		}
		addInspector(options) {
			this.hooks.callHook(DevToolsContextHookKeys.ADD_INSPECTOR, {
				inspector: options,
				plugin: this.plugin
			});
			if (this.plugin.descriptor.settings) initPluginSettings(options.id, this.plugin.descriptor.settings);
		}
		sendInspectorTree(inspectorId) {
			if (devtoolsState.highPerfModeEnabled) return;
			this.hooks.callHook(DevToolsContextHookKeys.SEND_INSPECTOR_TREE, {
				inspectorId,
				plugin: this.plugin
			});
		}
		sendInspectorState(inspectorId) {
			if (devtoolsState.highPerfModeEnabled) return;
			this.hooks.callHook(DevToolsContextHookKeys.SEND_INSPECTOR_STATE, {
				inspectorId,
				plugin: this.plugin
			});
		}
		selectInspectorNode(inspectorId, nodeId) {
			this.hooks.callHook(DevToolsContextHookKeys.CUSTOM_INSPECTOR_SELECT_NODE, {
				inspectorId,
				nodeId,
				plugin: this.plugin
			});
		}
		visitComponentTree(payload) {
			return this.hooks.callHook(DevToolsV6PluginAPIHookKeys.VISIT_COMPONENT_TREE, payload);
		}
		now() {
			if (devtoolsState.highPerfModeEnabled) return 0;
			return Date.now();
		}
		addTimelineLayer(options) {
			this.hooks.callHook(DevToolsContextHookKeys.TIMELINE_LAYER_ADDED, {
				options,
				plugin: this.plugin
			});
		}
		addTimelineEvent(options) {
			if (devtoolsState.highPerfModeEnabled) return;
			this.hooks.callHook(DevToolsContextHookKeys.TIMELINE_EVENT_ADDED, {
				options,
				plugin: this.plugin
			});
		}
		getSettings(pluginId) {
			return getPluginSettings(pluginId ?? this.plugin.descriptor.id, this.plugin.descriptor.settings);
		}
		getComponentInstances(app) {
			return this.hooks.callHook(DevToolsContextHookKeys.GET_COMPONENT_INSTANCES, { app });
		}
		getComponentBounds(instance) {
			return this.hooks.callHook(DevToolsContextHookKeys.GET_COMPONENT_BOUNDS, { instance });
		}
		getComponentName(instance) {
			return this.hooks.callHook(DevToolsContextHookKeys.GET_COMPONENT_NAME, { instance });
		}
		highlightElement(instance) {
			const uid = instance.__VUE_DEVTOOLS_NEXT_UID__;
			return this.hooks.callHook(DevToolsContextHookKeys.COMPONENT_HIGHLIGHT, { uid });
		}
		unhighlightElement() {
			return this.hooks.callHook(DevToolsContextHookKeys.COMPONENT_UNHIGHLIGHT);
		}
	};
	//#endregion
	//#region ../devtools-kit/src/api/index.ts
	const DevToolsPluginAPI = DevToolsV6PluginAPI;
	//#endregion
	//#region ../devtools-kit/src/core/component/state/constants.ts
	const vueBuiltins = new Set([
		"nextTick",
		"defineComponent",
		"defineAsyncComponent",
		"defineCustomElement",
		"ref",
		"computed",
		"reactive",
		"readonly",
		"watchEffect",
		"watchPostEffect",
		"watchSyncEffect",
		"watch",
		"isRef",
		"unref",
		"toRef",
		"toRefs",
		"isProxy",
		"isReactive",
		"isReadonly",
		"shallowRef",
		"triggerRef",
		"customRef",
		"shallowReactive",
		"shallowReadonly",
		"toRaw",
		"markRaw",
		"effectScope",
		"getCurrentScope",
		"onScopeDispose",
		"onMounted",
		"onUpdated",
		"onUnmounted",
		"onBeforeMount",
		"onBeforeUpdate",
		"onBeforeUnmount",
		"onErrorCaptured",
		"onRenderTracked",
		"onRenderTriggered",
		"onActivated",
		"onDeactivated",
		"onServerPrefetch",
		"provide",
		"inject",
		"h",
		"mergeProps",
		"cloneVNode",
		"isVNode",
		"resolveComponent",
		"resolveDirective",
		"withDirectives",
		"withModifiers"
	]);
	const fnTypeRE = /^(?:function|class) (\w+)/;
	const UNDEFINED = "__vue_devtool_undefined__";
	const INFINITY = "__vue_devtool_infinity__";
	const NEGATIVE_INFINITY = "__vue_devtool_negative_infinity__";
	const NAN = "__vue_devtool_nan__";
	const ESC = {
		"<": "&lt;",
		">": "&gt;",
		"\"": "&quot;",
		"&": "&amp;"
	};
	//#endregion
	//#region ../devtools-kit/src/core/component/state/is.ts
	function isRef(raw) {
		return !!raw.__v_isRef;
	}
	function isComputed(raw) {
		return isRef(raw) && !!raw.effect;
	}
	function isReactive(raw) {
		return !!raw.__v_isReactive;
	}
	function isReadOnly(raw) {
		return !!raw.__v_isReadonly;
	}
	//#endregion
	//#region ../devtools-kit/src/core/component/state/util.ts
	const tokenMap = {
		[UNDEFINED]: "undefined",
		[NAN]: "NaN",
		[INFINITY]: "Infinity",
		[NEGATIVE_INFINITY]: "-Infinity"
	};
	Object.entries(tokenMap).reduce((acc, [key, value]) => {
		acc[value] = key;
		return acc;
	}, {});
	/**
	* Convert prop type constructor to string.
	*/
	function getPropType(type) {
		if (Array.isArray(type)) return type.map((t) => getPropType(t)).join(" or ");
		if (type == null) return "null";
		const match = type.toString().match(fnTypeRE);
		return typeof type === "function" ? match && match[1] || "any" : "any";
	}
	function getSetupStateType(raw) {
		try {
			return {
				ref: isRef(raw),
				computed: isComputed(raw),
				reactive: isReactive(raw),
				readonly: isReadOnly(raw)
			};
		} catch {
			return {
				ref: false,
				computed: false,
				reactive: false,
				readonly: false
			};
		}
	}
	function toRaw(value) {
		if (value?.__v_raw) return value.__v_raw;
		return value;
	}
	function escape(s) {
		return s.replace(/[<>"&]/g, (s) => {
			return ESC[s] || s;
		});
	}
	//#endregion
	//#region ../devtools-kit/src/core/component/state/process.ts
	function mergeOptions(to, from, instance) {
		if (typeof from === "function") from = from.options;
		if (!from) return to;
		const { mixins, extends: extendsOptions } = from;
		extendsOptions && mergeOptions(to, extendsOptions, instance);
		mixins && mixins.forEach((m) => mergeOptions(to, m, instance));
		for (const key of ["computed", "inject"]) if (Object.prototype.hasOwnProperty.call(from, key)) {
			to[key] ??= {};
			Object.assign(to[key], from[key]);
		}
		return to;
	}
	function resolveMergedOptions(instance) {
		const raw = instance?.type;
		if (!raw) return {};
		const { mixins, extends: extendsOptions } = raw;
		const globalMixins = instance.appContext.mixins;
		if (!globalMixins.length && !mixins && !extendsOptions) return raw;
		const options = {};
		globalMixins.forEach((m) => mergeOptions(options, m, instance));
		mergeOptions(options, raw, instance);
		return options;
	}
	/**
	* Process the props of an instance.
	* Make sure return a plain object because window.postMessage()
	* will throw an Error if the passed object contains Functions.
	*
	*/
	function processProps(instance) {
		const props = [];
		const propDefinitions = instance?.type?.props;
		for (const key in instance?.props) {
			const propDefinition = propDefinitions ? propDefinitions[key] : null;
			const camelizeKey = camelize(key);
			props.push({
				type: "props",
				key: camelizeKey,
				value: returnError(() => instance.props[key]),
				editable: true,
				meta: propDefinition ? {
					type: propDefinition.type ? getPropType(propDefinition.type) : "any",
					required: !!propDefinition.required,
					...propDefinition.default ? { default: propDefinition.default.toString() } : {}
				} : { type: "invalid" }
			});
		}
		return props;
	}
	/**
	* Process state, filtering out props and "clean" the result
	* with a JSON dance. This removes functions which can cause
	* errors during structured clone used by window.postMessage.
	*
	*/
	function processState(instance) {
		const type = instance.type;
		const props = type?.props;
		const getters = type.vuex && type.vuex.getters;
		const computedDefs = type.computed;
		const data = {
			...instance.data,
			...instance.renderContext
		};
		return Object.keys(data).filter((key) => !(props && key in props) && !(getters && key in getters) && !(computedDefs && key in computedDefs)).map((key) => ({
			key,
			type: "data",
			value: returnError(() => data[key]),
			editable: true
		}));
	}
	function getStateTypeAndName(info) {
		const stateType = info.computed ? "computed" : info.ref ? "ref" : info.reactive ? "reactive" : null;
		return {
			stateType,
			stateTypeName: stateType ? `${stateType.charAt(0).toUpperCase()}${stateType.slice(1)}` : null
		};
	}
	function processSetupState(instance) {
		const raw = instance.devtoolsRawSetupState || {};
		return Object.keys(instance.setupState).filter((key) => !vueBuiltins.has(key) && key.split(/(?=[A-Z])/)[0] !== "use").map((key) => {
			const value = returnError(() => toRaw(instance.setupState[key]));
			const accessError = value instanceof Error;
			const rawData = raw[key];
			let result;
			let isOtherType = accessError || typeof value === "function" || ensurePropertyExists(value, "render") && typeof value.render === "function" || ensurePropertyExists(value, "__asyncLoader") && typeof value.__asyncLoader === "function" || typeof value === "object" && value && ("setup" in value || "props" in value) || /^v[A-Z]/.test(key);
			if (rawData && !accessError) {
				const info = getSetupStateType(rawData);
				const { stateType, stateTypeName } = getStateTypeAndName(info);
				const isState = info.ref || info.computed || info.reactive;
				const raw = ensurePropertyExists(rawData, "effect") ? rawData.effect?.raw?.toString() || rawData.effect?.fn?.toString() : null;
				if (stateType) isOtherType = false;
				result = {
					...stateType ? {
						stateType,
						stateTypeName
					} : {},
					...raw ? { raw } : {},
					editable: isState && !info.readonly
				};
			}
			return {
				key,
				value,
				type: isOtherType ? "setup (other)" : "setup",
				...result
			};
		});
	}
	/**
	* Process the computed properties of an instance.
	*/
	function processComputed(instance, mergedType) {
		const type = mergedType;
		const computed = [];
		const defs = type.computed || {};
		for (const key in defs) {
			const def = defs[key];
			const type = typeof def === "function" && def.vuex ? "vuex bindings" : "computed";
			computed.push({
				type,
				key,
				value: returnError(() => instance?.proxy?.[key]),
				editable: typeof def.set === "function"
			});
		}
		return computed;
	}
	function processAttrs(instance) {
		return Object.keys(instance.attrs).map((key) => ({
			type: "attrs",
			key,
			value: returnError(() => instance.attrs[key])
		}));
	}
	function processProvide(instance) {
		return Reflect.ownKeys(instance.provides).map((key) => ({
			type: "provided",
			key: key.toString(),
			value: returnError(() => instance.provides[key])
		}));
	}
	const hasOwnProperty = Object.prototype.hasOwnProperty;
	const hasOwn = (val, key) => hasOwnProperty.call(val, key);
	function processInject(instance, mergedType) {
		if (!mergedType?.inject) return [];
		let keys;
		if (Array.isArray(mergedType.inject)) keys = mergedType.inject.map((key) => ({
			key,
			originalKey: key
		}));
		else keys = Reflect.ownKeys(mergedType.inject).map((key) => {
			const value = mergedType.inject[key];
			let originalKey;
			if (typeof value === "string" || typeof value === "symbol") originalKey = value;
			else originalKey = value.from ?? key;
			return {
				key,
				originalKey
			};
		});
		return keys.map(({ key, originalKey }) => ({
			type: "injected",
			key: key !== originalKey ? `${String(originalKey)} ➞ ${String(key)}` : String(key),
			value: returnError(() => hasOwn(instance.ctx, key) ? instance.ctx[key] : void 0)
		}));
	}
	function processRefs(instance) {
		return Object.keys(instance.refs).map((key) => ({
			type: "template refs",
			key,
			value: returnError(() => instance.refs[key])
		}));
	}
	const vnodeEvents = new Set([
		"vnode-before-mount",
		"vnode-mounted",
		"vnode-before-update",
		"vnode-updated",
		"vnode-before-unmount",
		"vnode-unmounted"
	]);
	function processEventListeners(instance) {
		const emitsDefinition = instance.type.emits;
		const declaredEmits = Array.isArray(emitsDefinition) ? emitsDefinition : Object.keys(emitsDefinition ?? {});
		const keys = Object.keys(instance?.vnode?.props ?? {});
		const result = [];
		for (const key of keys) {
			const [prefix, ...eventNameParts] = key.split(/(?=[A-Z])/);
			if (prefix === "on") {
				const eventName = eventNameParts.join("-").toLowerCase();
				const isBuiltIn = vnodeEvents.has(eventName);
				const isDeclared = declaredEmits.includes(eventName) || declaredEmits.includes(camelize(eventName));
				const text = isBuiltIn ? "✅ Built-in" : isDeclared ? "✅ Declared" : "⚠️ Not declared";
				result.push({
					type: "event listeners",
					key: eventName,
					value: { _custom: {
						displayText: text,
						key: text,
						value: text,
						tooltipText: isBuiltIn ? `The event <code>${escape(eventName)}</code> is part of Vue and doesn't need to be declared by the component` : !isDeclared ? `The event <code>${escape(eventName)}</code> is not declared in the <code>emits</code> option. It will leak into the component's attributes (<code>$attrs</code>).` : null
					} }
				});
			}
		}
		return result;
	}
	function processInstanceState(instance) {
		const mergedType = resolveMergedOptions(instance);
		return processProps(instance).concat(processState(instance), processSetupState(instance), processComputed(instance, mergedType), processAttrs(instance), processProvide(instance), processInject(instance, mergedType), processRefs(instance), processEventListeners(instance));
	}
	//#endregion
	//#region ../devtools-kit/src/core/component/state/index.ts
	function getInstanceState(params) {
		const instance = getComponentInstance(activeAppRecord.value, params.instanceId);
		return {
			id: getUniqueComponentId(instance),
			name: getInstanceName(instance),
			file: instance?.type?.__file,
			state: processInstanceState(instance),
			instance
		};
	}
	//#endregion
	//#region ../devtools-kit/src/core/component/tree/filter.ts
	var ComponentFilter = class {
		constructor(filter) {
			this.filter = filter || "";
		}
		/**
		* Check if an instance is qualified.
		*
		* @param {Vue|Vnode} instance
		* @return {boolean}
		*/
		isQualified(instance) {
			const name = getInstanceName(instance);
			return classify(name).toLowerCase().includes(this.filter) || kebabize(name).toLowerCase().includes(this.filter);
		}
	};
	function createComponentFilter(filterText) {
		return new ComponentFilter(filterText);
	}
	//#endregion
	//#region ../devtools-kit/src/core/component/tree/walker.ts
	var ComponentWalker = class {
		constructor(options) {
			this.captureIds = /* @__PURE__ */ new Map();
			const { filterText = "", maxDepth, recursively, api } = options;
			this.componentFilter = createComponentFilter(filterText);
			this.maxDepth = maxDepth;
			this.recursively = recursively;
			this.api = api;
		}
		getComponentTree(instance) {
			this.captureIds = /* @__PURE__ */ new Map();
			return this.findQualifiedChildren(instance, 0);
		}
		getComponentParents(instance) {
			this.captureIds = /* @__PURE__ */ new Map();
			const parents = [];
			this.captureId(instance);
			let parent = instance;
			while (parent = parent.parent) {
				this.captureId(parent);
				parents.push(parent);
			}
			return parents;
		}
		captureId(instance) {
			if (!instance) return null;
			const id = instance.__VUE_DEVTOOLS_NEXT_UID__ != null ? instance.__VUE_DEVTOOLS_NEXT_UID__ : getUniqueComponentId(instance);
			instance.__VUE_DEVTOOLS_NEXT_UID__ = id;
			if (this.captureIds.has(id)) return null;
			else this.captureIds.set(id, void 0);
			this.mark(instance);
			return id;
		}
		/**
		* Capture the meta information of an instance. (recursive)
		*
		* @param {Vue} instance
		* @return {object}
		*/
		async capture(instance, depth) {
			if (!instance) return null;
			const id = this.captureId(instance);
			const name = getInstanceName(instance);
			const children = this.getInternalInstanceChildren(instance.subTree).filter((child) => !isBeingDestroyed(child));
			const parents = this.getComponentParents(instance) || [];
			const inactive = !!instance.isDeactivated || parents.some((parent) => parent.isDeactivated);
			const treeNode = {
				uid: instance.uid,
				id,
				name,
				renderKey: getRenderKey(instance.vnode ? instance.vnode.key : null),
				inactive,
				children: [],
				hasChildren: !!children.length,
				isFragment: isFragment(instance),
				tags: typeof instance.type !== "function" ? [] : [{
					label: "functional",
					textColor: 5592405,
					backgroundColor: 15658734
				}],
				autoOpen: this.recursively,
				file: instance.type.__file || ""
			};
			if (depth < this.maxDepth || instance.type.__isKeepAlive || parents.some((parent) => parent.type.__isKeepAlive)) treeNode.children = await Promise.all(children.map((child) => this.capture(child, depth + 1)).filter(Boolean));
			if (this.isKeepAlive(instance)) {
				const cachedComponents = this.getKeepAliveCachedInstances(instance);
				const childrenIds = children.map((child) => child.__VUE_DEVTOOLS_NEXT_UID__);
				for (const cachedChild of cachedComponents) if (!childrenIds.includes(cachedChild.__VUE_DEVTOOLS_NEXT_UID__)) {
					const node = await this.capture({
						...cachedChild,
						isDeactivated: true
					}, depth + 1);
					if (node) treeNode.children.push(node);
				}
			}
			const firstElement = getRootElementsFromComponentInstance(instance)[0];
			if (firstElement?.parentElement) {
				const parentInstance = instance.parent;
				const parentRootElements = parentInstance ? getRootElementsFromComponentInstance(parentInstance) : [];
				let el = firstElement;
				const indexList = [];
				do {
					indexList.push(Array.from(el.parentElement.childNodes).indexOf(el));
					el = el.parentElement;
				} while (el.parentElement && parentRootElements.length && !parentRootElements.includes(el));
				treeNode.domOrder = indexList.reverse();
			} else treeNode.domOrder = [-1];
			if (instance.suspense?.suspenseKey) {
				treeNode.tags.push({
					label: instance.suspense.suspenseKey,
					backgroundColor: 14979812,
					textColor: 16777215
				});
				this.mark(instance, true);
			}
			this.api.visitComponentTree({
				treeNode,
				componentInstance: instance,
				app: instance.appContext.app,
				filter: this.componentFilter.filter
			});
			return treeNode;
		}
		/**
		* Find qualified children from a single instance.
		* If the instance itself is qualified, just return itself.
		* This is ok because [].concat works in both cases.
		*
		* @param {Vue|Vnode} instance
		* @return {Vue|Array}
		*/
		async findQualifiedChildren(instance, depth) {
			if (this.componentFilter.isQualified(instance) && !instance.type.devtools?.hide) return [await this.capture(instance, depth)];
			else if (instance.subTree) {
				const list = this.isKeepAlive(instance) ? this.getKeepAliveCachedInstances(instance) : this.getInternalInstanceChildren(instance.subTree);
				return this.findQualifiedChildrenFromList(list, depth);
			} else return [];
		}
		/**
		* Iterate through an array of instances and flatten it into
		* an array of qualified instances. This is a depth-first
		* traversal - e.g. if an instance is not matched, we will
		* recursively go deeper until a qualified child is found.
		*
		* @param {Array} instances
		* @return {Array}
		*/
		async findQualifiedChildrenFromList(instances, depth) {
			instances = instances.filter((child) => !isBeingDestroyed(child) && !child.type.devtools?.hide);
			if (!this.componentFilter.filter) return Promise.all(instances.map((child) => this.capture(child, depth)));
			else return Array.prototype.concat.apply([], await Promise.all(instances.map((i) => this.findQualifiedChildren(i, depth))));
		}
		/**
		* Get children from a component instance.
		*/
		getInternalInstanceChildren(subTree, suspense = null) {
			const list = [];
			if (subTree) {
				if (subTree.component) !suspense ? list.push(subTree.component) : list.push({
					...subTree.component,
					suspense
				});
				else if (subTree.suspense) {
					const suspenseKey = !subTree.suspense.isInFallback ? "suspense default" : "suspense fallback";
					list.push(...this.getInternalInstanceChildren(subTree.suspense.activeBranch, {
						...subTree.suspense,
						suspenseKey
					}));
				} else if (Array.isArray(subTree.children)) subTree.children.forEach((childSubTree) => {
					if (childSubTree.component) !suspense ? list.push(childSubTree.component) : list.push({
						...childSubTree.component,
						suspense
					});
					else list.push(...this.getInternalInstanceChildren(childSubTree, suspense));
				});
			}
			return list.filter((child) => !isBeingDestroyed(child) && !child.type.devtools?.hide);
		}
		/**
		* Mark an instance as captured and store it in the instance map.
		*
		* @param {Vue} instance
		*/
		mark(instance, force = false) {
			const instanceMap = getAppRecord(instance).instanceMap;
			if (force || !instanceMap.has(instance.__VUE_DEVTOOLS_NEXT_UID__)) {
				instanceMap.set(instance.__VUE_DEVTOOLS_NEXT_UID__, instance);
				activeAppRecord.value.instanceMap = instanceMap;
			}
		}
		isKeepAlive(instance) {
			return instance.type.__isKeepAlive && instance.__v_cache;
		}
		getKeepAliveCachedInstances(instance) {
			return Array.from(instance.__v_cache.values()).map((vnode) => vnode.component).filter(Boolean);
		}
	};
	//#endregion
	//#region ../devtools-kit/src/core/timeline/perf.ts
	const markEndQueue = /* @__PURE__ */ new Map();
	const PERFORMANCE_EVENT_LAYER_ID = "performance";
	async function performanceMarkStart(api, app, uid, vm, type, time) {
		const appRecord = await getAppRecord(app);
		if (!appRecord) return;
		const componentName = getInstanceName(vm) || "Unknown Component";
		const groupId = devtoolsState.perfUniqueGroupId++;
		const groupKey = `${uid}-${type}`;
		appRecord.perfGroupIds.set(groupKey, {
			groupId,
			time
		});
		await api.addTimelineEvent({
			layerId: PERFORMANCE_EVENT_LAYER_ID,
			event: {
				time: Date.now(),
				data: {
					component: componentName,
					type,
					measure: "start"
				},
				title: componentName,
				subtitle: type,
				groupId
			}
		});
		if (markEndQueue.has(groupKey)) {
			const { app, uid, instance, type, time } = markEndQueue.get(groupKey);
			markEndQueue.delete(groupKey);
			await performanceMarkEnd(api, app, uid, instance, type, time);
		}
	}
	function performanceMarkEnd(api, app, uid, vm, type, time) {
		const appRecord = getAppRecord(app);
		if (!appRecord) return;
		const componentName = getInstanceName(vm) || "Unknown Component";
		const groupKey = `${uid}-${type}`;
		const groupInfo = appRecord.perfGroupIds.get(groupKey);
		if (groupInfo) {
			const groupId = groupInfo.groupId;
			const duration = time - groupInfo.time;
			api.addTimelineEvent({
				layerId: PERFORMANCE_EVENT_LAYER_ID,
				event: {
					time: Date.now(),
					data: {
						component: componentName,
						type,
						measure: "end",
						duration: { _custom: {
							type: "Duration",
							value: duration,
							display: `${duration} ms`
						} }
					},
					title: componentName,
					subtitle: type,
					groupId
				}
			});
		} else markEndQueue.set(groupKey, {
			app,
			uid,
			instance: vm,
			type,
			time
		});
	}
	//#endregion
	//#region ../devtools-kit/src/core/timeline/index.ts
	const COMPONENT_EVENT_LAYER_ID = "component-event";
	function setupBuiltinTimelineLayers(api) {
		if (!isBrowser) return;
		api.addTimelineLayer({
			id: "mouse",
			label: "Mouse",
			color: 10768815
		});
		[
			"mousedown",
			"mouseup",
			"click",
			"dblclick"
		].forEach((eventType) => {
			if (!devtoolsState.timelineLayersState.recordingState || !devtoolsState.timelineLayersState.mouseEventEnabled) return;
			window.addEventListener(eventType, async (event) => {
				await api.addTimelineEvent({
					layerId: "mouse",
					event: {
						time: Date.now(),
						data: {
							type: eventType,
							x: event.clientX,
							y: event.clientY
						},
						title: eventType
					}
				});
			}, {
				capture: true,
				passive: true
			});
		});
		api.addTimelineLayer({
			id: "keyboard",
			label: "Keyboard",
			color: 8475055
		});
		[
			"keyup",
			"keydown",
			"keypress"
		].forEach((eventType) => {
			window.addEventListener(eventType, async (event) => {
				if (!devtoolsState.timelineLayersState.recordingState || !devtoolsState.timelineLayersState.keyboardEventEnabled) return;
				await api.addTimelineEvent({
					layerId: "keyboard",
					event: {
						time: Date.now(),
						data: {
							type: eventType,
							key: event.key,
							ctrlKey: event.ctrlKey,
							shiftKey: event.shiftKey,
							altKey: event.altKey,
							metaKey: event.metaKey
						},
						title: event.key
					}
				});
			}, {
				capture: true,
				passive: true
			});
		});
		api.addTimelineLayer({
			id: COMPONENT_EVENT_LAYER_ID,
			label: "Component events",
			color: 5226637
		});
		hook.on.componentEmit(async (app, instance, event, params) => {
			if (!devtoolsState.timelineLayersState.recordingState || !devtoolsState.timelineLayersState.componentEventEnabled) return;
			const appRecord = await getAppRecord(app);
			if (!appRecord) return;
			const componentId = `${appRecord.id}:${instance.uid}`;
			const componentName = getInstanceName(instance) || "Unknown Component";
			api.addTimelineEvent({
				layerId: COMPONENT_EVENT_LAYER_ID,
				event: {
					time: Date.now(),
					data: {
						component: { _custom: {
							type: "component-definition",
							display: componentName
						} },
						event,
						params
					},
					title: event,
					subtitle: `by ${componentName}`,
					meta: { componentId }
				}
			});
		});
		api.addTimelineLayer({
			id: "performance",
			label: PERFORMANCE_EVENT_LAYER_ID,
			color: 4307050
		});
		hook.on.perfStart((app, uid, vm, type, time) => {
			if (!devtoolsState.timelineLayersState.recordingState || !devtoolsState.timelineLayersState.performanceEventEnabled) return;
			performanceMarkStart(api, app, uid, vm, type, time);
		});
		hook.on.perfEnd((app, uid, vm, type, time) => {
			if (!devtoolsState.timelineLayersState.recordingState || !devtoolsState.timelineLayersState.performanceEventEnabled) return;
			performanceMarkEnd(api, app, uid, vm, type, time);
		});
	}
	//#endregion
	//#region ../devtools-kit/src/core/vm/index.ts
	const MAX_$VM = 10;
	const $vmQueue = [];
	function exposeInstanceToWindow(componentInstance) {
		if (typeof window === "undefined") return;
		const win = window;
		if (!componentInstance) return;
		win.$vm = componentInstance;
		if ($vmQueue[0] !== componentInstance) {
			if ($vmQueue.length >= MAX_$VM) $vmQueue.pop();
			for (let i = $vmQueue.length; i > 0; i--) win[`$vm${i}`] = $vmQueue[i] = $vmQueue[i - 1];
			win.$vm0 = $vmQueue[0] = componentInstance;
		}
	}
	//#endregion
	//#region ../devtools-kit/src/core/plugin/components.ts
	const INSPECTOR_ID = "components";
	function createComponentsDevToolsPlugin(app) {
		const descriptor = {
			id: INSPECTOR_ID,
			label: "Components",
			app
		};
		const setupFn = (api) => {
			api.addInspector({
				id: INSPECTOR_ID,
				label: "Components",
				treeFilterPlaceholder: "Search components"
			});
			setupBuiltinTimelineLayers(api);
			api.on.getInspectorTree(async (payload) => {
				if (payload.app === app && payload.inspectorId === INSPECTOR_ID) {
					const instance = getComponentInstance(activeAppRecord.value, payload.instanceId);
					if (instance) payload.rootNodes = await new ComponentWalker({
						filterText: payload.filter,
						maxDepth: 100,
						recursively: false,
						api
					}).getComponentTree(instance);
				}
			});
			api.on.getInspectorState(async (payload) => {
				if (payload.app === app && payload.inspectorId === INSPECTOR_ID) {
					const result = getInstanceState({ instanceId: payload.nodeId });
					const componentInstance = result.instance;
					const _payload = {
						componentInstance,
						app: result.instance?.appContext.app,
						instanceData: result
					};
					devtoolsContext.hooks.callHookWith((callbacks) => {
						callbacks.forEach((cb) => cb(_payload));
					}, DevToolsV6PluginAPIHookKeys.INSPECT_COMPONENT);
					payload.state = result;
					exposeInstanceToWindow(componentInstance);
				}
			});
			api.on.editInspectorState(async (payload) => {
				if (payload.app === app && payload.inspectorId === INSPECTOR_ID) {
					editState(payload);
					await api.sendInspectorState("components");
				}
			});
			const debounceSendInspectorTree = debounce(() => {
				api.sendInspectorTree(INSPECTOR_ID);
			}, 120);
			const debounceSendInspectorState = debounce(() => {
				api.sendInspectorState(INSPECTOR_ID);
			}, 120);
			hook.on.componentAdded(async (app, uid, parentUid, component) => {
				if (devtoolsState.highPerfModeEnabled) return;
				if (app?._instance?.type?.devtools?.hide) return;
				if (!app || typeof uid !== "number" && !uid || !component) return;
				const id = await getComponentId({
					app,
					uid,
					instance: component
				});
				const appRecord = await getAppRecord(app);
				if (component) {
					if (component.__VUE_DEVTOOLS_NEXT_UID__ == null) component.__VUE_DEVTOOLS_NEXT_UID__ = id;
					if (!appRecord?.instanceMap.has(id)) {
						appRecord?.instanceMap.set(id, component);
						if (activeAppRecord.value.id === appRecord?.id) activeAppRecord.value.instanceMap = appRecord.instanceMap;
					}
				}
				if (!appRecord) return;
				debounceSendInspectorTree();
			});
			hook.on.componentUpdated(async (app, uid, parentUid, component) => {
				if (devtoolsState.highPerfModeEnabled) return;
				if (app?._instance?.type?.devtools?.hide) return;
				if (!app || typeof uid !== "number" && !uid || !component) return;
				const id = await getComponentId({
					app,
					uid,
					instance: component
				});
				const appRecord = await getAppRecord(app);
				if (component) {
					if (component.__VUE_DEVTOOLS_NEXT_UID__ == null) component.__VUE_DEVTOOLS_NEXT_UID__ = id;
					if (!appRecord?.instanceMap.has(id)) {
						appRecord?.instanceMap.set(id, component);
						if (activeAppRecord.value.id === appRecord?.id) activeAppRecord.value.instanceMap = appRecord.instanceMap;
					}
				}
				if (!appRecord) return;
				debounceSendInspectorTree();
				debounceSendInspectorState();
			});
			hook.on.componentRemoved(async (app, uid, parentUid, component) => {
				if (devtoolsState.highPerfModeEnabled) return;
				if (app?._instance?.type?.devtools?.hide) return;
				if (!app || typeof uid !== "number" && !uid || !component) return;
				const appRecord = await getAppRecord(app);
				if (!appRecord) return;
				const id = await getComponentId({
					app,
					uid,
					instance: component
				});
				appRecord?.instanceMap.delete(id);
				if (activeAppRecord.value.id === appRecord?.id) activeAppRecord.value.instanceMap = appRecord.instanceMap;
				debounceSendInspectorTree();
			});
		};
		return [descriptor, setupFn];
	}
	//#endregion
	//#region ../devtools-kit/src/core/plugin/index.ts
	target.__VUE_DEVTOOLS_KIT__REGISTERED_PLUGIN_APPS__ ??= /* @__PURE__ */ new Set();
	function setupDevToolsPlugin(pluginDescriptor, setupFn) {
		return hook.setupDevToolsPlugin(pluginDescriptor, setupFn);
	}
	function callDevToolsPluginSetupFn(plugin, app) {
		const [pluginDescriptor, setupFn] = plugin;
		if (pluginDescriptor.app !== app) return;
		const api = new DevToolsPluginAPI({
			plugin: {
				setupFn,
				descriptor: pluginDescriptor
			},
			ctx: devtoolsContext
		});
		if (pluginDescriptor.packageName === "vuex") api.on.editInspectorState((payload) => {
			api.sendInspectorState(payload.inspectorId);
		});
		setupFn(api);
	}
	function removeRegisteredPluginApp(app) {
		target.__VUE_DEVTOOLS_KIT__REGISTERED_PLUGIN_APPS__.delete(app);
	}
	function registerDevToolsPlugin(app, options) {
		if (target.__VUE_DEVTOOLS_KIT__REGISTERED_PLUGIN_APPS__.has(app)) return;
		if (devtoolsState.highPerfModeEnabled && !options?.inspectingComponent) return;
		target.__VUE_DEVTOOLS_KIT__REGISTERED_PLUGIN_APPS__.add(app);
		devtoolsPluginBuffer.forEach((plugin) => {
			callDevToolsPluginSetupFn(plugin, app);
		});
	}
	//#endregion
	//#region ../devtools-kit/src/ctx/router.ts
	const ROUTER_KEY = "__VUE_DEVTOOLS_ROUTER__";
	const ROUTER_INFO_KEY = "__VUE_DEVTOOLS_ROUTER_INFO__";
	target[ROUTER_INFO_KEY] ??= {
		currentRoute: null,
		routes: []
	};
	target[ROUTER_KEY] ??= {};
	new Proxy(target[ROUTER_INFO_KEY], { get(target$1, property) {
		return target[ROUTER_INFO_KEY][property];
	} });
	new Proxy(target[ROUTER_KEY], { get(target$2, property) {
		if (property === "value") return target[ROUTER_KEY];
	} });
	//#endregion
	//#region ../devtools-kit/src/core/router/index.ts
	function getRoutes(router) {
		const routesMap = /* @__PURE__ */ new Map();
		return (router?.getRoutes() || []).filter((i) => !routesMap.has(i.path) && routesMap.set(i.path, 1));
	}
	function filterRoutes(routes) {
		return routes.map((item) => {
			let { path, name, children, meta } = item;
			if (children?.length) children = filterRoutes(children);
			return {
				path,
				name,
				children,
				meta
			};
		});
	}
	function filterCurrentRoute(route) {
		if (route) {
			const { fullPath, hash, href, path, name, matched, params, query } = route;
			return {
				fullPath,
				hash,
				href,
				path,
				name,
				params,
				query,
				matched: filterRoutes(matched)
			};
		}
		return route;
	}
	function normalizeRouterInfo(appRecord, activeAppRecord) {
		function init() {
			const router = appRecord.app?.config.globalProperties.$router;
			const currentRoute = filterCurrentRoute(router?.currentRoute.value);
			const routes = filterRoutes(getRoutes(router));
			const c = console.warn;
			console.warn = () => {};
			target[ROUTER_INFO_KEY] = {
				currentRoute: currentRoute ? deepClone(currentRoute) : {},
				routes: deepClone(routes)
			};
			target[ROUTER_KEY] = router;
			console.warn = c;
		}
		init();
		hook.on.componentUpdated(debounce(() => {
			if (activeAppRecord.value?.app !== appRecord.app) return;
			init();
			if (devtoolsState.highPerfModeEnabled) return;
			devtoolsContext.hooks.callHook(DevToolsMessagingHookKeys.ROUTER_INFO_UPDATED, { state: target[ROUTER_INFO_KEY] });
		}, 200));
	}
	//#endregion
	//#region ../devtools-kit/src/ctx/api.ts
	function createDevToolsApi(hooks) {
		return {
			async getInspectorTree(payload) {
				const _payload = {
					...payload,
					app: activeAppRecord.value.app,
					rootNodes: []
				};
				await new Promise((resolve) => {
					hooks.callHookWith(async (callbacks) => {
						await Promise.all(callbacks.map((cb) => cb(_payload)));
						resolve();
					}, DevToolsV6PluginAPIHookKeys.GET_INSPECTOR_TREE);
				});
				return _payload.rootNodes;
			},
			async getInspectorState(payload) {
				const _payload = {
					...payload,
					app: activeAppRecord.value.app,
					state: null
				};
				const ctx = { currentTab: `custom-inspector:${payload.inspectorId}` };
				await new Promise((resolve) => {
					hooks.callHookWith(async (callbacks) => {
						await Promise.all(callbacks.map((cb) => cb(_payload, ctx)));
						resolve();
					}, DevToolsV6PluginAPIHookKeys.GET_INSPECTOR_STATE);
				});
				return _payload.state;
			},
			editInspectorState(payload) {
				const stateEditor = new StateEditor();
				const _payload = {
					...payload,
					app: activeAppRecord.value.app,
					set: (obj, path = payload.path, value = payload.state.value, cb) => {
						stateEditor.set(obj, path, value, cb || stateEditor.createDefaultSetCallback(payload.state));
					}
				};
				hooks.callHookWith((callbacks) => {
					callbacks.forEach((cb) => cb(_payload));
				}, DevToolsV6PluginAPIHookKeys.EDIT_INSPECTOR_STATE);
			},
			sendInspectorState(inspectorId) {
				const inspector = getInspector(inspectorId);
				hooks.callHook(DevToolsContextHookKeys.SEND_INSPECTOR_STATE, {
					inspectorId,
					plugin: {
						descriptor: inspector.descriptor,
						setupFn: () => ({})
					}
				});
			},
			inspectComponentInspector() {
				return inspectComponentHighLighter();
			},
			cancelInspectComponentInspector() {
				return cancelInspectComponentHighLighter();
			},
			getComponentRenderCode(id) {
				const instance = getComponentInstance(activeAppRecord.value, id);
				if (instance) return !(typeof instance?.type === "function") ? instance.render.toString() : instance.type.toString();
			},
			scrollToComponent(id) {
				return scrollToComponent({ id });
			},
			openInEditor,
			getVueInspector: getComponentInspector,
			toggleApp(id, options) {
				const appRecord = devtoolsAppRecords.value.find((record) => record.id === id);
				if (appRecord) {
					setActiveAppRecordId(id);
					setActiveAppRecord(appRecord);
					normalizeRouterInfo(appRecord, activeAppRecord);
					callInspectorUpdatedHook();
					registerDevToolsPlugin(appRecord.app, options);
				}
			},
			inspectDOM(instanceId) {
				const instance = getComponentInstance(activeAppRecord.value, instanceId);
				if (instance) {
					const [el] = getRootElementsFromComponentInstance(instance);
					if (el) target.__VUE_DEVTOOLS_INSPECT_DOM_TARGET__ = el;
				}
			},
			updatePluginSettings(pluginId, key, value) {
				setPluginSettings(pluginId, key, value);
			},
			getPluginSettings(pluginId) {
				return {
					options: getPluginSettingsOptions(pluginId),
					values: getPluginSettings(pluginId)
				};
			}
		};
	}
	//#endregion
	//#region ../devtools-kit/src/ctx/env.ts
	target.__VUE_DEVTOOLS_ENV__ ??= { vitePluginDetected: false };
	function getDevToolsEnv() {
		return target.__VUE_DEVTOOLS_ENV__;
	}
	//#endregion
	//#region ../devtools-kit/src/ctx/index.ts
	const hooks = createDevToolsCtxHooks();
	target.__VUE_DEVTOOLS_KIT_CONTEXT__ ??= {
		hooks,
		get state() {
			return {
				...devtoolsState,
				activeAppRecordId: activeAppRecord.id,
				activeAppRecord: activeAppRecord.value,
				appRecords: devtoolsAppRecords.value
			};
		},
		api: createDevToolsApi(hooks)
	};
	const devtoolsContext = target.__VUE_DEVTOOLS_KIT_CONTEXT__;
	//#endregion
	//#region ../../node_modules/.pnpm/speakingurl@14.0.1/node_modules/speakingurl/lib/speakingurl.js
	var require_speakingurl$1 = /* @__PURE__ */ __commonJSMin(((exports, module) => {
		(function(root) {
			"use strict";
			/**
			* charMap
			* @type {Object}
			*/
			var charMap = {
				"À": "A",
				"Á": "A",
				"Â": "A",
				"Ã": "A",
				"Ä": "Ae",
				"Å": "A",
				"Æ": "AE",
				"Ç": "C",
				"È": "E",
				"É": "E",
				"Ê": "E",
				"Ë": "E",
				"Ì": "I",
				"Í": "I",
				"Î": "I",
				"Ï": "I",
				"Ð": "D",
				"Ñ": "N",
				"Ò": "O",
				"Ó": "O",
				"Ô": "O",
				"Õ": "O",
				"Ö": "Oe",
				"Ő": "O",
				"Ø": "O",
				"Ù": "U",
				"Ú": "U",
				"Û": "U",
				"Ü": "Ue",
				"Ű": "U",
				"Ý": "Y",
				"Þ": "TH",
				"ß": "ss",
				"à": "a",
				"á": "a",
				"â": "a",
				"ã": "a",
				"ä": "ae",
				"å": "a",
				"æ": "ae",
				"ç": "c",
				"è": "e",
				"é": "e",
				"ê": "e",
				"ë": "e",
				"ì": "i",
				"í": "i",
				"î": "i",
				"ï": "i",
				"ð": "d",
				"ñ": "n",
				"ò": "o",
				"ó": "o",
				"ô": "o",
				"õ": "o",
				"ö": "oe",
				"ő": "o",
				"ø": "o",
				"ù": "u",
				"ú": "u",
				"û": "u",
				"ü": "ue",
				"ű": "u",
				"ý": "y",
				"þ": "th",
				"ÿ": "y",
				"ẞ": "SS",
				"ا": "a",
				"أ": "a",
				"إ": "i",
				"آ": "aa",
				"ؤ": "u",
				"ئ": "e",
				"ء": "a",
				"ب": "b",
				"ت": "t",
				"ث": "th",
				"ج": "j",
				"ح": "h",
				"خ": "kh",
				"د": "d",
				"ذ": "th",
				"ر": "r",
				"ز": "z",
				"س": "s",
				"ش": "sh",
				"ص": "s",
				"ض": "dh",
				"ط": "t",
				"ظ": "z",
				"ع": "a",
				"غ": "gh",
				"ف": "f",
				"ق": "q",
				"ك": "k",
				"ل": "l",
				"م": "m",
				"ن": "n",
				"ه": "h",
				"و": "w",
				"ي": "y",
				"ى": "a",
				"ة": "h",
				"ﻻ": "la",
				"ﻷ": "laa",
				"ﻹ": "lai",
				"ﻵ": "laa",
				"گ": "g",
				"چ": "ch",
				"پ": "p",
				"ژ": "zh",
				"ک": "k",
				"ی": "y",
				"َ": "a",
				"ً": "an",
				"ِ": "e",
				"ٍ": "en",
				"ُ": "u",
				"ٌ": "on",
				"ْ": "",
				"٠": "0",
				"١": "1",
				"٢": "2",
				"٣": "3",
				"٤": "4",
				"٥": "5",
				"٦": "6",
				"٧": "7",
				"٨": "8",
				"٩": "9",
				"۰": "0",
				"۱": "1",
				"۲": "2",
				"۳": "3",
				"۴": "4",
				"۵": "5",
				"۶": "6",
				"۷": "7",
				"۸": "8",
				"۹": "9",
				"က": "k",
				"ခ": "kh",
				"ဂ": "g",
				"ဃ": "ga",
				"င": "ng",
				"စ": "s",
				"ဆ": "sa",
				"ဇ": "z",
				"စျ": "za",
				"ည": "ny",
				"ဋ": "t",
				"ဌ": "ta",
				"ဍ": "d",
				"ဎ": "da",
				"ဏ": "na",
				"တ": "t",
				"ထ": "ta",
				"ဒ": "d",
				"ဓ": "da",
				"န": "n",
				"ပ": "p",
				"ဖ": "pa",
				"ဗ": "b",
				"ဘ": "ba",
				"မ": "m",
				"ယ": "y",
				"ရ": "ya",
				"လ": "l",
				"ဝ": "w",
				"သ": "th",
				"ဟ": "h",
				"ဠ": "la",
				"အ": "a",
				"ြ": "y",
				"ျ": "ya",
				"ွ": "w",
				"ြွ": "yw",
				"ျွ": "ywa",
				"ှ": "h",
				"ဧ": "e",
				"၏": "-e",
				"ဣ": "i",
				"ဤ": "-i",
				"ဉ": "u",
				"ဦ": "-u",
				"ဩ": "aw",
				"သြော": "aw",
				"ဪ": "aw",
				"၀": "0",
				"၁": "1",
				"၂": "2",
				"၃": "3",
				"၄": "4",
				"၅": "5",
				"၆": "6",
				"၇": "7",
				"၈": "8",
				"၉": "9",
				"္": "",
				"့": "",
				"း": "",
				"č": "c",
				"ď": "d",
				"ě": "e",
				"ň": "n",
				"ř": "r",
				"š": "s",
				"ť": "t",
				"ů": "u",
				"ž": "z",
				"Č": "C",
				"Ď": "D",
				"Ě": "E",
				"Ň": "N",
				"Ř": "R",
				"Š": "S",
				"Ť": "T",
				"Ů": "U",
				"Ž": "Z",
				"ހ": "h",
				"ށ": "sh",
				"ނ": "n",
				"ރ": "r",
				"ބ": "b",
				"ޅ": "lh",
				"ކ": "k",
				"އ": "a",
				"ވ": "v",
				"މ": "m",
				"ފ": "f",
				"ދ": "dh",
				"ތ": "th",
				"ލ": "l",
				"ގ": "g",
				"ޏ": "gn",
				"ސ": "s",
				"ޑ": "d",
				"ޒ": "z",
				"ޓ": "t",
				"ޔ": "y",
				"ޕ": "p",
				"ޖ": "j",
				"ޗ": "ch",
				"ޘ": "tt",
				"ޙ": "hh",
				"ޚ": "kh",
				"ޛ": "th",
				"ޜ": "z",
				"ޝ": "sh",
				"ޞ": "s",
				"ޟ": "d",
				"ޠ": "t",
				"ޡ": "z",
				"ޢ": "a",
				"ޣ": "gh",
				"ޤ": "q",
				"ޥ": "w",
				"ަ": "a",
				"ާ": "aa",
				"ި": "i",
				"ީ": "ee",
				"ު": "u",
				"ޫ": "oo",
				"ެ": "e",
				"ޭ": "ey",
				"ޮ": "o",
				"ޯ": "oa",
				"ް": "",
				"ა": "a",
				"ბ": "b",
				"გ": "g",
				"დ": "d",
				"ე": "e",
				"ვ": "v",
				"ზ": "z",
				"თ": "t",
				"ი": "i",
				"კ": "k",
				"ლ": "l",
				"მ": "m",
				"ნ": "n",
				"ო": "o",
				"პ": "p",
				"ჟ": "zh",
				"რ": "r",
				"ს": "s",
				"ტ": "t",
				"უ": "u",
				"ფ": "p",
				"ქ": "k",
				"ღ": "gh",
				"ყ": "q",
				"შ": "sh",
				"ჩ": "ch",
				"ც": "ts",
				"ძ": "dz",
				"წ": "ts",
				"ჭ": "ch",
				"ხ": "kh",
				"ჯ": "j",
				"ჰ": "h",
				"α": "a",
				"β": "v",
				"γ": "g",
				"δ": "d",
				"ε": "e",
				"ζ": "z",
				"η": "i",
				"θ": "th",
				"ι": "i",
				"κ": "k",
				"λ": "l",
				"μ": "m",
				"ν": "n",
				"ξ": "ks",
				"ο": "o",
				"π": "p",
				"ρ": "r",
				"σ": "s",
				"τ": "t",
				"υ": "y",
				"φ": "f",
				"χ": "x",
				"ψ": "ps",
				"ω": "o",
				"ά": "a",
				"έ": "e",
				"ί": "i",
				"ό": "o",
				"ύ": "y",
				"ή": "i",
				"ώ": "o",
				"ς": "s",
				"ϊ": "i",
				"ΰ": "y",
				"ϋ": "y",
				"ΐ": "i",
				"Α": "A",
				"Β": "B",
				"Γ": "G",
				"Δ": "D",
				"Ε": "E",
				"Ζ": "Z",
				"Η": "I",
				"Θ": "TH",
				"Ι": "I",
				"Κ": "K",
				"Λ": "L",
				"Μ": "M",
				"Ν": "N",
				"Ξ": "KS",
				"Ο": "O",
				"Π": "P",
				"Ρ": "R",
				"Σ": "S",
				"Τ": "T",
				"Υ": "Y",
				"Φ": "F",
				"Χ": "X",
				"Ψ": "PS",
				"Ω": "O",
				"Ά": "A",
				"Έ": "E",
				"Ί": "I",
				"Ό": "O",
				"Ύ": "Y",
				"Ή": "I",
				"Ώ": "O",
				"Ϊ": "I",
				"Ϋ": "Y",
				"ā": "a",
				"ē": "e",
				"ģ": "g",
				"ī": "i",
				"ķ": "k",
				"ļ": "l",
				"ņ": "n",
				"ū": "u",
				"Ā": "A",
				"Ē": "E",
				"Ģ": "G",
				"Ī": "I",
				"Ķ": "k",
				"Ļ": "L",
				"Ņ": "N",
				"Ū": "U",
				"Ќ": "Kj",
				"ќ": "kj",
				"Љ": "Lj",
				"љ": "lj",
				"Њ": "Nj",
				"њ": "nj",
				"Тс": "Ts",
				"тс": "ts",
				"ą": "a",
				"ć": "c",
				"ę": "e",
				"ł": "l",
				"ń": "n",
				"ś": "s",
				"ź": "z",
				"ż": "z",
				"Ą": "A",
				"Ć": "C",
				"Ę": "E",
				"Ł": "L",
				"Ń": "N",
				"Ś": "S",
				"Ź": "Z",
				"Ż": "Z",
				"Є": "Ye",
				"І": "I",
				"Ї": "Yi",
				"Ґ": "G",
				"є": "ye",
				"і": "i",
				"ї": "yi",
				"ґ": "g",
				"ă": "a",
				"Ă": "A",
				"ș": "s",
				"Ș": "S",
				"ț": "t",
				"Ț": "T",
				"ţ": "t",
				"Ţ": "T",
				"а": "a",
				"б": "b",
				"в": "v",
				"г": "g",
				"д": "d",
				"е": "e",
				"ё": "yo",
				"ж": "zh",
				"з": "z",
				"и": "i",
				"й": "i",
				"к": "k",
				"л": "l",
				"м": "m",
				"н": "n",
				"о": "o",
				"п": "p",
				"р": "r",
				"с": "s",
				"т": "t",
				"у": "u",
				"ф": "f",
				"х": "kh",
				"ц": "c",
				"ч": "ch",
				"ш": "sh",
				"щ": "sh",
				"ъ": "",
				"ы": "y",
				"ь": "",
				"э": "e",
				"ю": "yu",
				"я": "ya",
				"А": "A",
				"Б": "B",
				"В": "V",
				"Г": "G",
				"Д": "D",
				"Е": "E",
				"Ё": "Yo",
				"Ж": "Zh",
				"З": "Z",
				"И": "I",
				"Й": "I",
				"К": "K",
				"Л": "L",
				"М": "M",
				"Н": "N",
				"О": "O",
				"П": "P",
				"Р": "R",
				"С": "S",
				"Т": "T",
				"У": "U",
				"Ф": "F",
				"Х": "Kh",
				"Ц": "C",
				"Ч": "Ch",
				"Ш": "Sh",
				"Щ": "Sh",
				"Ъ": "",
				"Ы": "Y",
				"Ь": "",
				"Э": "E",
				"Ю": "Yu",
				"Я": "Ya",
				"ђ": "dj",
				"ј": "j",
				"ћ": "c",
				"џ": "dz",
				"Ђ": "Dj",
				"Ј": "j",
				"Ћ": "C",
				"Џ": "Dz",
				"ľ": "l",
				"ĺ": "l",
				"ŕ": "r",
				"Ľ": "L",
				"Ĺ": "L",
				"Ŕ": "R",
				"ş": "s",
				"Ş": "S",
				"ı": "i",
				"İ": "I",
				"ğ": "g",
				"Ğ": "G",
				"ả": "a",
				"Ả": "A",
				"ẳ": "a",
				"Ẳ": "A",
				"ẩ": "a",
				"Ẩ": "A",
				"đ": "d",
				"Đ": "D",
				"ẹ": "e",
				"Ẹ": "E",
				"ẽ": "e",
				"Ẽ": "E",
				"ẻ": "e",
				"Ẻ": "E",
				"ế": "e",
				"Ế": "E",
				"ề": "e",
				"Ề": "E",
				"ệ": "e",
				"Ệ": "E",
				"ễ": "e",
				"Ễ": "E",
				"ể": "e",
				"Ể": "E",
				"ỏ": "o",
				"ọ": "o",
				"Ọ": "o",
				"ố": "o",
				"Ố": "O",
				"ồ": "o",
				"Ồ": "O",
				"ổ": "o",
				"Ổ": "O",
				"ộ": "o",
				"Ộ": "O",
				"ỗ": "o",
				"Ỗ": "O",
				"ơ": "o",
				"Ơ": "O",
				"ớ": "o",
				"Ớ": "O",
				"ờ": "o",
				"Ờ": "O",
				"ợ": "o",
				"Ợ": "O",
				"ỡ": "o",
				"Ỡ": "O",
				"Ở": "o",
				"ở": "o",
				"ị": "i",
				"Ị": "I",
				"ĩ": "i",
				"Ĩ": "I",
				"ỉ": "i",
				"Ỉ": "i",
				"ủ": "u",
				"Ủ": "U",
				"ụ": "u",
				"Ụ": "U",
				"ũ": "u",
				"Ũ": "U",
				"ư": "u",
				"Ư": "U",
				"ứ": "u",
				"Ứ": "U",
				"ừ": "u",
				"Ừ": "U",
				"ự": "u",
				"Ự": "U",
				"ữ": "u",
				"Ữ": "U",
				"ử": "u",
				"Ử": "ư",
				"ỷ": "y",
				"Ỷ": "y",
				"ỳ": "y",
				"Ỳ": "Y",
				"ỵ": "y",
				"Ỵ": "Y",
				"ỹ": "y",
				"Ỹ": "Y",
				"ạ": "a",
				"Ạ": "A",
				"ấ": "a",
				"Ấ": "A",
				"ầ": "a",
				"Ầ": "A",
				"ậ": "a",
				"Ậ": "A",
				"ẫ": "a",
				"Ẫ": "A",
				"ắ": "a",
				"Ắ": "A",
				"ằ": "a",
				"Ằ": "A",
				"ặ": "a",
				"Ặ": "A",
				"ẵ": "a",
				"Ẵ": "A",
				"⓪": "0",
				"①": "1",
				"②": "2",
				"③": "3",
				"④": "4",
				"⑤": "5",
				"⑥": "6",
				"⑦": "7",
				"⑧": "8",
				"⑨": "9",
				"⑩": "10",
				"⑪": "11",
				"⑫": "12",
				"⑬": "13",
				"⑭": "14",
				"⑮": "15",
				"⑯": "16",
				"⑰": "17",
				"⑱": "18",
				"⑲": "18",
				"⑳": "18",
				"⓵": "1",
				"⓶": "2",
				"⓷": "3",
				"⓸": "4",
				"⓹": "5",
				"⓺": "6",
				"⓻": "7",
				"⓼": "8",
				"⓽": "9",
				"⓾": "10",
				"⓿": "0",
				"⓫": "11",
				"⓬": "12",
				"⓭": "13",
				"⓮": "14",
				"⓯": "15",
				"⓰": "16",
				"⓱": "17",
				"⓲": "18",
				"⓳": "19",
				"⓴": "20",
				"Ⓐ": "A",
				"Ⓑ": "B",
				"Ⓒ": "C",
				"Ⓓ": "D",
				"Ⓔ": "E",
				"Ⓕ": "F",
				"Ⓖ": "G",
				"Ⓗ": "H",
				"Ⓘ": "I",
				"Ⓙ": "J",
				"Ⓚ": "K",
				"Ⓛ": "L",
				"Ⓜ": "M",
				"Ⓝ": "N",
				"Ⓞ": "O",
				"Ⓟ": "P",
				"Ⓠ": "Q",
				"Ⓡ": "R",
				"Ⓢ": "S",
				"Ⓣ": "T",
				"Ⓤ": "U",
				"Ⓥ": "V",
				"Ⓦ": "W",
				"Ⓧ": "X",
				"Ⓨ": "Y",
				"Ⓩ": "Z",
				"ⓐ": "a",
				"ⓑ": "b",
				"ⓒ": "c",
				"ⓓ": "d",
				"ⓔ": "e",
				"ⓕ": "f",
				"ⓖ": "g",
				"ⓗ": "h",
				"ⓘ": "i",
				"ⓙ": "j",
				"ⓚ": "k",
				"ⓛ": "l",
				"ⓜ": "m",
				"ⓝ": "n",
				"ⓞ": "o",
				"ⓟ": "p",
				"ⓠ": "q",
				"ⓡ": "r",
				"ⓢ": "s",
				"ⓣ": "t",
				"ⓤ": "u",
				"ⓦ": "v",
				"ⓥ": "w",
				"ⓧ": "x",
				"ⓨ": "y",
				"ⓩ": "z",
				"“": "\"",
				"”": "\"",
				"‘": "'",
				"’": "'",
				"∂": "d",
				"ƒ": "f",
				"™": "(TM)",
				"©": "(C)",
				"œ": "oe",
				"Œ": "OE",
				"®": "(R)",
				"†": "+",
				"℠": "(SM)",
				"…": "...",
				"˚": "o",
				"º": "o",
				"ª": "a",
				"•": "*",
				"၊": ",",
				"။": ".",
				"$": "USD",
				"€": "EUR",
				"₢": "BRN",
				"₣": "FRF",
				"£": "GBP",
				"₤": "ITL",
				"₦": "NGN",
				"₧": "ESP",
				"₩": "KRW",
				"₪": "ILS",
				"₫": "VND",
				"₭": "LAK",
				"₮": "MNT",
				"₯": "GRD",
				"₱": "ARS",
				"₲": "PYG",
				"₳": "ARA",
				"₴": "UAH",
				"₵": "GHS",
				"¢": "cent",
				"¥": "CNY",
				"元": "CNY",
				"円": "YEN",
				"﷼": "IRR",
				"₠": "EWE",
				"฿": "THB",
				"₨": "INR",
				"₹": "INR",
				"₰": "PF",
				"₺": "TRY",
				"؋": "AFN",
				"₼": "AZN",
				"лв": "BGN",
				"៛": "KHR",
				"₡": "CRC",
				"₸": "KZT",
				"ден": "MKD",
				"zł": "PLN",
				"₽": "RUB",
				"₾": "GEL"
			};
			/**
			* special look ahead character array
			* These characters form with consonants to become 'single'/consonant combo
			* @type [Array]
			*/
			var lookAheadCharArray = ["်", "ް"];
			/**
			* diatricMap for languages where transliteration changes entirely as more diatrics are added
			* @type {Object}
			*/
			var diatricMap = {
				"ာ": "a",
				"ါ": "a",
				"ေ": "e",
				"ဲ": "e",
				"ိ": "i",
				"ီ": "i",
				"ို": "o",
				"ု": "u",
				"ူ": "u",
				"ေါင်": "aung",
				"ော": "aw",
				"ော်": "aw",
				"ေါ": "aw",
				"ေါ်": "aw",
				"်": "်",
				"က်": "et",
				"ိုက်": "aik",
				"ောက်": "auk",
				"င်": "in",
				"ိုင်": "aing",
				"ောင်": "aung",
				"စ်": "it",
				"ည်": "i",
				"တ်": "at",
				"ိတ်": "eik",
				"ုတ်": "ok",
				"ွတ်": "ut",
				"ေတ်": "it",
				"ဒ်": "d",
				"ိုဒ်": "ok",
				"ုဒ်": "ait",
				"န်": "an",
				"ာန်": "an",
				"ိန်": "ein",
				"ုန်": "on",
				"ွန်": "un",
				"ပ်": "at",
				"ိပ်": "eik",
				"ုပ်": "ok",
				"ွပ်": "ut",
				"န်ုပ်": "nub",
				"မ်": "an",
				"ိမ်": "ein",
				"ုမ်": "on",
				"ွမ်": "un",
				"ယ်": "e",
				"ိုလ်": "ol",
				"ဉ်": "in",
				"ံ": "an",
				"ိံ": "ein",
				"ုံ": "on",
				"ައް": "ah",
				"ަށް": "ah"
			};
			/**
			* langCharMap language specific characters translations
			* @type   {Object}
			*/
			var langCharMap = {
				"en": {},
				"az": {
					"ç": "c",
					"ə": "e",
					"ğ": "g",
					"ı": "i",
					"ö": "o",
					"ş": "s",
					"ü": "u",
					"Ç": "C",
					"Ə": "E",
					"Ğ": "G",
					"İ": "I",
					"Ö": "O",
					"Ş": "S",
					"Ü": "U"
				},
				"cs": {
					"č": "c",
					"ď": "d",
					"ě": "e",
					"ň": "n",
					"ř": "r",
					"š": "s",
					"ť": "t",
					"ů": "u",
					"ž": "z",
					"Č": "C",
					"Ď": "D",
					"Ě": "E",
					"Ň": "N",
					"Ř": "R",
					"Š": "S",
					"Ť": "T",
					"Ů": "U",
					"Ž": "Z"
				},
				"fi": {
					"ä": "a",
					"Ä": "A",
					"ö": "o",
					"Ö": "O"
				},
				"hu": {
					"ä": "a",
					"Ä": "A",
					"ö": "o",
					"Ö": "O",
					"ü": "u",
					"Ü": "U",
					"ű": "u",
					"Ű": "U"
				},
				"lt": {
					"ą": "a",
					"č": "c",
					"ę": "e",
					"ė": "e",
					"į": "i",
					"š": "s",
					"ų": "u",
					"ū": "u",
					"ž": "z",
					"Ą": "A",
					"Č": "C",
					"Ę": "E",
					"Ė": "E",
					"Į": "I",
					"Š": "S",
					"Ų": "U",
					"Ū": "U"
				},
				"lv": {
					"ā": "a",
					"č": "c",
					"ē": "e",
					"ģ": "g",
					"ī": "i",
					"ķ": "k",
					"ļ": "l",
					"ņ": "n",
					"š": "s",
					"ū": "u",
					"ž": "z",
					"Ā": "A",
					"Č": "C",
					"Ē": "E",
					"Ģ": "G",
					"Ī": "i",
					"Ķ": "k",
					"Ļ": "L",
					"Ņ": "N",
					"Š": "S",
					"Ū": "u",
					"Ž": "Z"
				},
				"pl": {
					"ą": "a",
					"ć": "c",
					"ę": "e",
					"ł": "l",
					"ń": "n",
					"ó": "o",
					"ś": "s",
					"ź": "z",
					"ż": "z",
					"Ą": "A",
					"Ć": "C",
					"Ę": "e",
					"Ł": "L",
					"Ń": "N",
					"Ó": "O",
					"Ś": "S",
					"Ź": "Z",
					"Ż": "Z"
				},
				"sv": {
					"ä": "a",
					"Ä": "A",
					"ö": "o",
					"Ö": "O"
				},
				"sk": {
					"ä": "a",
					"Ä": "A"
				},
				"sr": {
					"љ": "lj",
					"њ": "nj",
					"Љ": "Lj",
					"Њ": "Nj",
					"đ": "dj",
					"Đ": "Dj"
				},
				"tr": {
					"Ü": "U",
					"Ö": "O",
					"ü": "u",
					"ö": "o"
				}
			};
			/**
			* symbolMap language specific symbol translations
			* translations must be transliterated already
			* @type   {Object}
			*/
			var symbolMap = {
				"ar": {
					"∆": "delta",
					"∞": "la-nihaya",
					"♥": "hob",
					"&": "wa",
					"|": "aw",
					"<": "aqal-men",
					">": "akbar-men",
					"∑": "majmou",
					"¤": "omla"
				},
				"az": {},
				"ca": {
					"∆": "delta",
					"∞": "infinit",
					"♥": "amor",
					"&": "i",
					"|": "o",
					"<": "menys que",
					">": "mes que",
					"∑": "suma dels",
					"¤": "moneda"
				},
				"cs": {
					"∆": "delta",
					"∞": "nekonecno",
					"♥": "laska",
					"&": "a",
					"|": "nebo",
					"<": "mensi nez",
					">": "vetsi nez",
					"∑": "soucet",
					"¤": "mena"
				},
				"de": {
					"∆": "delta",
					"∞": "unendlich",
					"♥": "Liebe",
					"&": "und",
					"|": "oder",
					"<": "kleiner als",
					">": "groesser als",
					"∑": "Summe von",
					"¤": "Waehrung"
				},
				"dv": {
					"∆": "delta",
					"∞": "kolunulaa",
					"♥": "loabi",
					"&": "aai",
					"|": "noonee",
					"<": "ah vure kuda",
					">": "ah vure bodu",
					"∑": "jumula",
					"¤": "faisaa"
				},
				"en": {
					"∆": "delta",
					"∞": "infinity",
					"♥": "love",
					"&": "and",
					"|": "or",
					"<": "less than",
					">": "greater than",
					"∑": "sum",
					"¤": "currency"
				},
				"es": {
					"∆": "delta",
					"∞": "infinito",
					"♥": "amor",
					"&": "y",
					"|": "u",
					"<": "menos que",
					">": "mas que",
					"∑": "suma de los",
					"¤": "moneda"
				},
				"fa": {
					"∆": "delta",
					"∞": "bi-nahayat",
					"♥": "eshgh",
					"&": "va",
					"|": "ya",
					"<": "kamtar-az",
					">": "bishtar-az",
					"∑": "majmooe",
					"¤": "vahed"
				},
				"fi": {
					"∆": "delta",
					"∞": "aarettomyys",
					"♥": "rakkaus",
					"&": "ja",
					"|": "tai",
					"<": "pienempi kuin",
					">": "suurempi kuin",
					"∑": "summa",
					"¤": "valuutta"
				},
				"fr": {
					"∆": "delta",
					"∞": "infiniment",
					"♥": "Amour",
					"&": "et",
					"|": "ou",
					"<": "moins que",
					">": "superieure a",
					"∑": "somme des",
					"¤": "monnaie"
				},
				"ge": {
					"∆": "delta",
					"∞": "usasruloba",
					"♥": "siqvaruli",
					"&": "da",
					"|": "an",
					"<": "naklebi",
					">": "meti",
					"∑": "jami",
					"¤": "valuta"
				},
				"gr": {},
				"hu": {
					"∆": "delta",
					"∞": "vegtelen",
					"♥": "szerelem",
					"&": "es",
					"|": "vagy",
					"<": "kisebb mint",
					">": "nagyobb mint",
					"∑": "szumma",
					"¤": "penznem"
				},
				"it": {
					"∆": "delta",
					"∞": "infinito",
					"♥": "amore",
					"&": "e",
					"|": "o",
					"<": "minore di",
					">": "maggiore di",
					"∑": "somma",
					"¤": "moneta"
				},
				"lt": {
					"∆": "delta",
					"∞": "begalybe",
					"♥": "meile",
					"&": "ir",
					"|": "ar",
					"<": "maziau nei",
					">": "daugiau nei",
					"∑": "suma",
					"¤": "valiuta"
				},
				"lv": {
					"∆": "delta",
					"∞": "bezgaliba",
					"♥": "milestiba",
					"&": "un",
					"|": "vai",
					"<": "mazak neka",
					">": "lielaks neka",
					"∑": "summa",
					"¤": "valuta"
				},
				"my": {
					"∆": "kwahkhyaet",
					"∞": "asaonasme",
					"♥": "akhyait",
					"&": "nhin",
					"|": "tho",
					"<": "ngethaw",
					">": "kyithaw",
					"∑": "paungld",
					"¤": "ngwekye"
				},
				"mk": {},
				"nl": {
					"∆": "delta",
					"∞": "oneindig",
					"♥": "liefde",
					"&": "en",
					"|": "of",
					"<": "kleiner dan",
					">": "groter dan",
					"∑": "som",
					"¤": "valuta"
				},
				"pl": {
					"∆": "delta",
					"∞": "nieskonczonosc",
					"♥": "milosc",
					"&": "i",
					"|": "lub",
					"<": "mniejsze niz",
					">": "wieksze niz",
					"∑": "suma",
					"¤": "waluta"
				},
				"pt": {
					"∆": "delta",
					"∞": "infinito",
					"♥": "amor",
					"&": "e",
					"|": "ou",
					"<": "menor que",
					">": "maior que",
					"∑": "soma",
					"¤": "moeda"
				},
				"ro": {
					"∆": "delta",
					"∞": "infinit",
					"♥": "dragoste",
					"&": "si",
					"|": "sau",
					"<": "mai mic ca",
					">": "mai mare ca",
					"∑": "suma",
					"¤": "valuta"
				},
				"ru": {
					"∆": "delta",
					"∞": "beskonechno",
					"♥": "lubov",
					"&": "i",
					"|": "ili",
					"<": "menshe",
					">": "bolshe",
					"∑": "summa",
					"¤": "valjuta"
				},
				"sk": {
					"∆": "delta",
					"∞": "nekonecno",
					"♥": "laska",
					"&": "a",
					"|": "alebo",
					"<": "menej ako",
					">": "viac ako",
					"∑": "sucet",
					"¤": "mena"
				},
				"sr": {},
				"tr": {
					"∆": "delta",
					"∞": "sonsuzluk",
					"♥": "ask",
					"&": "ve",
					"|": "veya",
					"<": "kucuktur",
					">": "buyuktur",
					"∑": "toplam",
					"¤": "para birimi"
				},
				"uk": {
					"∆": "delta",
					"∞": "bezkinechnist",
					"♥": "lubov",
					"&": "i",
					"|": "abo",
					"<": "menshe",
					">": "bilshe",
					"∑": "suma",
					"¤": "valjuta"
				},
				"vn": {
					"∆": "delta",
					"∞": "vo cuc",
					"♥": "yeu",
					"&": "va",
					"|": "hoac",
					"<": "nho hon",
					">": "lon hon",
					"∑": "tong",
					"¤": "tien te"
				}
			};
			var uricChars = [
				";",
				"?",
				":",
				"@",
				"&",
				"=",
				"+",
				"$",
				",",
				"/"
			].join("");
			var uricNoSlashChars = [
				";",
				"?",
				":",
				"@",
				"&",
				"=",
				"+",
				"$",
				","
			].join("");
			var markChars = [
				".",
				"!",
				"~",
				"*",
				"'",
				"(",
				")"
			].join("");
			/**
			* getSlug
			* @param  {string} input input string
			* @param  {object|string} opts config object or separator string/char
			* @api    public
			* @return {string}  sluggified string
			*/
			var getSlug = function getSlug(input, opts) {
				var separator = "-";
				var result = "";
				var diatricString = "";
				var convertSymbols = true;
				var customReplacements = {};
				var maintainCase;
				var titleCase;
				var truncate;
				var uricFlag;
				var uricNoSlashFlag;
				var markFlag;
				var symbol;
				var langChar;
				var lucky;
				var i;
				var ch;
				var l;
				var lastCharWasSymbol;
				var lastCharWasDiatric;
				var allowedChars = "";
				if (typeof input !== "string") return "";
				if (typeof opts === "string") separator = opts;
				symbol = symbolMap.en;
				langChar = langCharMap.en;
				if (typeof opts === "object") {
					maintainCase = opts.maintainCase || false;
					customReplacements = opts.custom && typeof opts.custom === "object" ? opts.custom : customReplacements;
					truncate = +opts.truncate > 1 && opts.truncate || false;
					uricFlag = opts.uric || false;
					uricNoSlashFlag = opts.uricNoSlash || false;
					markFlag = opts.mark || false;
					convertSymbols = opts.symbols === false || opts.lang === false ? false : true;
					separator = opts.separator || separator;
					if (uricFlag) allowedChars += uricChars;
					if (uricNoSlashFlag) allowedChars += uricNoSlashChars;
					if (markFlag) allowedChars += markChars;
					symbol = opts.lang && symbolMap[opts.lang] && convertSymbols ? symbolMap[opts.lang] : convertSymbols ? symbolMap.en : {};
					langChar = opts.lang && langCharMap[opts.lang] ? langCharMap[opts.lang] : opts.lang === false || opts.lang === true ? {} : langCharMap.en;
					if (opts.titleCase && typeof opts.titleCase.length === "number" && Array.prototype.toString.call(opts.titleCase)) {
						opts.titleCase.forEach(function(v) {
							customReplacements[v + ""] = v + "";
						});
						titleCase = true;
					} else titleCase = !!opts.titleCase;
					if (opts.custom && typeof opts.custom.length === "number" && Array.prototype.toString.call(opts.custom)) opts.custom.forEach(function(v) {
						customReplacements[v + ""] = v + "";
					});
					Object.keys(customReplacements).forEach(function(v) {
						var r;
						if (v.length > 1) r = new RegExp("\\b" + escapeChars(v) + "\\b", "gi");
						else r = new RegExp(escapeChars(v), "gi");
						input = input.replace(r, customReplacements[v]);
					});
					for (ch in customReplacements) allowedChars += ch;
				}
				allowedChars += separator;
				allowedChars = escapeChars(allowedChars);
				input = input.replace(/(^\s+|\s+$)/g, "");
				lastCharWasSymbol = false;
				lastCharWasDiatric = false;
				for (i = 0, l = input.length; i < l; i++) {
					ch = input[i];
					if (isReplacedCustomChar(ch, customReplacements)) lastCharWasSymbol = false;
					else if (langChar[ch]) {
						ch = lastCharWasSymbol && langChar[ch].match(/[A-Za-z0-9]/) ? " " + langChar[ch] : langChar[ch];
						lastCharWasSymbol = false;
					} else if (ch in charMap) {
						if (i + 1 < l && lookAheadCharArray.indexOf(input[i + 1]) >= 0) {
							diatricString += ch;
							ch = "";
						} else if (lastCharWasDiatric === true) {
							ch = diatricMap[diatricString] + charMap[ch];
							diatricString = "";
						} else ch = lastCharWasSymbol && charMap[ch].match(/[A-Za-z0-9]/) ? " " + charMap[ch] : charMap[ch];
						lastCharWasSymbol = false;
						lastCharWasDiatric = false;
					} else if (ch in diatricMap) {
						diatricString += ch;
						ch = "";
						if (i === l - 1) ch = diatricMap[diatricString];
						lastCharWasDiatric = true;
					} else if (symbol[ch] && !(uricFlag && uricChars.indexOf(ch) !== -1) && !(uricNoSlashFlag && uricNoSlashChars.indexOf(ch) !== -1)) {
						ch = lastCharWasSymbol || result.substr(-1).match(/[A-Za-z0-9]/) ? separator + symbol[ch] : symbol[ch];
						ch += input[i + 1] !== void 0 && input[i + 1].match(/[A-Za-z0-9]/) ? separator : "";
						lastCharWasSymbol = true;
					} else {
						if (lastCharWasDiatric === true) {
							ch = diatricMap[diatricString] + ch;
							diatricString = "";
							lastCharWasDiatric = false;
						} else if (lastCharWasSymbol && (/[A-Za-z0-9]/.test(ch) || result.substr(-1).match(/A-Za-z0-9]/))) ch = " " + ch;
						lastCharWasSymbol = false;
					}
					result += ch.replace(new RegExp("[^\\w\\s" + allowedChars + "_-]", "g"), separator);
				}
				if (titleCase) result = result.replace(/(\w)(\S*)/g, function(_, i, r) {
					var j = i.toUpperCase() + (r !== null ? r : "");
					return Object.keys(customReplacements).indexOf(j.toLowerCase()) < 0 ? j : j.toLowerCase();
				});
				result = result.replace(/\s+/g, separator).replace(new RegExp("\\" + separator + "+", "g"), separator).replace(new RegExp("(^\\" + separator + "+|\\" + separator + "+$)", "g"), "");
				if (truncate && result.length > truncate) {
					lucky = result.charAt(truncate) === separator;
					result = result.slice(0, truncate);
					if (!lucky) result = result.slice(0, result.lastIndexOf(separator));
				}
				if (!maintainCase && !titleCase) result = result.toLowerCase();
				return result;
			};
			/**
			* createSlug curried(opts)(input)
			* @param   {object|string} opts config object or input string
			* @return  {Function} function getSlugWithConfig()
			**/
			var createSlug = function createSlug(opts) {
				/**
				* getSlugWithConfig
				* @param   {string} input string
				* @return  {string} slug string
				*/
				return function getSlugWithConfig(input) {
					return getSlug(input, opts);
				};
			};
			/**
			* escape Chars
			* @param   {string} input string
			*/
			var escapeChars = function escapeChars(input) {
				return input.replace(/[-\\^$*+?.()|[\]{}\/]/g, "\\$&");
			};
			/**
			* check if the char is an already converted char from custom list
			* @param   {char} ch character to check
			* @param   {object} customReplacements custom translation map
			*/
			var isReplacedCustomChar = function(ch, customReplacements) {
				for (var c in customReplacements) if (customReplacements[c] === ch) return true;
			};
			if (typeof module !== "undefined" && module.exports) {
				module.exports = getSlug;
				module.exports.createSlug = createSlug;
			} else if (typeof define !== "undefined" && define.amd) define([], function() {
				return getSlug;
			});
			else try {
				if (root.getSlug || root.createSlug) throw "speakingurl: globals exists /(getSlug|createSlug)/";
				else {
					root.getSlug = getSlug;
					root.createSlug = createSlug;
				}
			} catch (e) {}
		})(exports);
	}));
	//#endregion
	//#region ../devtools-kit/src/core/app/index.ts
	var import_speakingurl = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports, module) => {
		module.exports = require_speakingurl$1();
	})))(), 1);
	const appRecordInfo = target.__VUE_DEVTOOLS_NEXT_APP_RECORD_INFO__ ??= {
		id: 0,
		appIds: /* @__PURE__ */ new Set()
	};
	function getAppRecordName(app, fallbackName) {
		return app?._component?.name || `App ${fallbackName}`;
	}
	function getAppRootInstance(app) {
		if (app._instance) return app._instance;
		else if (app._container?._vnode?.component) return app._container?._vnode?.component;
	}
	function removeAppRecordId(app) {
		const id = app.__VUE_DEVTOOLS_NEXT_APP_RECORD_ID__;
		if (id != null) {
			appRecordInfo.appIds.delete(id);
			appRecordInfo.id--;
		}
	}
	function getAppRecordId(app, defaultId) {
		if (app.__VUE_DEVTOOLS_NEXT_APP_RECORD_ID__ != null) return app.__VUE_DEVTOOLS_NEXT_APP_RECORD_ID__;
		let id = defaultId ?? (appRecordInfo.id++).toString();
		if (defaultId && appRecordInfo.appIds.has(id)) {
			let count = 1;
			while (appRecordInfo.appIds.has(`${defaultId}_${count}`)) count++;
			id = `${defaultId}_${count}`;
		}
		appRecordInfo.appIds.add(id);
		app.__VUE_DEVTOOLS_NEXT_APP_RECORD_ID__ = id;
		return id;
	}
	function createAppRecord(app, types) {
		const rootInstance = getAppRootInstance(app);
		if (rootInstance) {
			appRecordInfo.id++;
			const name = getAppRecordName(app, appRecordInfo.id.toString());
			const id = getAppRecordId(app, (0, import_speakingurl.default)(name));
			const [el] = getRootElementsFromComponentInstance(rootInstance);
			const record = {
				id,
				name,
				types,
				instanceMap: /* @__PURE__ */ new Map(),
				perfGroupIds: /* @__PURE__ */ new Map(),
				rootInstance,
				iframe: isBrowser && document !== el?.ownerDocument ? el?.ownerDocument?.location?.pathname : void 0
			};
			app.__VUE_DEVTOOLS_NEXT_APP_RECORD__ = record;
			const rootId = `${record.id}:root`;
			record.instanceMap.set(rootId, record.rootInstance);
			record.rootInstance.__VUE_DEVTOOLS_NEXT_UID__ = rootId;
			return record;
		} else return {};
	}
	//#endregion
	//#region ../devtools-kit/src/core/iframe/index.ts
	function detectIframeApp(target, inIframe = false) {
		if (inIframe) {
			function sendEventToParent(cb) {
				try {
					const hook = window.parent.__VUE_DEVTOOLS_GLOBAL_HOOK__;
					if (hook) cb(hook);
				} catch (e) {}
			}
			const hook = {
				id: "vue-devtools-next",
				devtoolsVersion: "7.0",
				on: (event, cb) => {
					sendEventToParent((hook) => {
						hook.on(event, cb);
					});
				},
				once: (event, cb) => {
					sendEventToParent((hook) => {
						hook.once(event, cb);
					});
				},
				off: (event, cb) => {
					sendEventToParent((hook) => {
						hook.off(event, cb);
					});
				},
				emit: (event, ...payload) => {
					sendEventToParent((hook) => {
						hook.emit(event, ...payload);
					});
				}
			};
			Object.defineProperty(target, "__VUE_DEVTOOLS_GLOBAL_HOOK__", {
				get() {
					return hook;
				},
				configurable: true
			});
		}
		function injectVueHookToIframe(iframe) {
			if (iframe.__vdevtools__injected) return;
			try {
				iframe.__vdevtools__injected = true;
				const inject = () => {
					try {
						iframe.contentWindow.__VUE_DEVTOOLS_IFRAME__ = iframe;
						const script = iframe.contentDocument.createElement("script");
						script.textContent = `;(${detectIframeApp.toString()})(window, true)`;
						iframe.contentDocument.documentElement.appendChild(script);
						script.parentNode.removeChild(script);
					} catch (e) {}
				};
				inject();
				iframe.addEventListener("load", () => inject());
			} catch (e) {}
		}
		function injectVueHookToIframes() {
			if (typeof window === "undefined") return;
			const iframes = Array.from(document.querySelectorAll("iframe:not([data-vue-devtools-ignore])"));
			for (const iframe of iframes) injectVueHookToIframe(iframe);
		}
		injectVueHookToIframes();
		let iframeAppChecks = 0;
		const iframeAppCheckTimer = setInterval(() => {
			injectVueHookToIframes();
			iframeAppChecks++;
			if (iframeAppChecks >= 5) clearInterval(iframeAppCheckTimer);
		}, 1e3);
	}
	//#endregion
	//#region ../devtools-kit/src/core/index.ts
	function initDevTools() {
		detectIframeApp(target);
		updateDevToolsState({ vitePluginDetected: getDevToolsEnv().vitePluginDetected });
		const isDevToolsNext = target.__VUE_DEVTOOLS_GLOBAL_HOOK__?.id === "vue-devtools-next";
		if (target.__VUE_DEVTOOLS_GLOBAL_HOOK__ && isDevToolsNext) return;
		const _devtoolsHook = createDevToolsHook();
		if (target.__VUE_DEVTOOLS_HOOK_REPLAY__) try {
			target.__VUE_DEVTOOLS_HOOK_REPLAY__.forEach((cb) => cb(_devtoolsHook));
			target.__VUE_DEVTOOLS_HOOK_REPLAY__ = [];
		} catch (e) {
			console.error("[vue-devtools] Error during hook replay", e);
		}
		_devtoolsHook.once("init", (Vue) => {
			target.__VUE_DEVTOOLS_VUE2_APP_DETECTED__ = true;
			console.log("%c[_____Vue DevTools v7 log_____]", "color: red; font-bold: 600; font-size: 16px;");
			console.log("%cVue DevTools v7 detected in your Vue2 project. v7 only supports Vue3 and will not work.", "font-bold: 500; font-size: 14px;");
			const legacyChromeUrl = "https://chromewebstore.google.com/detail/vuejs-devtools/iaajmlceplecbljialhhkmedjlpdblhp";
			const legacyFirefoxUrl = "https://addons.mozilla.org/firefox/addon/vue-js-devtools-v6-legacy";
			console.log(`%cThe legacy version of chrome extension that supports both Vue 2 and Vue 3 has been moved to %c ${legacyChromeUrl}`, "font-size: 14px;", "text-decoration: underline; cursor: pointer;font-size: 14px;");
			console.log(`%cThe legacy version of firefox extension that supports both Vue 2 and Vue 3 has been moved to %c ${legacyFirefoxUrl}`, "font-size: 14px;", "text-decoration: underline; cursor: pointer;font-size: 14px;");
			console.log("%cPlease install and enable only the legacy version for your Vue2 app.", "font-bold: 500; font-size: 14px;");
			console.log("%c[_____Vue DevTools v7 log_____]", "color: red; font-bold: 600; font-size: 16px;");
		});
		hook.on.setupDevtoolsPlugin((pluginDescriptor, setupFn) => {
			addDevToolsPluginToBuffer(pluginDescriptor, setupFn);
			const { app } = activeAppRecord ?? {};
			if (pluginDescriptor.settings) initPluginSettings(pluginDescriptor.id, pluginDescriptor.settings);
			if (!app) return;
			callDevToolsPluginSetupFn([pluginDescriptor, setupFn], app);
		});
		onLegacyDevToolsPluginApiAvailable(() => {
			devtoolsPluginBuffer.filter(([item]) => item.id !== "components").forEach(([pluginDescriptor, setupFn]) => {
				_devtoolsHook.emit(DevToolsHooks.SETUP_DEVTOOLS_PLUGIN, pluginDescriptor, setupFn, { target: "legacy" });
			});
		});
		hook.on.vueAppInit(async (app, version, types) => {
			const normalizedAppRecord = {
				...createAppRecord(app, types),
				app,
				version
			};
			addDevToolsAppRecord(normalizedAppRecord);
			if (devtoolsAppRecords.value.length === 1) {
				setActiveAppRecord(normalizedAppRecord);
				setActiveAppRecordId(normalizedAppRecord.id);
				normalizeRouterInfo(normalizedAppRecord, activeAppRecord);
				registerDevToolsPlugin(normalizedAppRecord.app);
			}
			setupDevToolsPlugin(...createComponentsDevToolsPlugin(normalizedAppRecord.app));
			updateDevToolsState({ connected: true });
			_devtoolsHook.apps.push(app);
		});
		hook.on.vueAppUnmount(async (app) => {
			const activeRecords = devtoolsAppRecords.value.filter((appRecord) => appRecord.app !== app);
			if (activeRecords.length === 0) updateDevToolsState({ connected: false });
			removeDevToolsAppRecord(app);
			removeAppRecordId(app);
			if (activeAppRecord.value.app === app) {
				setActiveAppRecord(activeRecords[0]);
				devtoolsContext.hooks.callHook(DevToolsMessagingHookKeys.SEND_ACTIVE_APP_UNMOUNTED_TO_CLIENT);
			}
			target.__VUE_DEVTOOLS_GLOBAL_HOOK__.apps.splice(target.__VUE_DEVTOOLS_GLOBAL_HOOK__.apps.indexOf(app), 1);
			removeRegisteredPluginApp(app);
		});
		subscribeDevToolsHook(_devtoolsHook);
		if (!target.__VUE_DEVTOOLS_GLOBAL_HOOK__) Object.defineProperty(target, "__VUE_DEVTOOLS_GLOBAL_HOOK__", {
			get() {
				return _devtoolsHook;
			},
			configurable: true
		});
		else if (!isNuxtApp) Object.assign(__VUE_DEVTOOLS_GLOBAL_HOOK__, _devtoolsHook);
	}
	//#endregion
	//#region src/prepare.ts
	({
		hook,
		init: () => {
			initDevTools();
		},
		get ctx() {
			return devtoolsContext;
		},
		get api() {
			return devtoolsContext.api;
		}
	}).init();
	window.__VUE_DEVTOOLS_BROWSER_EXTENSION_DETECTED__ = true;
	//#endregion
})();
