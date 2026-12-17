"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
var __objRest = (source, exclude) => {
  var target = {};
  for (var prop in source)
    if (__hasOwnProp.call(source, prop) && exclude.indexOf(prop) < 0)
      target[prop] = source[prop];
  if (source != null && __getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(source)) {
      if (exclude.indexOf(prop) < 0 && __propIsEnum.call(source, prop))
        target[prop] = source[prop];
    }
  return target;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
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

// src/index.ts
var index_exports = {};
__export(index_exports, {
  EmailEditor: () => EmailEditor,
  SAMPLE_TEMPLATES: () => SAMPLE_TEMPLATES,
  SignupFormBuilder: () => SignupFormBuilder,
  addElement: () => addElement,
  cn: () => cn,
  findElement: () => findElement,
  generateHtml: () => generateHtml,
  loadState: () => loadState,
  moveElement: () => moveElement,
  redo: () => redo,
  removeElement: () => removeElement,
  selectElement: () => selectElement,
  setViewMode: () => setViewMode,
  undo: () => undo,
  updateCanvasSettings: () => updateCanvasSettings,
  updateElement: () => updateElement
});
module.exports = __toCommonJS(index_exports);

// src/components/EmailEditor.tsx
var import_react12 = __toESM(require("react"));
var import_react_redux6 = require("react-redux");

// src/store/index.ts
var import_toolkit3 = require("@reduxjs/toolkit");

// src/store/editorSlice.ts
var import_toolkit = require("@reduxjs/toolkit");
var import_uuid = require("uuid");
function findElement(elements, id) {
  var _a;
  if (!id) return void 0;
  for (const el of elements) {
    if (el.id === id) return el;
    for (const col of (_a = el.content.columns) != null ? _a : []) {
      const found = findElement(col.elements, id);
      if (found) return found;
    }
  }
  return void 0;
}
function findContainer(elements, id) {
  var _a;
  if (elements.some((el) => el.id === id)) return elements;
  for (const el of elements) {
    for (const col of (_a = el.content.columns) != null ? _a : []) {
      const found = findContainer(col.elements, id);
      if (found) return found;
    }
  }
  return void 0;
}
function findColumn(elements, parentId, columnId) {
  var _a, _b;
  return (_b = (_a = findElement(elements, parentId)) == null ? void 0 : _a.content.columns) == null ? void 0 : _b.find((col) => col.id === columnId);
}
var initialState = {
  elements: [],
  selectedElementId: null,
  viewMode: "desktop",
  canvasSettings: {
    width: 600,
    backgroundColor: "#ffffff",
    fontFamily: "Arial, sans-serif",
    textColor: "#000000",
    linkColor: "#007bff",
    lineHeight: "1.5"
  },
  history: {
    past: [],
    future: []
  }
};
var editorSlice = (0, import_toolkit.createSlice)({
  name: "editor",
  initialState,
  reducers: {
    undo: (state) => {
      if (state.history.past.length > 0) {
        const previous = state.history.past[state.history.past.length - 1];
        const newPast = state.history.past.slice(0, -1);
        state.history.future.unshift({
          elements: state.elements,
          selectedElementId: state.selectedElementId,
          canvasSettings: state.canvasSettings
        });
        state.elements = previous.elements;
        state.selectedElementId = previous.selectedElementId;
        state.canvasSettings = previous.canvasSettings;
        state.history.past = newPast;
      }
    },
    redo: (state) => {
      if (state.history.future.length > 0) {
        const next = state.history.future[0];
        const newFuture = state.history.future.slice(1);
        state.history.past.push({
          elements: state.elements,
          selectedElementId: state.selectedElementId,
          canvasSettings: state.canvasSettings
        });
        state.elements = next.elements;
        state.selectedElementId = next.selectedElementId;
        state.canvasSettings = next.canvasSettings;
        state.history.future = newFuture;
      }
    },
    addElement: (state, action) => {
      var _a;
      saveHistory(state);
      const newElement = {
        id: (0, import_uuid.v4)(),
        type: action.payload.type,
        content: getDefaultContent(action.payload.type),
        style: getDefaultStyle(action.payload.type)
      };
      const { parentId, columnId, index } = action.payload;
      if (parentId && columnId) {
        (_a = findColumn(state.elements, parentId, columnId)) == null ? void 0 : _a.elements.push(newElement);
      } else {
        if (index !== void 0 && index >= 0) {
          state.elements.splice(index, 0, newElement);
        } else {
          state.elements.push(newElement);
        }
      }
      state.selectedElementId = newElement.id;
    },
    loadState: (state, action) => {
      state.elements = action.payload.elements;
      state.canvasSettings = action.payload.canvasSettings;
      state.history = { past: [], future: [] };
      state.selectedElementId = null;
    },
    updateElement: (state, action) => {
      saveHistory(state);
      const element = findElement(state.elements, action.payload.id);
      if (element) {
        Object.assign(element, action.payload.changes);
      }
    },
    removeElement: (state, action) => {
      saveHistory(state);
      const container = findContainer(state.elements, action.payload);
      if (container) {
        container.splice(container.findIndex((el) => el.id === action.payload), 1);
      }
      if (!findElement(state.elements, state.selectedElementId)) {
        state.selectedElementId = null;
      }
    },
    selectElement: (state, action) => {
      state.selectedElementId = action.payload;
    },
    /** Reorders within one list: the canvas, or a single column when parentId and columnId are given. */
    moveElement: (state, action) => {
      var _a;
      const { dragIndex, hoverIndex, parentId, columnId } = action.payload;
      const list = parentId && columnId ? (_a = findColumn(state.elements, parentId, columnId)) == null ? void 0 : _a.elements : state.elements;
      if (!(list == null ? void 0 : list[dragIndex])) return;
      saveHistory(state);
      const [dragElement] = list.splice(dragIndex, 1);
      list.splice(hoverIndex, 0, dragElement);
    },
    setViewMode: (state, action) => {
      state.viewMode = action.payload;
    },
    updateCanvasSettings: (state, action) => {
      saveHistory(state);
      state.canvasSettings = __spreadValues(__spreadValues({}, state.canvasSettings), action.payload);
    }
  }
});
function saveHistory(state) {
  state.history.past.push({
    elements: state.elements,
    selectedElementId: state.selectedElementId,
    canvasSettings: state.canvasSettings
  });
  state.history.future = [];
}
function getDefaultContent(type) {
  switch (type) {
    case "text":
      return { text: "Edit this text" };
    case "button":
      return { label: "Click Me", url: "#" };
    case "image":
      return { url: "", alt: "" };
    case "divider":
      return {};
    case "social":
      return {
        socialLinks: [
          { network: "facebook", url: "#" },
          { network: "twitter", url: "#" },
          { network: "instagram", url: "#" }
        ]
      };
    case "columns":
      return {
        columns: [
          { id: (0, import_uuid.v4)(), elements: [] },
          { id: (0, import_uuid.v4)(), elements: [] }
        ]
      };
    case "columns-3":
      return {
        columns: [
          { id: (0, import_uuid.v4)(), elements: [] },
          { id: (0, import_uuid.v4)(), elements: [] },
          { id: (0, import_uuid.v4)(), elements: [] }
        ]
      };
    case "section":
      return {
        columns: [
          { id: (0, import_uuid.v4)(), elements: [] }
        ]
      };
    case "product":
      return {
        imageUrl: "",
        text: "Amazing Product Title",
        price: "99.99",
        currency: "$",
        url: "#",
        label: "Buy Now"
      };
    case "video":
      return {
        url: "#",
        thumbnailUrl: "",
        alt: "Watch Video"
      };
    case "countdown":
      return {
        endTime: new Date(Date.now() + 864e5).toISOString(),
        // 24 hours from now
        style: { backgroundColor: "#f0f0f0", padding: "10px" }
      };
    case "html":
      return {
        html: '<div style="background:#f8f9fa;padding:20px;text-align:center;border:1px dashed #ccc;"><strong>HTML Block</strong><br/>Edit to add custom code</div>'
      };
    default:
      return {};
  }
}
function getDefaultStyle(type) {
  const base = { padding: "10px", margin: "0px", mobile: {} };
  switch (type) {
    case "button":
      return __spreadProps(__spreadValues({}, base), { padding: "10px 20px", backgroundColor: "#007bff", color: "#ffffff", borderRadius: "4px", textAlign: "center", width: "auto", display: "inline-block" });
    case "image":
      return __spreadProps(__spreadValues({}, base), { width: "100%", textAlign: "center" });
    case "spacer":
      return __spreadProps(__spreadValues({}, base), { height: "32px" });
    case "divider":
      return __spreadProps(__spreadValues({}, base), { borderTopWidth: "1px", borderTopColor: "#eeeeee", borderTopStyle: "solid", paddingTop: "10px", paddingBottom: "10px" });
    case "section":
      return { padding: "20px 0px", margin: "0px", backgroundColor: "#ffffff", backgroundImage: "", backgroundSize: "cover", backgroundPosition: "center", backgroundRepeat: "no-repeat", width: "100%", mobile: {} };
    case "product":
      return __spreadProps(__spreadValues({}, base), { backgroundColor: "#ffffff", textAlign: "center" });
    case "video":
      return __spreadProps(__spreadValues({}, base), { width: "100%", textAlign: "center" });
    case "countdown":
      return __spreadProps(__spreadValues({}, base), { padding: "20px", backgroundColor: "#333333", color: "#ffffff", textAlign: "center" });
    default:
      return base;
  }
}
var { addElement, updateElement, removeElement, selectElement, moveElement, updateCanvasSettings, setViewMode, undo, redo, loadState } = editorSlice.actions;
var editorSlice_default = editorSlice.reducer;

// src/store/formEditorSlice.ts
var import_toolkit2 = require("@reduxjs/toolkit");
var import_uuid2 = require("uuid");
var initialSettings = {
  width: 600,
  backgroundColor: "#ffffff",
  borderRadius: 8,
  padding: "20px",
  fontFamily: "Arial, sans-serif",
  overlayColor: "rgba(0, 0, 0, 0.5)",
  overlayOpacity: 0.5,
  position: "center"
};
var initialBehavior = {
  triggerConfig: {
    timeoutSeconds: 5,
    exitIntent: true
  },
  displayFrequency: "once_per_user",
  deviceTargeting: "all"
};
var initialStep = {
  id: (0, import_uuid2.v4)(),
  name: "Email Opt-in",
  elements: []
};
var initialState2 = {
  steps: [initialStep],
  currentStepId: initialStep.id,
  formSettings: initialSettings,
  behavior: initialBehavior,
  selectedElementId: null,
  history: {
    past: [],
    future: []
  }
};
var formEditorSlice = (0, import_toolkit2.createSlice)({
  name: "formEditor",
  initialState: initialState2,
  reducers: {
    // --- Step Management ---
    addStep: (state, action) => {
      saveHistory2(state);
      const newStep = {
        id: (0, import_uuid2.v4)(),
        name: action.payload.name,
        elements: []
      };
      state.steps.push(newStep);
      state.currentStepId = newStep.id;
    },
    removeStep: (state, action) => {
      saveHistory2(state);
      state.steps = state.steps.filter((s) => s.id !== action.payload);
      if (state.currentStepId === action.payload && state.steps.length > 0) {
        state.currentStepId = state.steps[0].id;
      }
    },
    setActiveStep: (state, action) => {
      state.currentStepId = action.payload;
      state.selectedElementId = null;
    },
    renameStep: (state, action) => {
      saveHistory2(state);
      const step = state.steps.find((s) => s.id === action.payload.id);
      if (step) {
        step.name = action.payload.name;
      }
    },
    // --- Global Settings ---
    updateFormSettings: (state, action) => {
      saveHistory2(state);
      state.formSettings = __spreadValues(__spreadValues({}, state.formSettings), action.payload);
    },
    updateBehavior: (state, action) => {
      saveHistory2(state);
      state.behavior = __spreadValues(__spreadValues({}, state.behavior), action.payload);
    },
    // --- Element Management (Scoped to Current Step) ---
    addElement: (state, action) => {
      saveHistory2(state);
      const currentStep = state.steps.find((s) => s.id === state.currentStepId);
      if (!currentStep) return;
      const newElement = {
        id: (0, import_uuid2.v4)(),
        type: action.payload.type,
        content: getDefaultContent2(action.payload.type),
        style: getDefaultStyle2(action.payload.type)
      };
      if (action.payload.index !== void 0 && action.payload.index >= 0) {
        currentStep.elements.splice(action.payload.index, 0, newElement);
      } else {
        currentStep.elements.push(newElement);
      }
      state.selectedElementId = newElement.id;
    },
    updateElement: (state, action) => {
      saveHistory2(state);
      const currentStep = state.steps.find((s) => s.id === state.currentStepId);
      if (!currentStep) return;
      const index = currentStep.elements.findIndex((el) => el.id === action.payload.id);
      if (index !== -1) {
        currentStep.elements[index] = __spreadValues(__spreadValues({}, currentStep.elements[index]), action.payload.changes);
      }
    },
    removeElement: (state, action) => {
      saveHistory2(state);
      const currentStep = state.steps.find((s) => s.id === state.currentStepId);
      if (!currentStep) return;
      currentStep.elements = currentStep.elements.filter((el) => el.id !== action.payload);
      if (state.selectedElementId === action.payload) {
        state.selectedElementId = null;
      }
    },
    selectElement: (state, action) => {
      state.selectedElementId = action.payload;
    },
    moveElement: (state, action) => {
      saveHistory2(state);
      const currentStep = state.steps.find((s) => s.id === state.currentStepId);
      if (!currentStep) return;
      const { dragIndex, hoverIndex } = action.payload;
      const dragElement = currentStep.elements[dragIndex];
      currentStep.elements.splice(dragIndex, 1);
      currentStep.elements.splice(hoverIndex, 0, dragElement);
    },
    // --- History ---
    undo: (state) => {
      if (state.history.past.length > 0) {
        const previous = state.history.past[state.history.past.length - 1];
        const newPast = state.history.past.slice(0, -1);
        state.history.future.unshift({
          steps: state.steps,
          formSettings: state.formSettings,
          behavior: state.behavior,
          currentStepId: state.currentStepId
        });
        state.steps = previous.steps;
        state.formSettings = previous.formSettings;
        state.behavior = previous.behavior;
        state.currentStepId = previous.currentStepId;
        state.history.past = newPast;
      }
    },
    redo: (state) => {
      if (state.history.future.length > 0) {
        const next = state.history.future[0];
        const newFuture = state.history.future.slice(1);
        state.history.past.push({
          steps: state.steps,
          formSettings: state.formSettings,
          behavior: state.behavior,
          currentStepId: state.currentStepId
        });
        state.steps = next.steps;
        state.formSettings = next.formSettings;
        state.behavior = next.behavior;
        state.currentStepId = next.currentStepId;
        state.history.future = newFuture;
      }
    }
  }
});
function saveHistory2(state) {
  if (state.history.past.length > 20) {
    state.history.past.shift();
  }
  state.history.past.push({
    steps: JSON.parse(JSON.stringify(state.steps)),
    // Deep copy
    formSettings: __spreadValues({}, state.formSettings),
    behavior: __spreadValues({}, state.behavior),
    currentStepId: state.currentStepId
  });
  state.history.future = [];
}
function getDefaultContent2(type) {
  switch (type) {
    case "text":
      return { text: "<strong>Sign up for updates</strong><br>Get news and special offers." };
    case "image":
      return { url: "https://via.placeholder.com/150", alt: "Placeholder" };
    case "form-input":
      return { label: "Email Address", placeholder: "Enter your email", required: true, inputType: "email" };
    case "form-submit":
      return { label: "Subscribe", width: "100%" };
    case "button":
      return { label: "No thanks", url: "#", width: "auto" };
    case "spacer":
      return {};
    case "divider":
      return {};
    default:
      return {};
  }
}
function getDefaultStyle2(type) {
  const base = { padding: "10px", margin: "0px" };
  switch (type) {
    case "form-submit":
      return __spreadProps(__spreadValues({}, base), {
        backgroundColor: "#333333",
        color: "#ffffff",
        padding: "12px 24px",
        borderRadius: "4px",
        textAlign: "center",
        fontWeight: "bold",
        width: "100%",
        cursor: "pointer"
      });
    case "form-input":
      return __spreadProps(__spreadValues({}, base), {
        border: "1px solid #ccc",
        borderRadius: "4px",
        padding: "10px",
        width: "100%",
        backgroundColor: "#fff",
        color: "#333"
      });
    case "text":
      return __spreadProps(__spreadValues({}, base), { textAlign: "center", color: "#333" });
    case "button":
      return __spreadProps(__spreadValues({}, base), { color: "#666", textDecoration: "underline", fontSize: "14px", textAlign: "center" });
    default:
      return base;
  }
}
var {
  addStep,
  removeStep,
  setActiveStep,
  renameStep,
  updateFormSettings,
  updateBehavior,
  addElement: addElement2,
  updateElement: updateElement2,
  removeElement: removeElement2,
  selectElement: selectElement2,
  moveElement: moveElement2,
  undo: undo2,
  redo: redo2
} = formEditorSlice.actions;
var formEditorSlice_default = formEditorSlice.reducer;

// src/store/index.ts
var rootReducer = (0, import_toolkit3.combineReducers)({
  editor: editorSlice_default,
  formEditor: formEditorSlice_default
});
function createEditorStore(design) {
  const blank = rootReducer(void 0, { type: "@@init" });
  return (0, import_toolkit3.configureStore)({
    reducer: rootReducer,
    preloadedState: design ? __spreadProps(__spreadValues({}, blank), { editor: __spreadProps(__spreadValues({}, blank.editor), { elements: design.elements, canvasSettings: design.canvasSettings }) }) : blank
  });
}
var store = createEditorStore();

// src/components/EmailEditor.tsx
var import_react_dnd5 = require("react-dnd");
var import_react_dnd_html5_backend = require("react-dnd-html5-backend");

// src/components/layout/Header.tsx
var import_react5 = __toESM(require("react"));
var import_lucide_react5 = require("lucide-react");

// src/components/ui/button.tsx
var React = __toESM(require("react"));
var import_class_variance_authority = require("class-variance-authority");

// src/lib/utils.ts
var import_clsx = require("clsx");
var import_tailwind_merge = require("tailwind-merge");
function cn(...inputs) {
  return (0, import_tailwind_merge.twMerge)((0, import_clsx.clsx)(inputs));
}
function formatEndDate(endTime) {
  const date = new Date(endTime != null ? endTime : "");
  if (Number.isNaN(date.getTime())) return "soon";
  return date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

// src/components/ui/button.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var buttonVariants = (0, import_class_variance_authority.cva)(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline: "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline"
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);
var Button = React.forwardRef(
  (_a, ref) => {
    var _b = _a, { className, variant, size, asChild = false } = _b, props = __objRest(_b, ["className", "variant", "size", "asChild"]);
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "button",
      __spreadValues({
        className: cn(buttonVariants({ variant, size, className })),
        ref
      }, props)
    );
  }
);
Button.displayName = "Button";

// src/components/ui/input.tsx
var React2 = __toESM(require("react"));
var import_jsx_runtime2 = require("react/jsx-runtime");
var Input = React2.forwardRef(
  (_a, ref) => {
    var _b = _a, { className, type } = _b, props = __objRest(_b, ["className", "type"]);
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "input",
      __spreadValues({
        type,
        className: cn(
          "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
          className
        ),
        ref
      }, props)
    );
  }
);
Input.displayName = "Input";

// src/components/ui/separator.tsx
var React3 = __toESM(require("react"));
var import_jsx_runtime3 = require("react/jsx-runtime");
var Separator = React3.forwardRef((_a, ref) => {
  var _b = _a, { className, orientation = "horizontal" } = _b, props = __objRest(_b, ["className", "orientation"]);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
    "div",
    __spreadValues({
      ref,
      className: cn(
        "shrink-0 bg-border",
        orientation === "horizontal" ? "h-[1px] w-full" : "h-full w-[1px]",
        className
      )
    }, props)
  );
});
Separator.displayName = "Separator";

// src/components/layout/Header.tsx
var import_react_redux = require("react-redux");

// src/lib/export.ts
function getStyleString(style) {
  return Object.entries(style || {}).filter(([k]) => k !== "mobile").map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}: ${v}`).join("; ");
}
function getMobileClass(id) {
  return `m-${id}`;
}
function getMobileCss(elements) {
  let css = "";
  const visit = (el) => {
    var _a, _b;
    if (((_a = el.style) == null ? void 0 : _a.mobile) && Object.keys(el.style.mobile).length > 0) {
      const rules = Object.entries(el.style.mobile).map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}: ${v} !important`).join("; ");
      css += `.${getMobileClass(el.id)} { ${rules} } 
`;
    }
    if ((_b = el.content) == null ? void 0 : _b.columns) {
      el.content.columns.forEach((col) => col.elements.forEach(visit));
    }
  };
  elements.forEach(visit);
  return css;
}
function renderElement(el) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
  let content = "";
  const styleString = getStyleString(el.style);
  const mobileClass = getMobileClass(el.id);
  const wrap = (html) => el.type !== "columns" && el.type !== "columns-3" && el.type !== "section" ? `<div class="${mobileClass}" style="${styleString}">${html}</div>` : html;
  switch (el.type) {
    case "text":
      content = el.content.text;
      return `<div class="${mobileClass}" style="${styleString}">${el.content.text}</div>`;
    case "button":
      return `
                <div class="${mobileClass}" style="text-align: ${el.style.textAlign || "center"}; padding: ${el.style.padding || "10px"};">
                    <a href="${el.content.url}" style="display: inline-block; background-color: ${el.style.backgroundColor}; color: ${el.style.color}; padding: 12px 24px; text-decoration: none; border-radius: ${el.style.borderRadius || "4px"}; font-weight: bold;">
                        ${el.content.label}
                    </a>
                </div>`;
    case "image":
      if (!el.content.url) return "";
      return `
                <div class="${mobileClass}" style="text-align: ${el.style.textAlign || "center"}; padding: ${el.style.padding || "0"};${el.style.backgroundColor ? ` background-color: ${el.style.backgroundColor};` : ""}">
                    <img src="${el.content.url}" alt="${el.content.alt || ""}" style="max-width: 100%; height: auto; display: inline-block; vertical-align: middle; border: 0;" />
                </div>`;
    case "divider":
      return `<div class="${mobileClass}" style="padding: ${el.style.padding || "10px 0"};">
                <hr style="border: 0; border-top: 1px solid ${el.style.borderTopColor || "#eeeeee"};" />
            </div>`;
    case "spacer":
      return `<div class="${mobileClass}" style="height: ${el.style.height || "32px"}; line-height: ${el.style.height || "32px"}; font-size: 0;">&nbsp;</div>`;
    case "social":
      return `<div class="${mobileClass}" style="text-align: center; padding: 20px;">
                ${(el.content.socialLinks || []).map(
        (link) => `<a href="${link.url}" style="display:inline-block; margin: 0 5px; color: ${el.style.color || "#374151"}; text-decoration: none;">${link.network}</a>`
      ).join("")}
            </div>`;
    case "product":
      return `
                 <table width="100%" border="0" cellpadding="0" cellspacing="0" class="${mobileClass}" style="${styleString}">
                    ${el.content.imageUrl ? `<tr>
                        <td align="center" style="padding-bottom: 16px;">
                            <img src="${el.content.imageUrl}" alt="${el.content.text}" style="max-width: 100%; height: auto; display: block; border: 0;" />
                        </td>
                    </tr>` : ""}
                    <tr>
                        <td align="center" style="padding-bottom: 8px;">
                            <h3 style="margin: 0; font-size: 18px; font-weight: bold; color: inherit;">${el.content.text}</h3>
                        </td>
                    </tr>
                    <tr>
                        <td align="center" style="padding-bottom: 16px;">
                            <p style="margin: 0; font-size: 16px; color: #666;">${el.content.currency}${el.content.price}</p>
                        </td>
                    </tr>
                    <tr>
                        <td align="center">
                            <a href="${el.content.url}" style="display: inline-block; background-color: #007bff; color: #ffffff; padding: 10px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">
                                ${el.content.label}
                            </a>
                        </td>
                    </tr>
                 </table>
            `;
    case "video":
      if (!el.content.thumbnailUrl) return "";
      return `
                <div class="${mobileClass}" style="text-align: center; position: relative;">
                    <a href="${el.content.url}" target="_blank" style="display: block; position: relative; text-decoration: none;">
                         <img src="${el.content.thumbnailUrl}" alt="${el.content.alt}" style="max-width: 100%; height: auto; display: block; border: 0;" />
                         <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 64px; height: 64px; background: rgba(0,0,0,0.5); border-radius: 50%;">
                            <div style="border-style: solid; border-width: 10px 0 10px 20px; border-color: transparent transparent transparent white; position: absolute; top: 50%; left: 50%; transform: translate(-30%, -50%);"></div>
                         </div>
                    </a>
                </div>
            `;
    case "countdown":
      return `
                <div class="${mobileClass}" style="text-align: center; padding: ${el.style.padding || "20px"}; background-color: ${el.style.backgroundColor || "#333"}; color: ${el.style.color || "white"};">
                     <h3 style="margin: 0; font-size: 18px; font-weight: bold;">Offer ends ${formatEndDate(el.content.endTime)}</h3>
                </div>
            `;
    case "section":
      return `
                <table width="100%" border="0" cellpadding="0" cellspacing="0" class="${mobileClass}" style="${styleString}">
                    <tr>
                        <td align="center">
                             <table width="100%" border="0" cellpadding="0" cellspacing="0">
                                <tr>
                                     ${(el.content.columns || []).map((col) => `
                                        <td class="stack-column" valign="top" style="padding: 0;">
                                            ${col.elements.map((child) => renderElement(child)).join("")}
                                        </td>
                                     `).join("")}
                                </tr>
                             </table>
                        </td>
                    </tr>
                </table>
            `;
    case "columns":
      return `
                <table width="100%" border="0" cellpadding="0" cellspacing="0" class="${mobileClass}">
                    <tr>
                        <td class="stack-column" width="50%" valign="top" style="padding: 0;">
                            ${(((_b = (_a = el.content.columns) == null ? void 0 : _a[0]) == null ? void 0 : _b.elements) || []).map((child) => renderElement(child)).join("")}
                        </td>
                        <td class="stack-column" width="50%" valign="top" style="padding: 0;">
                            ${(((_d = (_c = el.content.columns) == null ? void 0 : _c[1]) == null ? void 0 : _d.elements) || []).map((child) => renderElement(child)).join("")}
                        </td>
                    </tr>
                </table>
            `;
    case "columns-3":
      return `
                <table width="100%" border="0" cellpadding="0" cellspacing="0" class="${mobileClass}">
                    <tr>
                        <td class="stack-column" width="33.33%" valign="top" style="padding: 0;">
                            ${(((_f = (_e = el.content.columns) == null ? void 0 : _e[0]) == null ? void 0 : _f.elements) || []).map((child) => renderElement(child)).join("")}
                        </td>
                        <td class="stack-column" width="33.33%" valign="top" style="padding: 0;">
                            ${(((_h = (_g = el.content.columns) == null ? void 0 : _g[1]) == null ? void 0 : _h.elements) || []).map((child) => renderElement(child)).join("")}
                        </td>
                        <td class="stack-column" width="33.33%" valign="top" style="padding: 0;">
                            ${(((_j = (_i = el.content.columns) == null ? void 0 : _i[2]) == null ? void 0 : _j.elements) || []).map((child) => renderElement(child)).join("")}
                        </td>
                    </tr>
                </table>
            `;
    case "html":
      return `<div class="${mobileClass}" style="${styleString}">${el.content.html || ""}</div>`;
    default:
      return "";
  }
}
function generateHtml(state) {
  const { elements, canvasSettings } = state;
  const mobileCss = getMobileCss(elements);
  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Newsletter</title>
<style>
    a { color: ${canvasSettings.linkColor || "#007bff"}; text-decoration: underline; }
    /* Mobile Styles */
    @media only screen and (max-width: 480px) {
        ${mobileCss}
        .stack-column { display: block !important; width: 100% !important; box-sizing: border-box !important; }
    }
</style>
</head>
<body style="margin: 0; padding: 0; background-color: ${canvasSettings.backgroundColor}; font-family: ${canvasSettings.fontFamily}; color: ${canvasSettings.textColor || "#000000"}; line-height: ${canvasSettings.lineHeight || "1.5"};">
    <center>
    <!--[if mso]><table role="presentation" border="0" cellpadding="0" cellspacing="0" width="${canvasSettings.width}"><tr><td><![endif]-->
    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="width: 100%; max-width: ${canvasSettings.width}px; background-color: #ffffff; margin-top: 20px; margin-bottom: 20px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        ${elements.map((el) => `<tr><td align="center" style="padding:0;">${renderElement(el)}</td></tr>`).join("")}
    </table>
    <!--[if mso]></td></tr></table><![endif]-->
    </center>
</body>
</html>
    `;
}

// src/components/ui/PreviewModal.tsx
var import_react = require("react");
var import_lucide_react = require("lucide-react");
var import_jsx_runtime4 = require("react/jsx-runtime");
var PreviewModal = ({ isOpen, onClose, editorState, onSendTestEmail }) => {
  const [html, setHtml] = (0, import_react.useState)("");
  const [viewMode, setViewMode2] = (0, import_react.useState)("desktop");
  const [testEmail, setTestEmail] = (0, import_react.useState)("");
  const [isSending, setIsSending] = (0, import_react.useState)(false);
  const handleSendTest = async () => {
    if (!onSendTestEmail || !testEmail) return;
    setIsSending(true);
    try {
      await onSendTestEmail(testEmail, html);
      alert(`Test sent to ${testEmail}`);
    } catch (e) {
      console.error(e);
      alert("Failed to send test email");
    } finally {
      setIsSending(false);
    }
  };
  (0, import_react.useEffect)(() => {
    if (isOpen) {
      const generatedHtml = generateHtml(editorState);
      setHtml(generatedHtml);
    }
  }, [isOpen, editorState]);
  if (!isOpen) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "fixed inset-0 z-[100] flex flex-col bg-background/95 backdrop-blur-sm animate-in fade-in zoom-in duration-200", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "h-14 border-b flex items-center justify-between px-6 bg-background", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex items-center gap-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h2", { className: "font-semibold text-lg", children: "Preview" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex items-center bg-muted rounded-lg p-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
            Button,
            {
              variant: viewMode === "desktop" ? "secondary" : "ghost",
              size: "sm",
              className: "h-7 px-2",
              onClick: () => setViewMode2("desktop"),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react.Monitor, { size: 14, className: "mr-2" }),
                "Desktop"
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
            Button,
            {
              variant: viewMode === "mobile" ? "secondary" : "ghost",
              size: "sm",
              className: "h-7 px-2",
              onClick: () => setViewMode2("mobile"),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react.Smartphone, { size: 14, className: "mr-2" }),
                "Mobile"
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex items-center gap-2", children: [
        onSendTestEmail && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "flex items-center gap-2 mr-4", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
            Input,
            {
              placeholder: "Test email",
              value: testEmail,
              onChange: (e) => setTestEmail(e.target.value),
              className: "h-8 w-48 text-xs"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(Button, { size: "sm", onClick: handleSendTest, disabled: isSending || !testEmail, children: [
            isSending ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react.Loader2, { size: 14, className: "animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react.Send, { size: 14, className: "mr-2" }),
            "Send"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Button, { variant: "ghost", size: "icon", onClick: onClose, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_lucide_react.X, { size: 20 }) })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "flex-1 overflow-auto bg-slate-100 flex justify-center p-8", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
      "div",
      {
        className: `bg-white shadow-2xl transition-all duration-300 origin-top overflow-hidden border border-slate-200
                        ${viewMode === "mobile" ? "w-[375px] h-[812px] rounded-[40px] border-8 border-slate-800" : "w-[800px] h-full rounded-lg"}
                    `,
        children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
          "iframe",
          {
            srcDoc: html,
            className: `w-full h-full bg-white ${viewMode === "mobile" ? "rounded-[32px]" : ""}`,
            title: "Preview",
            sandbox: "allow-same-origin"
          }
        )
      }
    ) })
  ] });
};

// src/components/ui/TemplateListModal.tsx
var import_react2 = require("react");
var import_lucide_react2 = require("lucide-react");
var import_jsx_runtime5 = require("react/jsx-runtime");
var TemplateListModal = ({ isOpen, onClose, onLoad, fetchTemplates }) => {
  const [templates, setTemplates] = (0, import_react2.useState)([]);
  const [loading, setLoading] = (0, import_react2.useState)(false);
  (0, import_react2.useEffect)(() => {
    if (isOpen) {
      loadTemplates();
    }
  }, [isOpen]);
  const loadTemplates = async () => {
    setLoading(true);
    try {
      let data;
      if (fetchTemplates) {
        data = await fetchTemplates();
      } else {
        const res = await fetch("/api/templates");
        data = await res.json();
      }
      if (Array.isArray(data)) {
        setTemplates(data);
      } else {
        console.error("Templates data is not an array:", data);
        setTemplates([]);
      }
    } catch (e) {
      console.error("Failed to load templates:", e);
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  };
  if (!isOpen) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm animate-in fade-in duration-200", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "bg-card border shadow-lg rounded-lg w-[600px] h-[500px] flex flex-col", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "flex items-center justify-between p-4 border-b", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { className: "text-lg font-semibold", children: "Load Template" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Button, { variant: "ghost", size: "icon", onClick: onClose, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_lucide_react2.X, { size: 18 }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "flex-1 overflow-y-auto p-4", children: loading ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "flex flex-col items-center justify-center h-full text-muted-foreground", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_lucide_react2.Loader2, { className: "animate-spin mb-2" }),
      "Loading templates..."
    ] }) : templates.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "flex flex-col items-center justify-center h-full text-muted-foreground", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_lucide_react2.FileText, { size: 48, className: "mb-4 opacity-50" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: "No templates found." })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "grid gap-3", children: templates.map((template) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "flex items-center justify-between p-4 rounded-md border bg-muted/20 hover:bg-muted/40 transition-colors", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { className: "font-medium", children: template.name }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "text-xs text-muted-foreground", children: [
          new Date(template.updatedAt).toLocaleDateString(),
          " at ",
          new Date(template.updatedAt).toLocaleTimeString()
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Button, { size: "sm", onClick: () => {
        onLoad(template.data);
        onClose();
      }, children: "Load" })
    ] }, template.id)) }) })
  ] }) });
};

// src/components/ui/AiLayoutModal.tsx
var import_react3 = require("react");
var import_lucide_react3 = require("lucide-react");

// src/components/ui/label.tsx
var React6 = __toESM(require("react"));
var import_class_variance_authority2 = require("class-variance-authority");
var import_jsx_runtime6 = require("react/jsx-runtime");
var labelVariants = (0, import_class_variance_authority2.cva)(
  "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
);
var Label = React6.forwardRef((_a, ref) => {
  var _b = _a, { className } = _b, props = __objRest(_b, ["className"]);
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
    "label",
    __spreadValues({
      ref,
      className: cn(labelVariants(), className)
    }, props)
  );
});
Label.displayName = "Label";

// src/components/ui/AiLayoutModal.tsx
var import_jsx_runtime7 = require("react/jsx-runtime");
var AiLayoutModal = ({
  isOpen,
  onClose,
  onSuccess,
  onGenerate
}) => {
  const [prompt, setPrompt] = (0, import_react3.useState)("");
  const [isLoading, setIsLoading] = (0, import_react3.useState)(false);
  const handleGenerate = async () => {
    if (!prompt) return;
    setIsLoading(true);
    try {
      const newState = await onGenerate(prompt);
      onSuccess(newState);
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to generate layout");
    } finally {
      setIsLoading(false);
    }
  };
  if (!isOpen) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "bg-background w-[600px] rounded-xl shadow-2xl flex flex-col overflow-hidden border", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "h-14 border-b px-4 flex items-center justify-between bg-muted/20", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "flex items-center gap-2 text-primary", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react3.Sparkles, { size: 18 }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h3", { className: "font-semibold", children: "Magic Layout Generator" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Button, { variant: "ghost", size: "icon", onClick: onClose, className: "h-8 w-8", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react3.X, { size: 18 }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "p-6 space-y-4", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "space-y-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Label, { children: "What would you like to build?" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "relative", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
            "textarea",
            {
              className: "flex min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 resize-none",
              value: prompt,
              onChange: (e) => setPrompt(e.target.value),
              placeholder: "e.g. 'A monthly newsletter for a tech startup. Include a hero section with a big announcement, a product showcase with 3 items, and a footer with social links.'",
              disabled: isLoading,
              onKeyDown: (e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  handleGenerate();
                }
              }
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "absolute bottom-2 right-2 text-xs text-muted-foreground", children: "\u2318+Enter to generate" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "flex justify-end gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Button, { variant: "outline", onClick: onClose, disabled: isLoading, children: "Cancel" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(Button, { onClick: handleGenerate, disabled: !prompt || isLoading, className: "bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white border-0", children: [
          isLoading ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react3.Loader2, { className: "mr-2 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react3.Sparkles, { className: "mr-2 h-4 w-4" }),
          "Magic Build"
        ] })
      ] }),
      isLoading && /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "flex flex-col items-center justify-center py-8 text-muted-foreground animate-pulse", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_lucide_react3.LayoutTemplate, { size: 48, className: "mb-4 opacity-50" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "font-medium", children: "Constructing your layout..." }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "text-xs", children: "This might take a few seconds" })
      ] })
    ] })
  ] }) });
};

// src/components/ui/SubjectLineModal.tsx
var import_react4 = require("react");
var import_lucide_react4 = require("lucide-react");
var import_jsx_runtime8 = require("react/jsx-runtime");
var SubjectLineModal = ({
  isOpen,
  onClose,
  onAnalyze
}) => {
  const [isLoading, setIsLoading] = (0, import_react4.useState)(false);
  const [results, setResults] = (0, import_react4.useState)(null);
  const [copiedIndex, setCopiedIndex] = (0, import_react4.useState)(null);
  (0, import_react4.useEffect)(() => {
    if (isOpen && onAnalyze) {
      setIsLoading(true);
      setResults(null);
      onAnalyze().then((data) => {
        if (data && Array.isArray(data.subjectLines)) {
          setResults(data);
        } else {
          console.error("Analysis returned invalid format:", data);
          setResults({ subjectLines: [], spamScore: 0 });
        }
      }).catch((err) => {
        console.error(err);
        alert("Analysis failed.");
        onClose();
      }).finally(() => setIsLoading(false));
    }
  }, [isOpen]);
  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2e3);
  };
  if (!isOpen) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "bg-background w-[500px] rounded-xl shadow-2xl flex flex-col overflow-hidden border", children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "h-14 border-b px-4 flex items-center justify-between bg-muted/20", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "flex items-center gap-2 text-primary", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react4.Lightbulb, { size: 18 }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("h3", { className: "font-semibold", children: "Optimize Subject Line" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Button, { variant: "ghost", size: "icon", onClick: onClose, className: "h-8 w-8", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react4.X, { size: 18 }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "p-6 min-h-[200px]", children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "flex flex-col items-center justify-center h-40 text-muted-foreground animate-pulse", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react4.Loader2, { size: 32, className: "mb-2 animate-spin" }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("p", { className: "text-sm", children: "Analyzing content..." })
    ] }) : results ? results.subjectLines.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "space-y-4", children: [
      /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "flex justify-between items-center text-sm mb-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "font-medium", children: "Recommended Subject Lines" }),
        results.spamScore !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("span", { className: `px-2 py-0.5 rounded text-xs font-mono font-bold ${results.spamScore < 3 ? "bg-green-100 text-green-700" : results.spamScore < 5 ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"}`, children: [
          "Spam Score: ",
          results.spamScore,
          "/10"
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "space-y-2", children: results.subjectLines.map((line, idx) => /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "flex items-center gap-2 p-3 rounded-lg border bg-card hover:border-primary transition-colors group", children: [
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("span", { className: "flex-1 text-sm font-medium", children: line }),
        /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(
          Button,
          {
            variant: "ghost",
            size: "icon",
            className: "h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity",
            onClick: () => handleCopy(line, idx),
            title: "Copy to clipboard",
            children: copiedIndex === idx ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react4.Check, { size: 14, className: "text-green-600" }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(import_lucide_react4.Copy, { size: 14 })
          }
        )
      ] }, idx)) })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "text-center text-muted-foreground p-4", children: "No suggestions found." }) : /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "text-center text-muted-foreground", children: "No result." }) })
  ] }) });
};

// src/lib/content-scraper.ts
function scrapeContent(state) {
  const textParts = [];
  function traverse(elements) {
    elements.forEach((el) => {
      if (el.content.text) {
        const text = el.content.text.replace(/<[^>]*>?/gm, " ");
        textParts.push(text);
      }
      if (el.content.label) textParts.push(el.content.label);
      if (el.content.alt) textParts.push(el.content.alt);
      if (el.content.columns) {
        el.content.columns.forEach((col) => traverse(col.elements));
      }
    });
  }
  traverse(state.elements);
  return {
    plainText: textParts.join("\n"),
    // Joining with newlines for context
    html: ""
    // We might not need to regenerate HTML here if we just want text for the LLM
  };
}

// src/components/layout/Header.tsx
var import_jsx_runtime9 = require("react/jsx-runtime");
var Header = ({ onSave, onLoad, onSendTestEmail, aiFeatures, options = {} }) => {
  const { title = "MailBuilder", showName = true, showTemplates = true, showSave = true, showExport = true } = options;
  const dispatch = (0, import_react_redux.useDispatch)();
  const editorState = (0, import_react_redux.useSelector)((state) => state.editor);
  const { past, future } = editorState.history;
  const isMobileView = editorState.viewMode === "mobile";
  const handleUndo = () => dispatch(undo());
  const handleRedo = () => dispatch(redo());
  const handleExport = () => {
    const html = generateHtml(editorState);
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "newsletter.html";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  const handleSave = async () => {
    if (onSave) {
      try {
        await onSave(editorState);
        alert("Saved successfully!");
      } catch (e) {
        console.error(e);
        alert("Error saving.");
      }
      return;
    }
    try {
      const response = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "My Newsletter",
          data: editorState
        })
      });
      if (response.ok) {
        alert("Template saved successfully!");
      } else {
        alert("Failed to save template");
      }
    } catch (error) {
      console.error("Save error:", error);
      alert("Error saving template");
    }
  };
  const [isPreviewOpen, setIsPreviewOpen] = import_react5.default.useState(false);
  const [isTemplatesOpen, setIsTemplatesOpen] = import_react5.default.useState(false);
  const [isAiLayoutOpen, setIsAiLayoutOpen] = import_react5.default.useState(false);
  const [isSubjectLineOpen, setIsSubjectLineOpen] = import_react5.default.useState(false);
  return /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("header", { className: "h-16 border-b flex items-center justify-between px-6 sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60", children: [
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "flex items-center gap-4", children: [
        title && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "h-8 w-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react5.Mail, { size: 18 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("span", { className: "font-semibold text-lg tracking-tight", children: title })
        ] }),
        title && showName && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Separator, { orientation: "vertical", className: "h-6 mx-2" }),
        showName && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
          Input,
          {
            type: "text",
            defaultValue: "Untitled Newsletter",
            className: "border-transparent hover:border-input focus:border-input bg-transparent w-[200px] h-9 px-2 font-medium"
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "flex items-center gap-2", children: [
        showTemplates && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(import_jsx_runtime9.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)("div", { className: "flex items-center gap-2", children: /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(Button, { variant: "outline", size: "sm", onClick: () => setIsTemplatesOpen(true), children: [
            /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react5.FileText, { size: 16, className: "mr-2" }),
            "Templates"
          ] }) }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Separator, { orientation: "vertical", className: "h-6 mx-2" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "flex items-center mr-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Button, { variant: "ghost", size: "icon", title: "Undo", onClick: handleUndo, disabled: past.length === 0, children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react5.Undo, { size: 16, className: "text-muted-foreground" }) }),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Button, { variant: "ghost", size: "icon", title: "Redo", onClick: handleRedo, disabled: future.length === 0, children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react5.Redo, { size: 16, className: "text-muted-foreground" }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Separator, { orientation: "vertical", className: "h-6 mx-2" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)("div", { className: "flex items-center bg-muted rounded-lg p-1 mr-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
            Button,
            {
              variant: "ghost",
              size: "sm",
              className: `h-7 w-7 p-0 ${isMobileView ? "" : "bg-background shadow-sm"}`,
              "aria-pressed": !isMobileView,
              onClick: () => dispatch(setViewMode("desktop")),
              title: "Desktop View",
              children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react5.Monitor, { size: 14 })
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
            Button,
            {
              variant: "ghost",
              size: "sm",
              className: `h-7 w-7 p-0 ${isMobileView ? "bg-background shadow-sm" : ""}`,
              "aria-pressed": isMobileView,
              onClick: () => dispatch(setViewMode("mobile")),
              title: "Mobile View",
              children: /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react5.Smartphone, { size: 14 })
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(Separator, { orientation: "vertical", className: "h-6 mx-2" }),
        /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(Button, { variant: "ghost", size: "sm", className: "hidden sm:flex gap-2", onClick: () => setIsPreviewOpen(true), children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react5.Eye, { size: 16 }),
          "Preview"
        ] }),
        (aiFeatures == null ? void 0 : aiFeatures.onLayoutConnect) && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
          Button,
          {
            variant: "ghost",
            size: "sm",
            className: "hidden sm:flex gap-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50",
            onClick: () => setIsAiLayoutOpen(true),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react5.Sparkles, { size: 16 }),
              "Magic Build"
            ]
          }
        ),
        (aiFeatures == null ? void 0 : aiFeatures.onAnalyzeConnect) && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(
          Button,
          {
            variant: "ghost",
            size: "sm",
            className: "hidden sm:flex gap-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50",
            onClick: () => setIsSubjectLineOpen(true),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react5.Lightbulb, { size: 16 }),
              "Analyze"
            ]
          }
        ),
        showSave && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(Button, { variant: "outline", size: "sm", className: "hidden sm:flex gap-2", onClick: handleSave, children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react5.Save, { size: 16 }),
          "Save"
        ] }),
        showExport && /* @__PURE__ */ (0, import_jsx_runtime9.jsxs)(Button, { size: "sm", className: "gap-2", onClick: handleExport, children: [
          /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(import_lucide_react5.Download, { size: 16 }),
          "Export"
        ] })
      ] })
    ] }),
    (aiFeatures == null ? void 0 : aiFeatures.onLayoutConnect) && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
      AiLayoutModal,
      {
        isOpen: isAiLayoutOpen,
        onClose: () => setIsAiLayoutOpen(false),
        onSuccess: (newState) => {
          dispatch(loadState(newState));
          setIsAiLayoutOpen(false);
        },
        onGenerate: aiFeatures.onLayoutConnect
      }
    ),
    (aiFeatures == null ? void 0 : aiFeatures.onAnalyzeConnect) && /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
      SubjectLineModal,
      {
        isOpen: isSubjectLineOpen,
        onClose: () => setIsSubjectLineOpen(false),
        onAnalyze: async () => {
          const { plainText } = scrapeContent(editorState);
          const html = generateHtml(editorState);
          return aiFeatures.onAnalyzeConnect(editorState, html);
        }
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
      PreviewModal,
      {
        isOpen: isPreviewOpen,
        onClose: () => setIsPreviewOpen(false),
        editorState,
        onSendTestEmail
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime9.jsx)(
      TemplateListModal,
      {
        isOpen: isTemplatesOpen,
        onClose: () => setIsTemplatesOpen(false),
        onLoad: (data) => dispatch(loadState(data)),
        fetchTemplates: onLoad
      }
    )
  ] });
};

// src/components/layout/ToolsPanel.tsx
var import_lucide_react6 = require("lucide-react");

// src/components/tools/DraggableTool.tsx
var import_react_dnd = require("react-dnd");

// src/components/ui/card.tsx
var React10 = __toESM(require("react"));
var import_jsx_runtime10 = require("react/jsx-runtime");
var Card = React10.forwardRef((_a, ref) => {
  var _b = _a, { className } = _b, props = __objRest(_b, ["className"]);
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
    "div",
    __spreadValues({
      ref,
      className: cn(
        "rounded-xl border bg-card text-card-foreground shadow",
        className
      )
    }, props)
  );
});
Card.displayName = "Card";
var CardHeader = React10.forwardRef((_a, ref) => {
  var _b = _a, { className } = _b, props = __objRest(_b, ["className"]);
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
    "div",
    __spreadValues({
      ref,
      className: cn("flex flex-col space-y-1.5 p-6", className)
    }, props)
  );
});
CardHeader.displayName = "CardHeader";
var CardTitle = React10.forwardRef((_a, ref) => {
  var _b = _a, { className } = _b, props = __objRest(_b, ["className"]);
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
    "h3",
    __spreadValues({
      ref,
      className: cn("font-semibold leading-none tracking-tight", className)
    }, props)
  );
});
CardTitle.displayName = "CardTitle";
var CardDescription = React10.forwardRef((_a, ref) => {
  var _b = _a, { className } = _b, props = __objRest(_b, ["className"]);
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
    "p",
    __spreadValues({
      ref,
      className: cn("text-sm text-muted-foreground", className)
    }, props)
  );
});
CardDescription.displayName = "CardDescription";
var CardContent = React10.forwardRef((_a, ref) => {
  var _b = _a, { className } = _b, props = __objRest(_b, ["className"]);
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)("div", __spreadValues({ ref, className: cn("p-6 pt-0", className) }, props));
});
CardContent.displayName = "CardContent";
var CardFooter = React10.forwardRef((_a, ref) => {
  var _b = _a, { className } = _b, props = __objRest(_b, ["className"]);
  return /* @__PURE__ */ (0, import_jsx_runtime10.jsx)(
    "div",
    __spreadValues({
      ref,
      className: cn("flex items-center p-6 pt-0", className)
    }, props)
  );
});
CardFooter.displayName = "CardFooter";

// src/components/tools/DraggableTool.tsx
var import_jsx_runtime11 = require("react/jsx-runtime");
var DraggableTool = ({ type, label, icon: Icon }) => {
  const [{ isDragging }, drag] = (0, import_react_dnd.useDrag)(() => ({
    type: "ELEMENT",
    item: { type },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging()
    })
  }));
  return /* @__PURE__ */ (0, import_jsx_runtime11.jsxs)(
    Card,
    {
      ref: drag,
      className: cn(
        "flex flex-col items-center justify-center p-4 h-24 hover:border-primary/50 hover:shadow-md cursor-grab active:cursor-grabbing transition-all duration-200 select-none",
        isDragging && "opacity-50 ring-2 ring-primary rotate-2 scale-95"
      ),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("div", { className: "p-2 bg-muted rounded-full mb-2 group-hover:bg-primary/10 transition-colors", children: /* @__PURE__ */ (0, import_jsx_runtime11.jsx)(Icon, { size: 20, className: "text-muted-foreground group-hover:text-primary" }) }),
        /* @__PURE__ */ (0, import_jsx_runtime11.jsx)("span", { className: "text-xs font-medium text-foreground", children: label })
      ]
    }
  );
};

// src/components/layout/ToolsPanel.tsx
var import_jsx_runtime12 = require("react/jsx-runtime");
var ToolsPanel = () => {
  return /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("aside", { className: "w-[280px] flex-shrink-0 border-r bg-background/50 flex flex-col h-full overflow-y-auto", children: [
    /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "p-6", children: [
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("h3", { className: "text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4", children: "Components" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(DraggableTool, { type: "text", label: "Text", icon: import_lucide_react6.Type }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(DraggableTool, { type: "image", label: "Image", icon: import_lucide_react6.Image }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(DraggableTool, { type: "product", label: "Product", icon: import_lucide_react6.ShoppingBag }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(DraggableTool, { type: "button", label: "Button", icon: import_lucide_react6.MousePointerClick }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(DraggableTool, { type: "divider", label: "Divider", icon: import_lucide_react6.Minus }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(DraggableTool, { type: "social", label: "Social", icon: import_lucide_react6.Share2 }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(DraggableTool, { type: "spacer", label: "Spacer", icon: import_lucide_react6.LayoutTemplate }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(DraggableTool, { type: "video", label: "Video", icon: import_lucide_react6.Video }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(DraggableTool, { type: "countdown", label: "End date", icon: import_lucide_react6.CalendarDays }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(DraggableTool, { type: "html", label: "HTML", icon: import_lucide_react6.Code })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(Separator, {}),
    /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "p-6 bg-muted/30 flex-1", children: [
      /* @__PURE__ */ (0, import_jsx_runtime12.jsx)("h3", { className: "text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4", children: "Layouts" }),
      /* @__PURE__ */ (0, import_jsx_runtime12.jsxs)("div", { className: "grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(DraggableTool, { type: "section", label: "Section", icon: import_lucide_react6.RectangleHorizontal }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(DraggableTool, { type: "columns", label: "2 Columns", icon: import_lucide_react6.Columns }),
        /* @__PURE__ */ (0, import_jsx_runtime12.jsx)(DraggableTool, { type: "columns-3", label: "3 Columns", icon: import_lucide_react6.Columns })
      ] })
    ] })
  ] });
};

// src/components/layout/PropertiesPanel.tsx
var import_react10 = __toESM(require("react"));
var import_react_redux2 = require("react-redux");
var import_lucide_react10 = require("lucide-react");

// src/components/layout/SpacingControl.tsx
var import_react6 = require("react");
var import_jsx_runtime13 = require("react/jsx-runtime");
var SpacingControl = ({ label, value = "0px", onChange }) => {
  const parseSpacing = (val) => {
    const parts = val.replace(/px/g, "").split(" ").map((v) => parseInt(v) || 0);
    if (parts.length === 1) return [parts[0], parts[0], parts[0], parts[0]];
    if (parts.length === 2) return [parts[0], parts[1], parts[0], parts[1]];
    if (parts.length === 4) return [parts[0], parts[1], parts[2], parts[3]];
    return [0, 0, 0, 0];
  };
  const [values, setValues] = (0, import_react6.useState)(parseSpacing(value));
  (0, import_react6.useEffect)(() => {
    setValues(parseSpacing(value));
  }, [value]);
  const handleChange = (index, newVal) => {
    const numVal = parseInt(newVal) || 0;
    const newValues = [...values];
    newValues[index] = numVal;
    setValues(newValues);
    onChange(`${newValues[0]}px ${newValues[1]}px ${newValues[2]}px ${newValues[3]}px`);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "grid gap-2", children: [
    /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(Label, { children: label }),
    /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "grid grid-cols-2 gap-2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "text-[10px] text-muted-foreground w-4", children: "T" }),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
          Input,
          {
            className: "h-7 text-xs px-2",
            value: values[0],
            onChange: (e) => handleChange(0, e.target.value),
            type: "number"
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "text-[10px] text-muted-foreground w-4", children: "R" }),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
          Input,
          {
            className: "h-7 text-xs px-2",
            value: values[1],
            onChange: (e) => handleChange(1, e.target.value),
            type: "number"
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "text-[10px] text-muted-foreground w-4", children: "B" }),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
          Input,
          {
            className: "h-7 text-xs px-2",
            value: values[2],
            onChange: (e) => handleChange(2, e.target.value),
            type: "number"
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime13.jsxs)("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)("span", { className: "text-[10px] text-muted-foreground w-4", children: "L" }),
        /* @__PURE__ */ (0, import_jsx_runtime13.jsx)(
          Input,
          {
            className: "h-7 text-xs px-2",
            value: values[3],
            onChange: (e) => handleChange(3, e.target.value),
            type: "number"
          }
        )
      ] })
    ] })
  ] });
};

// src/components/ui/ImageGalleryModal.tsx
var import_react7 = require("react");
var import_lucide_react7 = require("lucide-react");
var import_jsx_runtime14 = require("react/jsx-runtime");
var ImageGalleryModal = ({
  isOpen,
  onClose,
  onSelect,
  onUpload,
  fetchImages
}) => {
  const [images, setImages] = (0, import_react7.useState)([]);
  const [isLoading, setIsLoading] = (0, import_react7.useState)(false);
  const [isUploading, setIsUploading] = (0, import_react7.useState)(false);
  const [uploadError, setUploadError] = (0, import_react7.useState)(null);
  const fileInputRef = (0, import_react7.useRef)(null);
  (0, import_react7.useEffect)(() => {
    if (isOpen && fetchImages) {
      setIsLoading(true);
      fetchImages().then((data) => {
        if (Array.isArray(data)) {
          setImages(data);
        } else {
          console.error("fetchImages returned non-array:", data);
          setImages([]);
        }
      }).catch(console.error).finally(() => setIsLoading(false));
    }
  }, [isOpen, fetchImages]);
  const handleFileUpload = async (e) => {
    var _a;
    const file = (_a = e.target.files) == null ? void 0 : _a[0];
    if (!file || !onUpload) return;
    e.target.value = "";
    setUploadError(null);
    setIsUploading(true);
    try {
      const url = await onUpload(file);
      setImages((prev) => [url, ...prev]);
      onSelect(url);
    } catch (error) {
      console.error("Upload failed", error);
      setUploadError(error instanceof Error && error.message ? error.message : "Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };
  if (!isOpen) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200", children: /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: "bg-background w-[800px] h-[600px] rounded-xl shadow-2xl flex flex-col overflow-hidden border", children: [
    /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: "h-16 border-b px-6 flex items-center justify-between shrink-0", children: [
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("h3", { className: "font-semibold text-lg", children: "Image Gallery" }),
      /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: "flex items-center gap-2", children: [
        onUpload && /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(import_jsx_runtime14.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(
            "input",
            {
              type: "file",
              ref: fileInputRef,
              className: "hidden",
              accept: "image/*",
              onChange: handleFileUpload
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
            Button,
            {
              onClick: () => {
                var _a;
                return (_a = fileInputRef.current) == null ? void 0 : _a.click();
              },
              disabled: isUploading,
              children: [
                isUploading ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(import_lucide_react7.Loader2, { className: "mr-2 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(import_lucide_react7.Upload, { className: "mr-2 h-4 w-4" }),
                "Upload New"
              ]
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(Button, { variant: "ghost", size: "icon", onClick: onClose, children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(import_lucide_react7.X, { size: 20 }) })
      ] })
    ] }),
    uploadError && /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { role: "alert", className: "border-b px-6 py-3 text-sm text-destructive", children: uploadError }),
    /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: "flex-1 overflow-y-auto p-6 bg-muted/10", children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: "flex items-center justify-center h-full", children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(import_lucide_react7.Loader2, { className: "h-8 w-8 animate-spin text-muted-foreground" }) }) : images.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4", children: images.map((url, i) => /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)(
      "div",
      {
        className: "group relative aspect-video bg-muted rounded-lg overflow-hidden border hover:ring-2 ring-primary cursor-pointer transition-all",
        onClick: () => {
          onSelect(url);
          onClose();
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("img", { src: url, alt: `Gallery image ${i + 1}`, className: "w-full h-full object-cover" }),
          /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: "absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100", children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("div", { className: "bg-white/90 p-2 rounded-full shadow-lg", children: /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(import_lucide_react7.Check, { size: 16, className: "text-primary" }) }) })
        ]
      },
      i
    )) }) : /* @__PURE__ */ (0, import_jsx_runtime14.jsxs)("div", { className: "flex flex-col items-center justify-center h-full text-muted-foreground", children: [
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)(import_lucide_react7.Image, { size: 48, className: "mb-4 opacity-50" }),
      /* @__PURE__ */ (0, import_jsx_runtime14.jsx)("p", { children: "No images found" })
    ] }) })
  ] }) });
};

// src/components/ui/AiTextModal.tsx
var import_react8 = require("react");
var import_lucide_react8 = require("lucide-react");
var import_jsx_runtime15 = require("react/jsx-runtime");
var AiTextModal = ({
  isOpen,
  onClose,
  onSuccess,
  currentText,
  onGenerate
}) => {
  const [prompt, setPrompt] = (0, import_react8.useState)("");
  const [isLoading, setIsLoading] = (0, import_react8.useState)(false);
  const [customMode, setCustomMode] = (0, import_react8.useState)(false);
  const handleGenerate = async (mode) => {
    setIsLoading(true);
    try {
      const result = await onGenerate(mode, currentText, prompt);
      onSuccess(result);
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to generate text");
    } finally {
      setIsLoading(false);
    }
  };
  if (!isOpen) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("div", { className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200", children: /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("div", { className: "bg-background w-[500px] rounded-xl shadow-2xl flex flex-col overflow-hidden border", children: [
    /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("div", { className: "h-14 border-b px-4 flex items-center justify-between bg-muted/20", children: [
      /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("div", { className: "flex items-center gap-2 text-primary", children: [
        /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_lucide_react8.Sparkles, { size: 18 }),
        /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("h3", { className: "font-semibold", children: "AI Assistant" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(Button, { variant: "ghost", size: "icon", onClick: onClose, className: "h-8 w-8", children: /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_lucide_react8.X, { size: 18 }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("div", { className: "p-6 space-y-4", children: [
      /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("div", { className: "space-y-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(Label, { children: "Quick Actions" }),
        /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("div", { className: "grid grid-cols-2 gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(Button, { variant: "outline", className: "justify-start", onClick: () => handleGenerate("fix"), disabled: isLoading, children: [
            /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_lucide_react8.Wand2, { size: 14, className: "mr-2" }),
            "Fix Grammar"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(Button, { variant: "outline", className: "justify-start", onClick: () => handleGenerate("shorten"), disabled: isLoading, children: [
            /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_lucide_react8.Wand2, { size: 14, className: "mr-2" }),
            "Shorten"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(Button, { variant: "outline", className: "justify-start", onClick: () => handleGenerate("expand"), disabled: isLoading, children: [
            /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_lucide_react8.Wand2, { size: 14, className: "mr-2" }),
            "Expand"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)(Button, { variant: "outline", className: "justify-start", onClick: () => handleGenerate("tone"), disabled: isLoading, children: [
            /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_lucide_react8.Wand2, { size: 14, className: "mr-2" }),
            "Make Professional"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("div", { className: "relative", children: [
        /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("div", { className: "absolute inset-0 flex items-center", children: /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("span", { className: "w-full border-t" }) }),
        /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("div", { className: "relative flex justify-center text-xs uppercase", children: /* @__PURE__ */ (0, import_jsx_runtime15.jsx)("span", { className: "bg-background px-2 text-muted-foreground", children: "Or custom prompt" }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("div", { className: "space-y-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(Label, { children: "Custom Instruction" }),
        /* @__PURE__ */ (0, import_jsx_runtime15.jsxs)("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(
            Input,
            {
              value: prompt,
              onChange: (e) => setPrompt(e.target.value),
              placeholder: "e.g. 'Rewrite this to be more exciting'",
              disabled: isLoading
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(
            Button,
            {
              onClick: () => handleGenerate("rewrite"),
              disabled: !prompt || isLoading,
              children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_lucide_react8.Loader2, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime15.jsx)(import_lucide_react8.Sparkles, { className: "h-4 w-4" })
            }
          )
        ] })
      ] })
    ] })
  ] }) });
};

// src/components/ui/AiImageModal.tsx
var import_react9 = require("react");
var import_lucide_react9 = require("lucide-react");
var import_jsx_runtime16 = require("react/jsx-runtime");
var AiImageModal = ({
  isOpen,
  onClose,
  onSuccess,
  onGenerate
}) => {
  const [prompt, setPrompt] = (0, import_react9.useState)("");
  const [isLoading, setIsLoading] = (0, import_react9.useState)(false);
  const handleGenerate = async () => {
    if (!prompt) return;
    setIsLoading(true);
    try {
      const result = await onGenerate(prompt);
      onSuccess(result);
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to generate image");
    } finally {
      setIsLoading(false);
    }
  };
  if (!isOpen) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("div", { className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200", children: /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "bg-background w-[500px] rounded-xl shadow-2xl flex flex-col overflow-hidden border", children: [
    /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "h-14 border-b px-4 flex items-center justify-between bg-muted/20", children: [
      /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "flex items-center gap-2 text-primary", children: [
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(import_lucide_react9.Sparkles, { size: 18 }),
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("h3", { className: "font-semibold", children: "AI Image Generator" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(Button, { variant: "ghost", size: "icon", onClick: onClose, className: "h-8 w-8", children: /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(import_lucide_react9.X, { size: 18 }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "p-6 space-y-4", children: [
      /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "space-y-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(Label, { children: "Describe the image" }),
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("div", { className: "flex gap-2", children: /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(
          Input,
          {
            value: prompt,
            onChange: (e) => setPrompt(e.target.value),
            placeholder: "e.g. 'A futuristic city skyline at sunset'",
            disabled: isLoading,
            onKeyDown: (e) => e.key === "Enter" && handleGenerate()
          }
        ) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "flex justify-end gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(Button, { variant: "outline", onClick: onClose, disabled: isLoading, children: "Cancel" }),
        /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)(Button, { onClick: handleGenerate, disabled: !prompt || isLoading, children: [
          isLoading ? /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(import_lucide_react9.Loader2, { className: "mr-2 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(import_lucide_react9.Sparkles, { className: "mr-2 h-4 w-4" }),
          "Generate"
        ] })
      ] }),
      isLoading && /* @__PURE__ */ (0, import_jsx_runtime16.jsxs)("div", { className: "flex flex-col items-center justify-center py-6 text-muted-foreground animate-pulse", children: [
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)(import_lucide_react9.Image, { size: 32, className: "mb-2" }),
        /* @__PURE__ */ (0, import_jsx_runtime16.jsx)("p", { className: "text-sm", children: "Creating your masterpiece..." })
      ] })
    ] })
  ] }) });
};

// src/components/layout/PropertiesPanel.tsx
var import_jsx_runtime17 = require("react/jsx-runtime");
var PropertySection = ({ title, icon: Icon, children }) => /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "border-b last:border-0 border-border", children: [
  /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "px-6 py-4 flex items-center gap-2 bg-muted/20", children: [
    Icon && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Icon, { size: 14, className: "text-muted-foreground" }),
    /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { className: "text-xs font-medium text-foreground uppercase tracking-widest", children: title })
  ] }),
  /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "p-6 space-y-4", children })
] });
var toDateInput = (iso) => {
  const d = new Date(iso != null ? iso : "");
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
var ImageInput = ({ label, value, onChange, onPickImage, onGenerateImage }) => {
  return /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
    /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: label }),
    /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex gap-2 items-center", children: [
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
        Input,
        {
          value: value || "",
          onChange: (e) => onChange(e.target.value),
          placeholder: "https://...",
          className: "flex-1"
        }
      ),
      onGenerateImage && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
        Button,
        {
          variant: "ghost",
          size: "icon",
          onClick: onGenerateImage,
          title: "Generate with AI",
          className: "text-purple-600 hover:text-purple-700 hover:bg-purple-50",
          children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_lucide_react10.Sparkles, { size: 16 })
        }
      ),
      onPickImage && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
        Button,
        {
          variant: "secondary",
          size: "icon",
          onClick: onPickImage,
          title: "Select Image",
          children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_lucide_react10.Image, { size: 16 })
        }
      )
    ] })
  ] });
};
var PropertiesPanel = ({ onUploadImage, onFetchImages, mergeTags, aiFeatures }) => {
  var _a;
  const dispatch = (0, import_react_redux2.useDispatch)();
  const { elements, selectedElementId, canvasSettings, viewMode } = (0, import_react_redux2.useSelector)((state) => state.editor);
  const [galleryCallback, setGalleryCallback] = import_react10.default.useState(null);
  const [aiTextCallback, setAiTextCallback] = import_react10.default.useState(null);
  const [aiImageCallback, setAiImageCallback] = import_react10.default.useState(null);
  const [isHtmlView, setIsHtmlView] = import_react10.default.useState(false);
  const openGallery = (onChange) => {
    setGalleryCallback(() => onChange);
  };
  const selectedElement = findElement(elements, selectedElementId);
  const isMobile = viewMode === "mobile";
  const getStyleValue = (key, defaultValue = "") => {
    var _a2, _b, _c;
    if (isMobile && ((_b = (_a2 = selectedElement == null ? void 0 : selectedElement.style) == null ? void 0 : _a2.mobile) == null ? void 0 : _b[key]) !== void 0) {
      return selectedElement.style.mobile[key];
    }
    return ((_c = selectedElement == null ? void 0 : selectedElement.style) == null ? void 0 : _c[key]) || defaultValue;
  };
  const handleStyleChange = (key, value) => {
    if (!selectedElement) return;
    let newStyle = __spreadValues({}, selectedElement.style);
    if (isMobile) {
      newStyle.mobile = __spreadProps(__spreadValues({}, newStyle.mobile), {
        [key]: value
      });
    } else {
      newStyle = __spreadProps(__spreadValues({}, newStyle), {
        [key]: value
      });
    }
    dispatch(updateElement({
      id: selectedElement.id,
      changes: { style: newStyle }
    }));
  };
  const handleContentChange = (key, value) => {
    if (!selectedElement) return;
    dispatch(updateElement({
      id: selectedElement.id,
      changes: {
        content: __spreadProps(__spreadValues({}, selectedElement.content), { [key]: value })
      }
    }));
  };
  const handleGlobalChange = (key, value) => {
    dispatch(updateCanvasSettings({ [key]: value }));
  };
  if (!selectedElement) {
    return /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("aside", { className: "w-[320px] flex-shrink-0 border-l bg-background flex flex-col h-full overflow-y-auto", children: [
      /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "p-6 border-b flex items-center gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_lucide_react10.Sliders, { size: 18 }),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("h2", { className: "font-semibold text-lg", children: "Settings" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(PropertySection, { title: "Canvas Dimensions", icon: import_lucide_react10.Layout, children: /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "space-y-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Width (px)" }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
            Input,
            {
              type: "number",
              value: canvasSettings.width,
              onChange: (e) => handleGlobalChange("width", parseInt(e.target.value))
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("p", { className: "text-[0.8rem] text-muted-foreground", children: "Standard email width is 600px." })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(PropertySection, { title: "Background", icon: import_lucide_react10.Palette, children: /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Color" }),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "relative w-10 h-10 rounded-md border overflow-hidden shadow-sm shrink-0", children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
            "input",
            {
              type: "color",
              value: canvasSettings.backgroundColor,
              onChange: (e) => handleGlobalChange("backgroundColor", e.target.value),
              className: "absolute -top-2 -left-2 w-16 h-16 p-0 border-0 cursor-pointer"
            }
          ) }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
            Input,
            {
              type: "text",
              value: canvasSettings.backgroundColor,
              onChange: (e) => handleGlobalChange("backgroundColor", e.target.value),
              className: "font-mono"
            }
          )
        ] })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(PropertySection, { title: "Global Styles", icon: import_lucide_react10.Type, children: /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Font Family" }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(
            "select",
            {
              className: "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
              value: canvasSettings.fontFamily,
              onChange: (e) => handleGlobalChange("fontFamily", e.target.value),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("optgroup", { label: "Sans Serif", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("option", { value: "Arial, sans-serif", children: "Arial" }),
                  /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("option", { value: "'Helvetica Neue', Helvetica, sans-serif", children: "Helvetica" }),
                  /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("option", { value: "'Open Sans', sans-serif", children: "Open Sans" }),
                  /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("option", { value: "'Roboto', sans-serif", children: "Roboto" }),
                  /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("option", { value: "Verdana, sans-serif", children: "Verdana" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("optgroup", { label: "Serif", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("option", { value: "'Times New Roman', Times, serif", children: "Times New Roman" }),
                  /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("option", { value: "Georgia, serif", children: "Georgia" }),
                  /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("option", { value: "'Merriweather', serif", children: "Merriweather" }),
                  /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("option", { value: "'Playfair Display', serif", children: "Playfair Display" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("optgroup", { label: "Monospace", children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("option", { value: "'Courier New', Courier, monospace", children: "Courier New" }) })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid grid-cols-2 gap-4", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Text Color" }),
            /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex gap-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "relative w-8 h-8 rounded border overflow-hidden shrink-0", children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
                "input",
                {
                  type: "color",
                  value: canvasSettings.textColor || "#000000",
                  onChange: (e) => handleGlobalChange("textColor", e.target.value),
                  className: "absolute -top-4 -left-4 w-16 h-16 cursor-pointer"
                }
              ) }),
              /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
                Input,
                {
                  value: canvasSettings.textColor || "#000000",
                  onChange: (e) => handleGlobalChange("textColor", e.target.value),
                  className: "h-8 font-mono text-xs"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Link Color" }),
            /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex gap-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "relative w-8 h-8 rounded border overflow-hidden shrink-0", children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
                "input",
                {
                  type: "color",
                  value: canvasSettings.linkColor || "#007bff",
                  onChange: (e) => handleGlobalChange("linkColor", e.target.value),
                  className: "absolute -top-4 -left-4 w-16 h-16 cursor-pointer"
                }
              ) }),
              /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
                Input,
                {
                  value: canvasSettings.linkColor || "#007bff",
                  onChange: (e) => handleGlobalChange("linkColor", e.target.value),
                  className: "h-8 font-mono text-xs"
                }
              )
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Line Height" }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex items-center gap-4", children: [
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
              Input,
              {
                type: "number",
                step: "0.1",
                min: "1",
                max: "3",
                value: canvasSettings.lineHeight || "1.5",
                onChange: (e) => handleGlobalChange("lineHeight", e.target.value)
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("span", { className: "text-xs text-muted-foreground w-12 text-right", children: [
              canvasSettings.lineHeight || 1.5,
              "em"
            ] })
          ] })
        ] })
      ] }) })
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("aside", { className: "w-[320px] flex-shrink-0 border-l bg-background flex flex-col h-full overflow-y-auto", children: [
    /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "p-6 border-b flex items-center justify-between bg-muted/10", children: [
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("h2", { className: "font-semibold text-lg capitalize", children: selectedElement.type === "countdown" ? "End date" : selectedElement.type }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { className: "text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded", children: selectedElement.id.slice(0, 4) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(PropertySection, { title: "Content", icon: import_lucide_react10.Type, children: [
      selectedElement.type === "text" && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex justify-between items-center", children: [
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Text Content" }),
            /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex items-center gap-1", children: [
              /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
                Button,
                {
                  variant: "ghost",
                  size: "sm",
                  className: cn("h-6 px-2 text-xs", !isHtmlView && "bg-muted text-foreground"),
                  onClick: () => setIsHtmlView(false),
                  children: "Visual"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
                Button,
                {
                  variant: "ghost",
                  size: "sm",
                  className: cn("h-6 px-2 text-xs", isHtmlView && "bg-muted text-foreground"),
                  onClick: () => setIsHtmlView(true),
                  children: "Code"
                }
              ),
              (aiFeatures == null ? void 0 : aiFeatures.onTextConnect) && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(
                Button,
                {
                  variant: "ghost",
                  size: "sm",
                  className: "h-6 px-2 text-xs text-purple-600 hover:text-purple-700 hover:bg-purple-50 ml-1",
                  onClick: () => setAiTextCallback(() => (newText) => handleContentChange("text", newText)),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_lucide_react10.Sparkles, { size: 12, className: "mr-1" }),
                    "AI"
                  ]
                }
              )
            ] })
          ] }),
          isHtmlView ? /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
            "textarea",
            {
              value: selectedElement.content.text || "",
              onChange: (e) => handleContentChange("text", e.target.value),
              className: "flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 font-mono"
            }
          ) : /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
            "div",
            {
              className: "flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-within:ring-1 focus-within:ring-ring overflow-y-auto",
              contentEditable: true,
              suppressContentEditableWarning: true,
              onInput: (e) => handleContentChange("text", e.currentTarget.innerHTML),
              dangerouslySetInnerHTML: { __html: selectedElement.content.text || "" },
              style: { whiteSpace: "pre-wrap" }
            },
            selectedElement.id
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { className: "text-xs", children: "Insert Variable" }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(
            "select",
            {
              className: "h-8 w-full rounded-md border border-input bg-transparent px-2 text-xs",
              onChange: (e) => {
                if (!e.target.value) return;
                handleContentChange("text", (selectedElement.content.text || "") + e.target.value);
                e.target.value = "";
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("option", { value: "", children: "Select variable..." }),
                (mergeTags || [
                  { value: "{{ first_name }}", label: "First Name" },
                  { value: "{{ last_name }}", label: "Last Name" },
                  { value: "{{ email }}", label: "Email Address" },
                  { value: "{{ unsubscribe_url }}", label: "Unsubscribe Link" },
                  { value: "{{ current_year }}", label: "Current Year" },
                  { value: "{{ company_name }}", label: "Company Name" }
                ]).map((tag) => /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("option", { value: tag.value, children: tag.label }, tag.value))
              ]
            }
          )
        ] })
      ] }),
      selectedElement.type === "button" && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "space-y-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Button Label" }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
            Input,
            {
              type: "text",
              value: selectedElement.content.label || "",
              onChange: (e) => handleContentChange("label", e.target.value)
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Link URL" }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "relative", children: [
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_lucide_react10.Link, { size: 14, className: "absolute left-3 top-2.5 text-muted-foreground" }),
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
              Input,
              {
                type: "text",
                value: selectedElement.content.url || "",
                onChange: (e) => handleContentChange("url", e.target.value),
                className: "pl-9"
              }
            )
          ] })
        ] })
      ] }),
      selectedElement.type === "social" && selectedElement.content.socialLinks && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "space-y-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Social Networks" }),
        selectedElement.content.socialLinks.map((link, index) => /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2 border p-3 rounded-md bg-muted/20", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("span", { className: "text-xs font-semibold capitalize", children: link.network }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
            Input,
            {
              value: link.url,
              onChange: (e) => {
                const newLinks = [...selectedElement.content.socialLinks || []];
                newLinks[index] = __spreadProps(__spreadValues({}, newLinks[index]), { url: e.target.value });
                handleContentChange("socialLinks", newLinks);
              },
              placeholder: `https://${link.network}.com/...`,
              className: "h-8 text-xs"
            }
          )
        ] }, index))
      ] }),
      selectedElement.type === "product" && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "space-y-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Product Title" }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
            Input,
            {
              value: selectedElement.content.text || "",
              onChange: (e) => handleContentChange("text", e.target.value)
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid grid-cols-2 gap-4", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Price" }),
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
              Input,
              {
                value: selectedElement.content.price || "",
                onChange: (e) => handleContentChange("price", e.target.value)
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Currency" }),
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
              Input,
              {
                value: selectedElement.content.currency || "$",
                onChange: (e) => handleContentChange("currency", e.target.value)
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
          ImageInput,
          {
            label: "Image URL",
            value: selectedElement.content.imageUrl || "",
            onChange: (val) => handleContentChange("imageUrl", val),
            onPickImage: () => openGallery((val) => handleContentChange("imageUrl", val)),
            onGenerateImage: (aiFeatures == null ? void 0 : aiFeatures.onImageConnect) ? () => setAiImageCallback(() => (url) => handleContentChange("imageUrl", url)) : void 0
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Button Label" }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
            Input,
            {
              value: selectedElement.content.label || "",
              onChange: (e) => handleContentChange("label", e.target.value)
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Product URL" }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
            Input,
            {
              value: selectedElement.content.url || "",
              onChange: (e) => handleContentChange("url", e.target.value)
            }
          )
        ] })
      ] }),
      selectedElement.type === "image" && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "space-y-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
          ImageInput,
          {
            label: "Image Source",
            value: selectedElement.content.url || "",
            onChange: (val) => handleContentChange("url", val),
            onPickImage: () => openGallery((val) => handleContentChange("url", val)),
            onGenerateImage: (aiFeatures == null ? void 0 : aiFeatures.onImageConnect) ? () => setAiImageCallback(() => (url) => handleContentChange("url", url)) : void 0
          }
        ),
        selectedElement.content.url && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "rounded-lg border bg-muted/20 p-4 flex items-center justify-center min-h-[120px]", children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
          "img",
          {
            src: selectedElement.content.url,
            className: "max-w-full max-h-[150px] object-contain rounded shadow-sm",
            alt: "preview",
            onError: (e) => {
              e.target.src = "https://via.placeholder.com/150?text=Invalid+Image";
            }
          }
        ) }),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Alt Text" }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
            Input,
            {
              value: selectedElement.content.alt || "",
              onChange: (e) => handleContentChange("alt", e.target.value),
              placeholder: "Description for accessibility"
            }
          )
        ] })
      ] }),
      selectedElement.type === "video" && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "space-y-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Video URL (YouTube/Vimeo)" }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
            Input,
            {
              value: selectedElement.content.url || "",
              onChange: (e) => handleContentChange("url", e.target.value),
              placeholder: "https://youtube.com/watch?v=..."
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
          ImageInput,
          {
            label: "Thumbnail URL (Optional)",
            value: selectedElement.content.thumbnailUrl || "",
            onChange: (val) => handleContentChange("thumbnailUrl", val),
            onPickImage: () => openGallery((val) => handleContentChange("thumbnailUrl", val))
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Alt Text" }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
            Input,
            {
              value: selectedElement.content.alt || "",
              onChange: (e) => handleContentChange("alt", e.target.value)
            }
          )
        ] })
      ] }),
      selectedElement.type === "countdown" && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "space-y-4", children: /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "End date" }),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
          Input,
          {
            type: "date",
            value: toDateInput(selectedElement.content.endTime),
            onChange: (e) => handleContentChange("endTime", e.target.value ? (/* @__PURE__ */ new Date(`${e.target.value}T12:00:00`)).toISOString() : "")
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("p", { className: "text-xs text-muted-foreground", children: "Emails can't show a live countdown, so readers see this date." })
      ] }) }),
      selectedElement.type === "html" && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "space-y-4", children: /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "HTML Code" }),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
          "textarea",
          {
            className: "flex min-h-[200px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 font-mono",
            value: selectedElement.content.html || "",
            onChange: (e) => handleContentChange("html", e.target.value),
            placeholder: "<div>Your custom HTML here</div>"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("p", { className: "text-xs text-muted-foreground", children: "Warning: Invalid HTML may break the layout." })
      ] }) }),
      selectedElement.type === "spacer" && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Height" }),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
          Input,
          {
            type: "text",
            value: selectedElement.style.height || "32px",
            onChange: (e) => handleStyleChange("height", e.target.value),
            placeholder: "e.g. 32px"
          }
        )
      ] }),
      selectedElement.type === "divider" && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Divider Color" }),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "relative w-8 h-8 rounded border overflow-hidden shrink-0", children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
            "input",
            {
              type: "color",
              value: selectedElement.style.borderTopColor || "#eeeeee",
              onChange: (e) => handleStyleChange("borderTopColor", e.target.value),
              className: "absolute -top-4 -left-4 w-16 h-16 cursor-pointer"
            }
          ) }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
            Input,
            {
              type: "text",
              value: selectedElement.style.borderTopColor || "#eeeeee",
              onChange: (e) => handleStyleChange("borderTopColor", e.target.value),
              placeholder: "#eeeeee",
              className: "font-mono text-xs"
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(PropertySection, { title: isMobile ? "Appearance (Mobile)" : "Appearance", icon: import_lucide_react10.Palette, children: [
      selectedElement.type === "section" && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "grid gap-2 mb-4", children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
        ImageInput,
        {
          label: "Background Image URL",
          value: ((_a = getStyleValue("backgroundImage")) == null ? void 0 : _a.replace(/^url\(['"](.+)['"]\)$/, "$1")) || "",
          onChange: (val) => handleStyleChange("backgroundImage", val ? `url('${val}')` : ""),
          onPickImage: () => openGallery((val) => handleStyleChange("backgroundImage", val ? `url('${val}')` : "")),
          onGenerateImage: (aiFeatures == null ? void 0 : aiFeatures.onImageConnect) ? () => setAiImageCallback(() => (url) => handleStyleChange("backgroundImage", url ? `url('${url}')` : "")) : void 0
        }
      ) }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid grid-cols-2 gap-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Background Color" }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "relative w-8 h-8 rounded border overflow-hidden shrink-0", children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
              "input",
              {
                type: "color",
                value: getStyleValue("backgroundColor", "#ffffff"),
                onChange: (e) => handleStyleChange("backgroundColor", e.target.value),
                className: "absolute -top-4 -left-4 w-16 h-16 cursor-pointer"
              }
            ) }),
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
              Input,
              {
                value: getStyleValue("backgroundColor", "#ffffff"),
                onChange: (e) => handleStyleChange("backgroundColor", e.target.value),
                className: "h-8 font-mono text-xs"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Text Color" }),
          /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "relative w-8 h-8 rounded border overflow-hidden shrink-0", children: /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
              "input",
              {
                type: "color",
                value: getStyleValue("color", "#000000"),
                onChange: (e) => handleStyleChange("color", e.target.value),
                className: "absolute -top-4 -left-4 w-16 h-16 cursor-pointer"
              }
            ) }),
            /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
              Input,
              {
                value: getStyleValue("color", "#000000"),
                onChange: (e) => handleStyleChange("color", e.target.value),
                className: "h-8 font-mono text-xs"
              }
            )
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Separator, {}),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
        SpacingControl,
        {
          label: "Padding",
          value: getStyleValue("padding", "0px"),
          onChange: (val) => handleStyleChange("padding", val)
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Alignment" }),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)("div", { className: "flex bg-muted rounded-md p-1", children: ["left", "center", "right", "justify"].map((align) => /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)(
          "button",
          {
            onClick: () => handleStyleChange("textAlign", align),
            className: cn(
              "flex-1 flex items-center justify-center py-1.5 rounded-sm text-muted-foreground transition-all hover:text-foreground",
              getStyleValue("textAlign") === align && "bg-background shadow-sm text-foreground"
            ),
            title: align.charAt(0).toUpperCase() + align.slice(1),
            children: [
              align === "left" && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_lucide_react10.AlignLeft, { size: 16 }),
              align === "center" && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_lucide_react10.AlignCenter, { size: 16 }),
              align === "right" && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_lucide_react10.AlignRight, { size: 16 }),
              align === "justify" && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(import_lucide_react10.AlignJustify, { size: 16 })
            ]
          },
          align
        )) })
      ] }),
      selectedElement.type === "button" && /* @__PURE__ */ (0, import_jsx_runtime17.jsxs)("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(Label, { children: "Border Radius" }),
        /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
          Input,
          {
            type: "text",
            value: getStyleValue("borderRadius", "0px"),
            onChange: (e) => handleStyleChange("borderRadius", e.target.value),
            placeholder: "e.g. 4px"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
      ImageGalleryModal,
      {
        isOpen: !!galleryCallback,
        onClose: () => setGalleryCallback(null),
        onSelect: (url) => {
          if (galleryCallback) galleryCallback(url);
        },
        onUpload: onUploadImage,
        fetchImages: onFetchImages
      }
    ),
    (aiFeatures == null ? void 0 : aiFeatures.onTextConnect) && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
      AiTextModal,
      {
        isOpen: !!aiTextCallback,
        onClose: () => setAiTextCallback(null),
        onSuccess: (text) => {
          if (aiTextCallback) aiTextCallback(text);
        },
        currentText: (selectedElement == null ? void 0 : selectedElement.content.text) || "",
        onGenerate: aiFeatures.onTextConnect
      }
    ),
    (aiFeatures == null ? void 0 : aiFeatures.onImageConnect) && /* @__PURE__ */ (0, import_jsx_runtime17.jsx)(
      AiImageModal,
      {
        isOpen: !!aiImageCallback,
        onClose: () => setAiImageCallback(null),
        onSuccess: (url) => {
          if (aiImageCallback) aiImageCallback(url);
        },
        onGenerate: aiFeatures.onImageConnect
      }
    )
  ] });
};

// src/components/editor/Canvas.tsx
var import_react_dnd4 = require("react-dnd");
var import_react_redux5 = require("react-redux");

// src/components/editor/CanvasElement.tsx
var import_react11 = require("react");
var import_react_dnd3 = require("react-dnd");
var import_react_redux4 = require("react-redux");
var import_lucide_react11 = require("lucide-react");

// src/components/editor/ColumnDropZone.tsx
var import_react_dnd2 = require("react-dnd");
var import_react_redux3 = require("react-redux");
var import_jsx_runtime18 = require("react/jsx-runtime");
var ColumnDropZone = ({ parentId, columnId, elements }) => {
  const dispatch = (0, import_react_redux3.useDispatch)();
  const [{ isOver, canDrop }, drop] = (0, import_react_dnd2.useDrop)(() => ({
    accept: "ELEMENT",
    drop: (item, monitor) => {
      if (monitor.didDrop()) {
        return;
      }
      dispatch(addElement({ type: item.type, parentId, columnId }));
      return { droppedInColumn: true };
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
      canDrop: !!monitor.canDrop()
    })
  }));
  return /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(
    "div",
    {
      ref: drop,
      className: `flex-1 min-h-[50px] p-2 transition-colors flex flex-col gap-2
                ${isOver ? "bg-indigo-50 border border-indigo-300 border-dashed ring-1 ring-indigo-200" : "bg-transparent border border-dashed border-gray-200"}
                ${elements.length === 0 ? "items-center justify-center" : ""}
            `,
      children: elements.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime18.jsx)("div", { className: "text-xs text-muted-foreground pointer-events-none", children: "Drop here" }) : elements.map((el, index) => /* @__PURE__ */ (0, import_jsx_runtime18.jsx)(CanvasElement, { element: el, index, parentId, columnId }, el.id))
    }
  );
};

// src/components/editor/CanvasElement.tsx
var import_jsx_runtime19 = require("react/jsx-runtime");
var EmptyImage = ({ label }) => /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "flex w-full flex-col items-center justify-center gap-2 bg-muted text-muted-foreground text-sm", style: { minHeight: "140px" }, children: [
  /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(import_lucide_react11.Image, { size: 24, "aria-hidden": "true" }),
  label
] });
var EditableText = ({
  initialText,
  onChange,
  style,
  isEditing,
  onToggleEdit
}) => {
  const ref = (0, import_react11.useRef)(null);
  (0, import_react11.useEffect)(() => {
    if (ref.current) {
      if (document.activeElement !== ref.current && ref.current.innerHTML !== initialText) {
        ref.current.innerHTML = initialText;
      }
    }
  }, [initialText]);
  (0, import_react11.useEffect)(() => {
    if (ref.current && !ref.current.innerHTML) {
      ref.current.innerHTML = initialText;
    }
  }, []);
  (0, import_react11.useEffect)(() => {
    if (isEditing && ref.current) {
      ref.current.focus();
    }
  }, [isEditing]);
  const handleInput = (e) => {
    const text = e.currentTarget.innerHTML;
    onChange(text);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(
    "div",
    {
      ref,
      contentEditable: isEditing,
      suppressContentEditableWarning: true,
      style: __spreadProps(__spreadValues({}, style), { outline: isEditing ? "1px dashed #2563eb" : "none", cursor: isEditing ? "text" : "pointer", minHeight: "1.2em" }),
      onInput: handleInput,
      onBlur: () => onToggleEdit(false),
      onClick: (e) => {
        if (isEditing) e.stopPropagation();
      }
    }
  );
};
var CanvasElement = ({ element, index, parentId, columnId }) => {
  const dispatch = (0, import_react_redux4.useDispatch)();
  const selectedId = (0, import_react_redux4.useSelector)((state) => state.editor.selectedElementId);
  const isSelected = selectedId === element.id;
  const [isEditing, setIsEditing] = (0, import_react11.useState)(false);
  const ref = (0, import_react11.useRef)(null);
  const [{ handlerId }, drop] = (0, import_react_dnd3.useDrop)({
    accept: "CANVAS_ELEMENT",
    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId()
      };
    },
    hover(item, monitor) {
      if (!ref.current) {
        return;
      }
      const dragIndex = item.index;
      const hoverIndex = index;
      if (item.columnId !== columnId || dragIndex === hoverIndex) {
        return;
      }
      dispatch(moveElement({ dragIndex, hoverIndex, parentId, columnId }));
      item.index = hoverIndex;
    }
  });
  const [{ isDragging }, drag] = (0, import_react_dnd3.useDrag)({
    type: "CANVAS_ELEMENT",
    item: () => {
      return { id: element.id, index, columnId };
    },
    canDrag: () => !isEditing,
    // Disable drag when editing text
    collect: (monitor) => ({
      isDragging: monitor.isDragging()
    })
  });
  drag(drop(ref));
  const handleClick = (e) => {
    e.stopPropagation();
    if (e.target.closest("a")) e.preventDefault();
    if (isSelected && element.type === "text") {
      setIsEditing(true);
    }
    dispatch(selectElement(element.id));
  };
  const handleDelete = (e) => {
    e.stopPropagation();
    dispatch(removeElement(element.id));
  };
  const isMobile = (0, import_react_redux4.useSelector)((state) => state.editor.viewMode === "mobile");
  const renderContent = () => {
    var _a, _b;
    switch (element.type) {
      case "text":
        return /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(
          EditableText,
          {
            initialText: element.content.text || "",
            onChange: (val) => dispatch(updateElement({
              id: element.id,
              changes: { content: __spreadProps(__spreadValues({}, element.content), { text: val }) }
            })),
            style: { fontSize: "inherit", color: "inherit" },
            isEditing,
            onToggleEdit: setIsEditing
          }
        );
      case "button":
        return /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("a", { href: element.content.url, style: {
          display: "inline-block",
          backgroundColor: element.style.backgroundColor,
          color: element.style.color,
          padding: "12px 24px",
          textDecoration: "none",
          borderRadius: element.style.borderRadius || "4px",
          fontWeight: "bold"
        }, children: element.content.label });
      case "image":
        if (!element.content.url) return /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(EmptyImage, { label: "Choose an image" });
        return /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("img", { src: element.content.url, alt: element.content.alt, style: { maxWidth: "100%", display: "inline-block", verticalAlign: "middle" } });
      case "divider":
        return /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("hr", { style: {
          borderTopWidth: element.style.borderTopWidth || "1px",
          borderTopColor: element.style.borderTopColor || "#eeeeee",
          borderTopStyle: element.style.borderTopStyle || "solid"
        } });
      case "spacer":
        return /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("div", { style: { height: element.style.height || "32px" } });
      case "social":
        return /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "flex gap-2 justify-center", children: [
          (_a = element.content.socialLinks) == null ? void 0 : _a.map((link, i) => {
            const iconSize = 24;
            const color = element.style.color || "#374151";
            switch (link.network) {
              case "facebook":
                return /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(import_lucide_react11.Facebook, { size: iconSize, color }, i);
              case "twitter":
                return /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(import_lucide_react11.Twitter, { size: iconSize, color }, i);
              case "instagram":
                return /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(import_lucide_react11.Instagram, { size: iconSize, color }, i);
              case "linkedin":
                return /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(import_lucide_react11.Linkedin, { size: iconSize, color }, i);
              default:
                return /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(import_lucide_react11.Share2, { size: iconSize, color }, i);
            }
          }),
          (!element.content.socialLinks || element.content.socialLinks.length === 0) && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("span", { className: "text-slate-400 italic text-sm", children: "No social links" })
        ] });
      case "product":
        return /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "flex flex-col items-center", children: [
          !element.content.imageUrl && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("div", { className: "w-full mb-4", children: /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(EmptyImage, { label: "Choose a product image" }) }),
          element.content.imageUrl && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(
            "img",
            {
              src: element.content.imageUrl,
              alt: element.content.text,
              style: {
                width: "100%",
                maxHeight: "200px",
                objectFit: "contain",
                marginBottom: "16px"
              }
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("h3", { style: { margin: "0 0 8px 0", fontFamily: "inherit", fontSize: "18px", fontWeight: "bold" }, children: element.content.text }),
          /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("p", { style: { margin: "0 0 16px 0", fontSize: "16px", color: "#666" }, children: [
            element.content.currency,
            element.content.price
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("span", { style: {
            display: "inline-block",
            backgroundColor: "#007bff",
            color: "#ffffff",
            padding: "10px 20px",
            borderRadius: "4px",
            textDecoration: "none",
            fontWeight: "bold"
          }, children: element.content.label })
        ] });
      case "video":
        if (!element.content.thumbnailUrl) return /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(EmptyImage, { label: "Choose a video thumbnail" });
        return /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("div", { className: "relative group/video cursor-pointer", children: [
          /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(
            "img",
            {
              src: element.content.thumbnailUrl,
              alt: element.content.alt,
              style: { width: "100%", display: "block", height: "auto" }
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("div", { className: "absolute inset-0 flex items-center justify-center bg-black/20 group-hover/video:bg-black/30 transition-colors", children: /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("div", { className: "bg-white/90 rounded-full p-4 shadow-lg transform transition-transform group-hover/video:scale-110", children: /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "currentColor", className: "text-black", children: /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("path", { d: "M8 5v14l11-7z" }) }) }) })
        ] });
      case "countdown":
        return /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("h3", { style: { margin: 0, fontFamily: "inherit", fontSize: "18px", fontWeight: "bold", textAlign: "center" }, children: [
          "Offer ends ",
          formatEndDate(element.content.endTime)
        ] });
      case "html":
        return /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("div", { dangerouslySetInnerHTML: { __html: element.content.html || "" } });
      case "columns":
      case "columns-3":
      case "section":
        return /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("div", { className: `flex w-full h-full ${isMobile ? "flex-col" : ""}`, style: { gap: "0" }, children: (_b = element.content.columns) == null ? void 0 : _b.map((col, i) => /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(
          ColumnDropZone,
          {
            parentId: element.id,
            columnId: col.id,
            elements: col.elements
          },
          col.id
        )) });
        return /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("div", { children: "Unknown Element" });
    }
  };
  const mergedStyle = isMobile && element.style.mobile ? __spreadValues(__spreadValues({}, element.style), element.style.mobile) : element.style;
  const finalStyle = element.type === "button" ? { textAlign: mergedStyle.textAlign || "center", padding: mergedStyle.padding || "10px" } : mergedStyle;
  const handleAddSection = (e) => {
    e.stopPropagation();
    dispatch(addElement({ type: "section", index: index + 1 }));
  };
  return /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)(
    "div",
    {
      ref,
      onClick: handleClick,
      "data-handler-id": handlerId,
      className: `
        relative group
        ${isSelected ? "ring-1 ring-blue-500 z-10" : "hover:ring-1 hover:ring-blue-300"}
        cursor-pointer
        transition-all
      `,
      style: __spreadValues({
        opacity: isDragging ? 0.3 : 1
      }, finalStyle),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("div", { className: `absolute -top-7 left-0 flex items-center gap-1 bg-blue-500 text-white text-xs px-2 py-1 rounded-t-md opacity-0 group-hover:opacity-100 transition-opacity ${isSelected ? "opacity-100" : ""} z-50`, children: /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("span", { className: "font-semibold capitalize", children: element.type === "countdown" ? "End date" : element.type }) }),
        isSelected && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("div", { className: "absolute -top-3 -right-3 flex gap-1 z-50", children: /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(
          "div",
          {
            className: "bg-white shadow-md rounded-full p-1 cursor-pointer hover:bg-red-50 text-red-500 border border-red-100 transition-colors",
            onClick: handleDelete,
            title: "Delete Element",
            children: /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(import_lucide_react11.Trash2, { size: 14 })
          }
        ) }),
        !columnId && /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("div", { className: "absolute -bottom-3 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-50", children: /* @__PURE__ */ (0, import_jsx_runtime19.jsx)(
          "button",
          {
            className: "bg-blue-500 hover:bg-blue-600 text-white rounded-full p-1 shadow-sm flex items-center justify-center w-6 h-6 transition-transform hover:scale-110",
            onClick: handleAddSection,
            title: "Add Section Below",
            children: /* @__PURE__ */ (0, import_jsx_runtime19.jsxs)("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "3", strokeLinecap: "round", strokeLinejoin: "round", children: [
              /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("line", { x1: "12", y1: "5", x2: "12", y2: "19" }),
              /* @__PURE__ */ (0, import_jsx_runtime19.jsx)("line", { x1: "5", y1: "12", x2: "19", y2: "12" })
            ] })
          }
        ) }),
        renderContent()
      ]
    }
  );
};

// src/components/editor/Canvas.tsx
var import_jsx_runtime20 = require("react/jsx-runtime");
var Canvas = () => {
  const dispatch = (0, import_react_redux5.useDispatch)();
  const { elements, canvasSettings, viewMode } = (0, import_react_redux5.useSelector)((state) => state.editor);
  const canvasWidth = viewMode === "mobile" ? 375 : canvasSettings.width;
  const [{ isOver }, drop] = (0, import_react_dnd4.useDrop)(() => ({
    accept: "ELEMENT",
    drop: (item, monitor) => {
      if (monitor.didDrop()) {
        return;
      }
      dispatch(addElement({ type: item.type }));
      return void 0;
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver()
    })
  }));
  const handleBackgroundClick = () => {
    dispatch(selectElement(null));
  };
  return /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(
    "main",
    {
      className: "flex-1 bg-slate-100/50 p-10 overflow-y-auto flex justify-center relative z-0",
      style: { backgroundColor: canvasSettings.backgroundColor },
      onClick: handleBackgroundClick,
      children: /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)("div", { className: "flex flex-col items-center w-full max-w-[1200px] py-12", children: [
        /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)("div", { className: "text-[10px] text-slate-400 mb-3 font-medium uppercase tracking-widest bg-white/50 px-3 py-1 rounded-full border border-slate-200/50 backdrop-blur-sm", children: [
          "Width: ",
          canvasWidth,
          "px"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(
          "div",
          {
            ref: drop,
            className: `
            bg-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] transition-all duration-300 min-h-[800px] flex flex-col relative
            ${isOver ? "ring-4 ring-indigo-500/20 scale-[1.01]" : ""}
            `,
            style: {
              width: canvasWidth,
              // The exported email is a white sheet on the background colour
              backgroundColor: "#ffffff",
              fontFamily: canvasSettings.fontFamily,
              color: canvasSettings.textColor,
              lineHeight: canvasSettings.lineHeight,
              maxWidth: "100%"
            },
            onClick: (e) => e.stopPropagation(),
            children: elements.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime20.jsx)("div", { className: "absolute inset-0 flex flex-col items-center justify-center pointer-events-none", children: /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)("div", { className: "border-2 border-dashed border-slate-200 rounded-xl p-12 flex flex-col items-center text-center max-w-sm mx-auto", children: [
              /* @__PURE__ */ (0, import_jsx_runtime20.jsx)("div", { className: "w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4", children: /* @__PURE__ */ (0, import_jsx_runtime20.jsx)("span", { className: "text-3xl text-slate-300", children: "+" }) }),
              /* @__PURE__ */ (0, import_jsx_runtime20.jsx)("h3", { className: "text-slate-900 font-medium mb-1", children: "Start Building" }),
              /* @__PURE__ */ (0, import_jsx_runtime20.jsx)("p", { className: "text-slate-500 text-sm", children: "Drag and drop elements from the left panel to begin designing your newsletter." })
            ] }) }) : /* @__PURE__ */ (0, import_jsx_runtime20.jsxs)("div", { className: "flex flex-col w-full h-full", children: [
              elements.map((element, index) => /* @__PURE__ */ (0, import_jsx_runtime20.jsx)(CanvasElement, { element, index }, element.id)),
              /* @__PURE__ */ (0, import_jsx_runtime20.jsx)("div", { className: "flex-1 min-h-[50px] transition-colors" })
            ] })
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime20.jsx)("div", { className: "h-20" }),
        " "
      ] })
    }
  );
};

// src/components/EmailEditor.tsx
var import_jsx_runtime21 = require("react/jsx-runtime");
var EditorLayout = ({ props }) => {
  const dispatch = (0, import_react_redux6.useDispatch)();
  const { initialState: initialState3, onChange } = props;
  const elements = (0, import_react_redux6.useSelector)((state) => state.editor.elements);
  const canvasSettings = (0, import_react_redux6.useSelector)((state) => state.editor.canvasSettings);
  const loaded = import_react12.default.useRef(initialState3);
  import_react12.default.useEffect(() => {
    if (initialState3 && initialState3 !== loaded.current) {
      loaded.current = initialState3;
      dispatch(loadState(initialState3));
    }
  }, [initialState3, dispatch]);
  const onChangeRef = import_react12.default.useRef(onChange);
  import_react12.default.useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  const reported = import_react12.default.useRef({ elements, canvasSettings });
  import_react12.default.useEffect(() => {
    var _a;
    const last = reported.current;
    if (last.elements === elements && last.canvasSettings === canvasSettings) return;
    reported.current = { elements, canvasSettings };
    (_a = onChangeRef.current) == null ? void 0 : _a.call(onChangeRef, { elements, canvasSettings, selectedElementId: null, history: { past: [], future: [] } });
  }, [elements, canvasSettings]);
  return /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "flex flex-col h-full w-full overflow-hidden bg-background text-foreground", children: [
    /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
      Header,
      {
        onSave: props.onSave,
        onLoad: props.onLoad,
        onSendTestEmail: props.onSendTestEmail,
        aiFeatures: props.aiFeatures,
        options: props.header
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime21.jsxs)("div", { className: "flex flex-1 overflow-hidden relative", children: [
      /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(ToolsPanel, {}),
      /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(Canvas, {}),
      /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(
        PropertiesPanel,
        {
          onUploadImage: props.onUploadImage,
          onFetchImages: props.onFetchImages,
          mergeTags: props.mergeTags,
          aiFeatures: props.aiFeatures
        }
      )
    ] })
  ] });
};
var EmailEditor = (props) => {
  const [store2] = import_react12.default.useState(() => createEditorStore(props.initialState));
  return /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_react_redux6.Provider, { store: store2, children: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(import_react_dnd5.DndProvider, { backend: import_react_dnd_html5_backend.HTML5Backend, children: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)("div", { className: "enb-root", children: /* @__PURE__ */ (0, import_jsx_runtime21.jsx)(EditorLayout, { props }) }) }) });
};

// src/components/SignupFormBuilder.tsx
var import_react_redux13 = require("react-redux");
var import_react_dnd9 = require("react-dnd");
var import_react_dnd_html5_backend2 = require("react-dnd-html5-backend");

// src/components/form-builder/FormLayout.tsx
var import_react15 = require("react");
var import_react_redux12 = require("react-redux");

// src/components/form-builder/StepNavigator.tsx
var import_react13 = __toESM(require("react"));
var import_react_redux7 = require("react-redux");
var import_lucide_react12 = require("lucide-react");
var import_jsx_runtime22 = require("react/jsx-runtime");
var StepNavigator = () => {
  const dispatch = (0, import_react_redux7.useDispatch)();
  const { steps, currentStepId } = (0, import_react_redux7.useSelector)((state) => state.formEditor);
  const handleAddStep = () => {
    dispatch(addStep({ name: "New Step" }));
  };
  return /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)("div", { className: "flex items-center space-x-1", children: [
    steps.map((step, index) => /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)(import_react13.default.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime22.jsxs)(
        "div",
        {
          className: cn(
            "group relative flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors cursor-pointer border",
            currentStepId === step.id ? "bg-blue-50 border-blue-200 text-blue-700" : "bg-white border-transparent hover:bg-slate-100 text-slate-600"
          ),
          onClick: () => dispatch(setActiveStep(step.id)),
          children: [
            step.name,
            steps.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(
              "button",
              {
                className: "ml-2 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-opacity",
                onClick: (e) => {
                  e.stopPropagation();
                  dispatch(removeStep(step.id));
                },
                children: /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(import_lucide_react12.X, { size: 12 })
              }
            )
          ]
        }
      ),
      index < steps.length - 1 && /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(import_lucide_react12.ChevronRight, { size: 14, className: "text-slate-300" })
    ] }, step.id)),
    /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(Button, { variant: "ghost", size: "sm", className: "h-7 px-2 text-slate-400 hover:text-blue-600", onClick: handleAddStep, children: /* @__PURE__ */ (0, import_jsx_runtime22.jsx)(import_lucide_react12.Plus, { size: 14 }) })
  ] });
};
var StepNavigator_default = StepNavigator;

// src/components/form-builder/FormCanvas.tsx
var import_react_redux9 = require("react-redux");
var import_react_dnd7 = require("react-dnd");

// src/components/form-builder/FormCanvasElement.tsx
var import_react14 = __toESM(require("react"));
var import_react_dnd6 = require("react-dnd");
var import_react_redux8 = require("react-redux");
var import_lucide_react13 = require("lucide-react");
var import_jsx_runtime23 = require("react/jsx-runtime");
var FormCanvasElement = ({ element, index }) => {
  const dispatch = (0, import_react_redux8.useDispatch)();
  const selectedId = (0, import_react_redux8.useSelector)((state) => state.formEditor.selectedElementId);
  const isSelected = selectedId === element.id;
  const [isEditing, setIsEditing] = (0, import_react14.useState)(false);
  const ref = (0, import_react14.useRef)(null);
  const [{ handlerId }, drop] = (0, import_react_dnd6.useDrop)({
    accept: "FORM_ELEMENT",
    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId()
      };
    },
    hover(item, monitor) {
      if (!ref.current) return;
      const dragIndex = item.index;
      const hoverIndex = index;
      if (dragIndex === hoverIndex) return;
      dispatch(moveElement2({ dragIndex, hoverIndex }));
      item.index = hoverIndex;
    }
  });
  const [{ isDragging }, drag] = (0, import_react_dnd6.useDrag)({
    type: "FORM_ELEMENT",
    item: () => ({ id: element.id, index }),
    canDrag: () => !isEditing,
    collect: (monitor) => ({
      isDragging: monitor.isDragging()
    })
  });
  drag(drop(ref));
  const handleClick = (e) => {
    e.stopPropagation();
    if (isSelected && element.type === "text") {
      setIsEditing(true);
    }
    dispatch(selectElement2(element.id));
  };
  const handleDelete = (e) => {
    e.stopPropagation();
    dispatch(removeElement2(element.id));
  };
  const renderContent = () => {
    switch (element.type) {
      case "text":
        return /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("div", { dangerouslySetInnerHTML: { __html: element.content.text || "" } });
      case "form-input":
        return /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("div", { className: "w-full", children: [
          /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("label", { className: "block text-sm font-medium text-gray-700 mb-1 pointer-events-none", children: element.content.label }),
          /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(
            "input",
            {
              type: element.content.inputType || "text",
              placeholder: element.content.placeholder,
              className: "bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 pointer-events-none",
              disabled: true
            }
          )
        ] });
      case "form-submit":
        return /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("button", { className: "w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded pointer-events-none", children: element.content.label });
      case "image":
        return /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("img", { src: element.content.url, alt: "Element", className: "max-w-full h-auto" });
      case "button":
        return /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("button", { className: "underline text-sm text-gray-600", children: element.content.label });
      case "spacer":
        return /* @__PURE__ */ (0, import_jsx_runtime23.jsx)("div", { style: { height: "32px" } });
      default:
        return /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)("div", { className: "p-2 border border-dashed text-gray-400", children: [
          "Unknown Element: ",
          element.type
        ] });
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime23.jsxs)(
    "div",
    {
      ref,
      onClick: handleClick,
      "data-handler-id": handlerId,
      className: `
                relative group
                ${isSelected ? "ring-2 ring-blue-500 z-10" : "hover:ring-1 hover:ring-blue-300"}
                cursor-pointer transition-all
            `,
      style: __spreadValues({
        opacity: isDragging ? 0.3 : 1
      }, element.style),
      children: [
        isSelected && /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(
          "div",
          {
            className: "absolute -top-3 -right-3 bg-white shadow-md rounded-full p-1 cursor-pointer z-50 hover:bg-red-50",
            onClick: handleDelete,
            children: /* @__PURE__ */ (0, import_jsx_runtime23.jsx)(import_lucide_react13.Trash2, { size: 14, className: "text-red-500" })
          }
        ),
        renderContent()
      ]
    }
  );
};

// src/components/form-builder/FormCanvas.tsx
var import_jsx_runtime24 = require("react/jsx-runtime");
var FormCanvas = ({ viewMode }) => {
  const dispatch = (0, import_react_redux9.useDispatch)();
  const { formSettings, currentStepId, steps, selectedElementId } = (0, import_react_redux9.useSelector)((state) => state.formEditor);
  const currentStep = steps.find((s) => s.id === currentStepId);
  const [{ isOver }, drop] = (0, import_react_dnd7.useDrop)(() => ({
    accept: "tool",
    drop: (item, monitor) => {
      dispatch(addElement2({ type: item.type }));
      return { name: "FormCanvas" };
    },
    collect: (monitor) => ({
      isOver: monitor.isOver()
    })
  }));
  const containerStyle = {
    width: viewMode === "mobile" ? "320px" : `${formSettings.width}px`,
    backgroundColor: formSettings.backgroundColor,
    borderRadius: `${formSettings.borderRadius}px`,
    padding: formSettings.padding,
    fontFamily: formSettings.fontFamily
  };
  if (!currentStep) return /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { children: "No Step Selected" });
  return /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(
    "div",
    {
      ref: drop,
      className: cn(
        "relative transition-all duration-300 shadow-xl min-h-[400px]",
        isOver ? "ring-2 ring-blue-500 ring-offset-2" : ""
      ),
      style: containerStyle,
      onClick: () => dispatch(selectElement2(null)),
      children: currentStep.elements.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "flex flex-col items-center justify-center py-20 text-slate-400 border-2 border-dashed border-slate-200 rounded-lg", children: /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("p", { children: "Drag elements here" }) }) : /* @__PURE__ */ (0, import_jsx_runtime24.jsx)("div", { className: "flex flex-col space-y-4", children: currentStep.elements.map((element, index) => /* @__PURE__ */ (0, import_jsx_runtime24.jsx)(
        FormCanvasElement,
        {
          element,
          index
        },
        element.id
      )) })
    }
  );
};
var FormCanvas_default = FormCanvas;

// src/components/form-builder/panels/BlocksPanel.tsx
var import_react_dnd8 = require("react-dnd");
var import_lucide_react14 = require("lucide-react");
var import_jsx_runtime25 = require("react/jsx-runtime");
var tools = [
  { type: "text", label: "Text", icon: import_lucide_react14.Type },
  { type: "image", label: "Image", icon: import_lucide_react14.Image },
  { type: "spacer", label: "Spacer", icon: import_lucide_react14.Box },
  { type: "form-input", label: "Input Field", icon: import_lucide_react14.FormInput },
  // New
  { type: "form-submit", label: "Submit Button", icon: import_lucide_react14.MousePointerClick },
  // New
  { type: "button", label: "Button", icon: import_lucide_react14.MousePointerClick }
];
var BlocksPanel = () => {
  return /* @__PURE__ */ (0, import_jsx_runtime25.jsx)("div", { className: "grid grid-cols-2 gap-3", children: tools.map((tool) => /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(DraggableTool2, { tool }, tool.type)) });
};
var DraggableTool2 = ({ tool }) => {
  const [{ isDragging }, drag] = (0, import_react_dnd8.useDrag)(() => ({
    type: "tool",
    item: { type: tool.type },
    collect: (monitor) => ({
      isDragging: monitor.isDragging()
    })
  }));
  const Icon = tool.icon;
  return /* @__PURE__ */ (0, import_jsx_runtime25.jsxs)(
    "div",
    {
      ref: drag,
      className: `
                flex flex-col items-center justify-center p-4 
                bg-slate-50 hover:bg-white border border-slate-200 hover:border-blue-400 hover:shadow-sm
                rounded-lg cursor-grab active:cursor-grabbing transition-all
                ${isDragging ? "opacity-50" : "opacity-100"}
            `,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime25.jsx)("div", { className: "bg-slate-200 p-2 rounded-md mb-2 text-slate-600", children: /* @__PURE__ */ (0, import_jsx_runtime25.jsx)(Icon, { size: 20 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime25.jsx)("span", { className: "text-xs font-medium text-slate-700", children: tool.label })
      ]
    }
  );
};
var BlocksPanel_default = BlocksPanel;

// src/components/form-builder/panels/StylesPanel.tsx
var import_react_redux10 = require("react-redux");
var import_jsx_runtime26 = require("react/jsx-runtime");
var StylesPanel = () => {
  const dispatch = (0, import_react_redux10.useDispatch)();
  const { formSettings } = (0, import_react_redux10.useSelector)((state) => state.formEditor);
  const handleChange = (key, value) => {
    dispatch(updateFormSettings({ [key]: value }));
  };
  return /* @__PURE__ */ (0, import_jsx_runtime26.jsxs)("div", { className: "space-y-6", children: [
    /* @__PURE__ */ (0, import_jsx_runtime26.jsxs)("div", { className: "space-y-4", children: [
      /* @__PURE__ */ (0, import_jsx_runtime26.jsx)("h3", { className: "text-sm font-semibold text-slate-900 border-b pb-2", children: "Layout" }),
      /* @__PURE__ */ (0, import_jsx_runtime26.jsxs)("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime26.jsx)(Label, { children: "Form Width (px)" }),
        /* @__PURE__ */ (0, import_jsx_runtime26.jsx)(
          Input,
          {
            type: "number",
            value: formSettings.width,
            onChange: (e) => handleChange("width", parseInt(e.target.value))
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime26.jsxs)("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime26.jsx)(Label, { children: "Padding" }),
        /* @__PURE__ */ (0, import_jsx_runtime26.jsx)(
          Input,
          {
            value: formSettings.padding,
            onChange: (e) => handleChange("padding", e.target.value)
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime26.jsxs)("div", { className: "space-y-4", children: [
      /* @__PURE__ */ (0, import_jsx_runtime26.jsx)("h3", { className: "text-sm font-semibold text-slate-900 border-b pb-2", children: "Appearance" }),
      /* @__PURE__ */ (0, import_jsx_runtime26.jsxs)("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime26.jsx)(Label, { children: "Background Color" }),
        /* @__PURE__ */ (0, import_jsx_runtime26.jsxs)("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime26.jsx)(
            "div",
            {
              className: "w-8 h-8 rounded border shadow-sm",
              style: { backgroundColor: formSettings.backgroundColor }
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime26.jsx)(
            Input,
            {
              value: formSettings.backgroundColor,
              onChange: (e) => handleChange("backgroundColor", e.target.value)
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime26.jsxs)("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime26.jsx)(Label, { children: "Border Radius (px)" }),
        /* @__PURE__ */ (0, import_jsx_runtime26.jsx)(
          Input,
          {
            type: "number",
            value: formSettings.borderRadius,
            onChange: (e) => handleChange("borderRadius", parseInt(e.target.value))
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime26.jsxs)("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime26.jsx)(Label, { children: "Overlay Opacity" }),
        /* @__PURE__ */ (0, import_jsx_runtime26.jsx)(
          Input,
          {
            type: "number",
            step: "0.1",
            min: "0",
            max: "1",
            value: formSettings.overlayOpacity,
            onChange: (e) => handleChange("overlayOpacity", parseFloat(e.target.value))
          }
        )
      ] })
    ] })
  ] });
};
var StylesPanel_default = StylesPanel;

// src/components/form-builder/panels/TargetingPanel.tsx
var import_react_redux11 = require("react-redux");

// src/components/ui/switch.tsx
var React20 = __toESM(require("react"));
var import_jsx_runtime27 = require("react/jsx-runtime");
var Switch = React20.forwardRef((_a, ref) => {
  var _b = _a, { className, checked, onCheckedChange } = _b, props = __objRest(_b, ["className", "checked", "onCheckedChange"]);
  return /* @__PURE__ */ (0, import_jsx_runtime27.jsxs)("label", { className: cn("inline-flex relative items-center cursor-pointer", className), children: [
    /* @__PURE__ */ (0, import_jsx_runtime27.jsx)(
      "input",
      __spreadValues({
        type: "checkbox",
        className: "sr-only peer",
        ref,
        checked,
        onChange: (e) => onCheckedChange == null ? void 0 : onCheckedChange(e.target.checked)
      }, props)
    ),
    /* @__PURE__ */ (0, import_jsx_runtime27.jsx)("div", { className: "w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" })
  ] });
});
Switch.displayName = "Switch";

// src/components/ui/select.tsx
var import_lucide_react15 = require("lucide-react");
var import_jsx_runtime28 = require("react/jsx-runtime");
var Select = (_a) => {
  var _b = _a, { children, value, onValueChange } = _b, props = __objRest(_b, ["children", "value", "onValueChange"]);
  return /* @__PURE__ */ (0, import_jsx_runtime28.jsxs)("div", { className: "relative", children: [
    /* @__PURE__ */ (0, import_jsx_runtime28.jsx)(
      "select",
      __spreadValues({
        className: "flex h-10 w-full items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-950 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none",
        value,
        onChange: (e) => onValueChange(e.target.value)
      }, props)
    ),
    /* @__PURE__ */ (0, import_jsx_runtime28.jsx)(import_lucide_react15.ChevronDown, { className: "absolute right-3 top-3 h-4 w-4 opacity-50 pointer-events-none" })
  ] });
};
var SelectTrigger = ({ children, className }) => /* @__PURE__ */ (0, import_jsx_runtime28.jsx)(import_jsx_runtime28.Fragment, { children });
var SelectValue = ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime28.jsx)(import_jsx_runtime28.Fragment, { children });
var SelectContent = ({ children }) => /* @__PURE__ */ (0, import_jsx_runtime28.jsx)(import_jsx_runtime28.Fragment, { children });
var SelectItem = ({ value, children }) => /* @__PURE__ */ (0, import_jsx_runtime28.jsx)("option", { value, children });

// src/components/form-builder/panels/TargetingPanel.tsx
var import_jsx_runtime29 = require("react/jsx-runtime");
var TargetingPanel = () => {
  const dispatch = (0, import_react_redux11.useDispatch)();
  const { behavior } = (0, import_react_redux11.useSelector)((state) => state.formEditor);
  const updateTrigger = (key, value) => {
    dispatch(updateBehavior({
      triggerConfig: __spreadProps(__spreadValues({}, behavior.triggerConfig), { [key]: value })
    }));
  };
  return /* @__PURE__ */ (0, import_jsx_runtime29.jsxs)("div", { className: "space-y-6", children: [
    /* @__PURE__ */ (0, import_jsx_runtime29.jsxs)("div", { className: "space-y-4", children: [
      /* @__PURE__ */ (0, import_jsx_runtime29.jsx)("h3", { className: "text-sm font-semibold text-slate-900 border-b pb-2", children: "Display Triggers" }),
      /* @__PURE__ */ (0, import_jsx_runtime29.jsxs)("div", { className: "flex items-center justify-between", children: [
        /* @__PURE__ */ (0, import_jsx_runtime29.jsxs)(Label, { className: "flex flex-col", children: [
          /* @__PURE__ */ (0, import_jsx_runtime29.jsx)("span", { children: "Exit Intent" }),
          /* @__PURE__ */ (0, import_jsx_runtime29.jsx)("span", { className: "text-xs text-slate-500 font-normal", children: "Show when user moves mouse to exit" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime29.jsx)(
          Switch,
          {
            checked: behavior.triggerConfig.exitIntent,
            onCheckedChange: (checked) => updateTrigger("exitIntent", checked)
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime29.jsxs)("div", { className: "space-y-4", children: [
      /* @__PURE__ */ (0, import_jsx_runtime29.jsx)("h3", { className: "text-sm font-semibold text-slate-900 border-b pb-2", children: "Frequency" }),
      /* @__PURE__ */ (0, import_jsx_runtime29.jsxs)("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime29.jsx)(Label, { children: "Show Form" }),
        /* @__PURE__ */ (0, import_jsx_runtime29.jsxs)(
          Select,
          {
            value: behavior.displayFrequency,
            onValueChange: (val) => dispatch(updateBehavior({ displayFrequency: val })),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime29.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime29.jsx)(SelectValue, {}) }),
              /* @__PURE__ */ (0, import_jsx_runtime29.jsxs)(SelectContent, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime29.jsx)(SelectItem, { value: "always", children: "Always" }),
                /* @__PURE__ */ (0, import_jsx_runtime29.jsx)(SelectItem, { value: "once_per_session", children: "Once per session" }),
                /* @__PURE__ */ (0, import_jsx_runtime29.jsx)(SelectItem, { value: "once_per_user", children: "Once per user" })
              ] })
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime29.jsxs)("div", { className: "space-y-4", children: [
      /* @__PURE__ */ (0, import_jsx_runtime29.jsx)("h3", { className: "text-sm font-semibold text-slate-900 border-b pb-2", children: "Devices" }),
      /* @__PURE__ */ (0, import_jsx_runtime29.jsxs)("div", { className: "grid gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime29.jsx)(Label, { children: "Target Devices" }),
        /* @__PURE__ */ (0, import_jsx_runtime29.jsxs)(
          Select,
          {
            value: behavior.deviceTargeting,
            onValueChange: (val) => dispatch(updateBehavior({ deviceTargeting: val })),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime29.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime29.jsx)(SelectValue, {}) }),
              /* @__PURE__ */ (0, import_jsx_runtime29.jsxs)(SelectContent, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime29.jsx)(SelectItem, { value: "all", children: "Desktop & Mobile" }),
                /* @__PURE__ */ (0, import_jsx_runtime29.jsx)(SelectItem, { value: "desktop", children: "Desktop Only" }),
                /* @__PURE__ */ (0, import_jsx_runtime29.jsx)(SelectItem, { value: "mobile", children: "Mobile Only" })
              ] })
            ]
          }
        )
      ] })
    ] })
  ] });
};
var TargetingPanel_default = TargetingPanel;

// src/components/form-builder/FormLayout.tsx
var import_lucide_react16 = require("lucide-react");
var import_jsx_runtime30 = require("react/jsx-runtime");
var FormLayout = () => {
  const dispatch = (0, import_react_redux12.useDispatch)();
  const [activeTab, setActiveTab] = (0, import_react15.useState)("blocks");
  const [viewMode, setViewMode2] = (0, import_react15.useState)("desktop");
  const handleSave = () => {
    console.log("Saving form...");
  };
  return /* @__PURE__ */ (0, import_jsx_runtime30.jsxs)("div", { className: "flex h-full w-full bg-slate-50 overflow-hidden", children: [
    /* @__PURE__ */ (0, import_jsx_runtime30.jsxs)("div", { className: "w-[320px] bg-white border-r border-slate-200 flex flex-col shrink-0", children: [
      /* @__PURE__ */ (0, import_jsx_runtime30.jsx)("div", { className: "h-14 border-b border-slate-200 flex items-center px-4 font-semibold text-slate-800", children: "Form Builder" }),
      /* @__PURE__ */ (0, import_jsx_runtime30.jsxs)("div", { className: "flex border-b border-slate-200", children: [
        /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(
          "button",
          {
            onClick: () => setActiveTab("blocks"),
            className: cn("flex-1 py-3 text-sm font-medium border-b-2 transition-colors", activeTab === "blocks" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-800"),
            children: "Blocks"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(
          "button",
          {
            onClick: () => setActiveTab("styles"),
            className: cn("flex-1 py-3 text-sm font-medium border-b-2 transition-colors", activeTab === "styles" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-800"),
            children: "Styles"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(
          "button",
          {
            onClick: () => setActiveTab("targeting"),
            className: cn("flex-1 py-3 text-sm font-medium border-b-2 transition-colors", activeTab === "targeting" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-800"),
            children: "Targeting"
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime30.jsxs)("div", { className: "flex-1 overflow-y-auto p-4 custom-scrollbar", children: [
        activeTab === "blocks" && /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(BlocksPanel_default, {}),
        activeTab === "styles" && /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(StylesPanel_default, {}),
        activeTab === "targeting" && /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(TargetingPanel_default, {})
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime30.jsxs)("div", { className: "flex-1 flex flex-col relative", children: [
      /* @__PURE__ */ (0, import_jsx_runtime30.jsxs)("div", { className: "h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0", children: [
        /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(StepNavigator_default, {}),
        /* @__PURE__ */ (0, import_jsx_runtime30.jsxs)("div", { className: "flex items-center space-x-2 bg-slate-100 p-1 rounded-lg", children: [
          /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(
            "button",
            {
              onClick: () => setViewMode2("desktop"),
              className: cn("p-1.5 rounded-md transition-all", viewMode === "desktop" ? "bg-white shadow text-slate-900" : "text-slate-500 hover:text-slate-900"),
              children: /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(import_lucide_react16.Eye, { size: 18 })
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(
            "button",
            {
              onClick: () => setViewMode2("mobile"),
              className: cn("p-1.5 rounded-md transition-all", viewMode === "mobile" ? "bg-white shadow text-slate-900" : "text-slate-500 hover:text-slate-900"),
              children: /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(import_lucide_react16.Smartphone, { size: 18 })
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime30.jsxs)("div", { className: "flex items-center space-x-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(Button, { variant: "outline", size: "sm", onClick: () => console.log("Exit"), children: "Exit" }),
          /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(Button, { size: "sm", onClick: handleSave, children: "Publish" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime30.jsx)("div", { className: "flex-1 overflow-hidden relative bg-slate-100 flex items-center justify-center p-8", children: /* @__PURE__ */ (0, import_jsx_runtime30.jsx)(FormCanvas_default, { viewMode }) })
    ] })
  ] });
};
var FormLayout_default = FormLayout;

// src/components/SignupFormBuilder.tsx
var import_jsx_runtime31 = require("react/jsx-runtime");
var SignupFormBuilder = (props) => {
  return /* @__PURE__ */ (0, import_jsx_runtime31.jsx)(import_react_redux13.Provider, { store, children: /* @__PURE__ */ (0, import_jsx_runtime31.jsx)(import_react_dnd9.DndProvider, { backend: import_react_dnd_html5_backend2.HTML5Backend, children: /* @__PURE__ */ (0, import_jsx_runtime31.jsx)("div", { className: "enb-root signup-form-builder-container", style: { height: "100vh", display: "flex", flexDirection: "column" }, children: /* @__PURE__ */ (0, import_jsx_runtime31.jsx)(FormLayout_default, {}) }) }) });
};

// src/lib/sample-templates.ts
var SAMPLE_TEMPLATES = [
  {
    id: "ultimate-launch",
    name: "Ultimate Product Launch",
    data: {
      history: { past: [], future: [] },
      selectedElementId: null,
      canvasSettings: {
        width: 600,
        backgroundColor: "#ffffff",
        fontFamily: "'Inter', sans-serif"
      },
      elements: [
        // Row 1: Header
        {
          id: "header-logo",
          type: "image",
          content: {
            url: "https://via.placeholder.com/200x60/ffffff/333333?text=NEXUS+LAUNCH",
            alt: "Nexus Logo"
          },
          style: { padding: "20px", textAlign: "center", backgroundColor: "#111827" }
        },
        // Row 2: Hero Video Area
        {
          id: "hero-video",
          type: "video",
          content: {
            url: "https://example.com/video",
            thumbnailUrl: "https://images.unsplash.com/photo-1535223289827-42f1e9919769?w=1200&q=80",
            alt: "Launch Video"
          },
          style: { padding: "0", width: "100%" }
        },
        // Row 3: Countdown Timer
        {
          id: "launch-countdown",
          type: "countdown",
          content: {
            endTime: new Date(Date.now() + 864e5 * 3).toISOString()
            // 3 days from now
          },
          style: { padding: "30px 0", backgroundColor: "#111827", color: "#ffffff" }
        },
        // Row 4: Intro Text
        {
          id: "intro-text",
          type: "text",
          content: {
            text: '<h1 style="text-align: center; color: #111827; margin-bottom: 10px;">The Future is Here</h1><p style="text-align: center; color: #6b7280; font-size: 18px;">We have combined design, speed, and intelligence into one platform.</p>'
          },
          style: { padding: "40px 20px 20px 20px", backgroundColor: "#ffffff" }
        },
        // Row 5: 3-Column Features
        {
          id: "features-grid",
          type: "columns-3",
          content: {
            columns: [
              {
                id: "col-1",
                elements: [
                  {
                    id: "feat-1-img",
                    type: "image",
                    content: { url: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png", alt: "Speed" },
                    style: { width: "48px", margin: "0 auto 10px auto" }
                  },
                  {
                    id: "feat-1-text",
                    type: "text",
                    content: { text: '<h4 style="text-align: center; margin: 0;">Lightning Fast</h4><p style="text-align: center; font-size: 12px; color: #666;">Optimized for speed.</p>' },
                    style: { padding: "0 10px" }
                  }
                ]
              },
              {
                id: "col-2",
                elements: [
                  {
                    id: "feat-2-img",
                    type: "image",
                    content: { url: "https://cdn-icons-png.flaticon.com/512/3135/3135768.png", alt: "Secure" },
                    style: { width: "48px", margin: "0 auto 10px auto" }
                  },
                  {
                    id: "feat-2-text",
                    type: "text",
                    content: { text: '<h4 style="text-align: center; margin: 0;">Bank Grade</h4><p style="text-align: center; font-size: 12px; color: #666;">Security first design.</p>' },
                    style: { padding: "0 10px" }
                  }
                ]
              },
              {
                id: "col-3",
                elements: [
                  {
                    id: "feat-3-img",
                    type: "image",
                    content: { url: "https://cdn-icons-png.flaticon.com/512/3135/3135823.png", alt: "Global" },
                    style: { width: "48px", margin: "0 auto 10px auto" }
                  },
                  {
                    id: "feat-3-text",
                    type: "text",
                    content: { text: '<h4 style="text-align: center; margin: 0;">Global Scale</h4><p style="text-align: center; font-size: 12px; color: #666;">Deploy anywhere.</p>' },
                    style: { padding: "0 10px" }
                  }
                ]
              }
            ]
          },
          style: { padding: "20px", backgroundColor: "#f9fafb" }
        },
        // Spacer
        { id: "space-1", type: "spacer", content: {}, style: { height: "40px" } },
        // Row 6: HTML Block (Custom Badge)
        {
          id: "custom-html",
          type: "html",
          content: {
            html: '<div style="border: 2px dashed #6366f1; padding: 20px; text-align: center; border-radius: 8px; background: #eef2ff;"><span style="color: #4f46e5; font-weight: bold;">EARLY BIRD ACCESS</span></div>'
          },
          style: { padding: "0 40px" }
        },
        // Row 7: CTA Button
        {
          id: "main-cta",
          type: "button",
          content: { label: "Claim Your Spot Now", url: "https://example.com" },
          style: { padding: "40px", textAlign: "center" }
        },
        // Divider
        { id: "footer-div", type: "divider", content: {}, style: { padding: "20px 0", borderTopColor: "#e5e7eb" } },
        // Row 8: Social Links
        {
          id: "footer-social",
          type: "social",
          content: {
            socialLinks: [
              { network: "twitter", url: "#" },
              { network: "instagram", url: "#" },
              { network: "linkedin", url: "#" }
            ]
          },
          style: { padding: "0 0 20px 0" }
        }
      ]
    }
  },
  {
    id: "fashion-sale",
    name: "Summer Lookbook",
    data: {
      history: { past: [], future: [] },
      selectedElementId: null,
      canvasSettings: {
        width: 600,
        backgroundColor: "#fff1f2",
        fontFamily: "'Playfair Display', serif"
      },
      elements: [
        {
          id: "sale-header",
          type: "text",
          content: {
            text: '<h1 style="text-align: center; font-size: 42px; margin: 20px 0; color: #be123c;">SUMMER DROP</h1>'
          },
          style: { padding: "20px" }
        },
        {
          id: "sale-countdown",
          type: "countdown",
          content: {
            endTime: new Date(Date.now() + 864e5 * 1).toISOString()
          },
          style: { padding: "10px 0 30px 0" }
        },
        {
          id: "collection-columns",
          type: "columns",
          content: {
            columns: [
              {
                id: "c-1",
                elements: [
                  {
                    id: "p-1",
                    type: "product",
                    content: {
                      imageUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80",
                      text: "Floral Dress",
                      price: "89.00",
                      currency: "$",
                      label: "Shop",
                      url: "#"
                    },
                    style: { padding: "10px", backgroundColor: "#fff", borderRadius: "4px" }
                  }
                ]
              },
              {
                id: "c-2",
                elements: [
                  {
                    id: "p-2",
                    type: "product",
                    content: {
                      imageUrl: "https://images.unsplash.com/photo-1529139574466-a302c27e3844?w=600&q=80",
                      text: "Summer Hat",
                      price: "45.00",
                      currency: "$",
                      label: "Shop",
                      url: "#"
                    },
                    style: { padding: "10px", backgroundColor: "#fff", borderRadius: "4px" }
                  }
                ]
              }
            ]
          },
          style: { padding: "0 20px 20px 20px" }
        },
        {
          id: "free-shipping",
          type: "text",
          content: { text: '<p style="text-align: center; font-style: italic;">Free shipping on all orders over $100</p>' },
          style: { padding: "20px" }
        }
      ]
    }
  }
];
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  EmailEditor,
  SAMPLE_TEMPLATES,
  SignupFormBuilder,
  addElement,
  cn,
  findElement,
  generateHtml,
  loadState,
  moveElement,
  redo,
  removeElement,
  selectElement,
  setViewMode,
  undo,
  updateCanvasSettings,
  updateElement
});
//# sourceMappingURL=index.js.map