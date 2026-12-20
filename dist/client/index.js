window.__ModuleLoader__.load({id:"dsh-astra-persistent",factory:function(require){var module={exports:{}};var exports=module.exports;
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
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

// src/client/index.tsx
var client_exports = {};
__export(client_exports, {
  AstraContextRing: () => AstraContextRing,
  AstraCosmicSlider: () => AstraCosmicSlider,
  AstraModelEffortSeat: () => AstraModelEffortSeat,
  PersistentClientStore: () => PersistentClientStore,
  PersistentSettingsSection: () => PersistentSettingsSection,
  PersistentStatusDock: () => PersistentStatusDock,
  PersistentTogglePill: () => PersistentTogglePill,
  ULTRA_STOP_ID: () => ULTRA_STOP_ID,
  apply: () => apply,
  createSessionContextBridge: () => createSessionContextBridge,
  createSessionModelBridge: () => createSessionModelBridge,
  formatCompactEffortLabel: () => formatCompactEffortLabel,
  formatCompactTokens: () => formatCompactTokens,
  formatEffortLabel: () => formatEffortLabel,
  inferMainstreamEfforts: () => inferMainstreamEfforts,
  inject: () => inject,
  resolveUltraEffortId: () => resolveUltraEffortId
});
module.exports = __toCommonJS(client_exports);
var React = __toESM(require("react"), 1);

// src/auto-reasoning/client-source.js
function createClientPlugin(React2, policy, ui) {
  const { LEVELS: LEVELS2, LABELS: LABELS2, levelsFromEfforts: levelsFromEfforts2, commonLevels: commonLevels2, compatiblePresets: compatiblePresets2, identifyPreset: identifyPreset2, modelPresets: modelPresets2, identifyModelPreset: identifyModelPreset2, presetOps: presetOps2, automaticModel: automaticModel2, automaticOps: automaticOps2, automaticPresetOps: automaticPresetOps2, strengthSelection: strengthSelection2, strengthOps: strengthOps2, upstreamOps: upstreamOps2, upstreamRemoteContribution: upstreamRemoteContribution2 } = policy;
  const { Button, Switch, Menu, IconChevronDownOutlineRegular } = ui;
  const h = React2.createElement;
  const css = `
  .dar {
    --dar-rule:var(--dsw-alias-border-l2);
    --dar-subtle:var(--dsw-alias-label-secondary);
    --dar-surface:var(--dsw-alias-bg-module-platform);
    --dar-focus:var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));
    container:dar-layout / inline-size;
    display:grid; gap:20px; width:100%; max-width:960px; min-width:0;
    color:var(--dsw-alias-label-primary); font:inherit;
  }
  .dar [hidden] { display:none !important; }
  .dar-visually-hidden { position:absolute; width:1px; height:1px; padding:0; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
  .dar-title { margin:0; font-size:20px; font-weight:600; line-height:28px; }
  .dar-intro { margin:4px 0 0; color:var(--dar-subtle); font-size:13px; line-height:20px; }
  .dar-settings { display:grid; }
  .dar-row { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:6px 16px; padding:11px 0; border-bottom:1px solid var(--dar-rule); }
  .dar-row:last-child { border-bottom:none; }
  .dar-row-copy { flex:1 1 160px; min-width:0; }
  .dar-row-title { font-size:13px; font-weight:500; line-height:20px; }
  .dar-description { margin:2px 0 0; color:var(--dar-subtle); font-size:12px; line-height:18px; }
  .dar-selector { gap:8px; min-width:0; max-width:100%; background:var(--dar-surface); font-family:inherit; }
  .dar-selector-label { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .dar-chevron { flex:none; }
  .dar-section, .dar-providers { display:grid; gap:12px; min-width:0; }
  .dar-section-head, .dar-provider-head { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px 16px; }
  .dar-section-title, .dar-provider-name { margin:0; font-size:14px; font-weight:600; line-height:22px; overflow-wrap:anywhere; }
  .dar-actions { display:flex; align-items:center; flex-wrap:wrap; gap:8px; }
  .dar-actions > button { max-width:100%; }
  .dar-card { min-width:0; border:1px solid var(--dsw-alias-settings-card-stroke,var(--dar-rule)); border-radius:var(--dsw-radius-xl,12px); background:var(--dsw-alias-settings-card-fill); }
  .dar-provider-head { padding:12px 14px; }
  .dar-provider-identity { flex:1 1 145px; min-width:0; }
  .dar-provider-id, .dar-model-id { display:block; overflow-wrap:anywhere; }
  .dar-provider-default { display:flex; flex-wrap:wrap; align-items:center; gap:4px 8px; min-width:0; }
  .dar-provider-note { padding:0 14px 12px; }
  .dar-model { min-width:0; border-top:1px solid var(--dar-rule); }
  .dar-model-summary { display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:center; gap:6px 12px; padding:10px 14px; list-style:none; cursor:pointer; }
  .dar-model-summary::-webkit-details-marker { display:none; }
  .dar-model-summary:hover, .dar-model[open] > .dar-model-summary { background:var(--dar-surface); }
  .dar-model:last-child:not([open]) > .dar-model-summary { border-radius:0 0 var(--dsw-radius-xl,12px) var(--dsw-radius-xl,12px); }
  .dar-model-name { display:block; font-size:13px; font-weight:500; line-height:20px; overflow-wrap:anywhere; }
  .dar-model-summary > .dar-levels, .dar-model-summary > .dar-model-state { grid-column:1/-1; grid-row:2; }
  .dar-model-disclosure { display:flex; align-items:center; gap:6px; grid-column:2; grid-row:1; color:var(--dar-subtle); font-size:12px; }
  .dar-model-disclosure svg { width:14px; height:14px; transform:rotate(-90deg); }
  .dar-model[open] > .dar-model-summary .dar-model-disclosure svg { transform:none; }
  .dar-levels { display:flex; flex-wrap:wrap; align-items:center; gap:4px; }
  .dar-level { padding:0 6px; border:1px solid var(--dar-rule); border-radius:var(--dsw-radius-xs,4px); color:var(--dar-subtle); font-size:11px; line-height:18px; }
  .dar-meta { margin:0; color:var(--dar-subtle); font-size:12px; line-height:18px; overflow-wrap:anywhere; }
  .dar-editor { display:grid; align-items:start; gap:14px; padding:14px; border-top:1px solid var(--dar-rule); }
  .dar-editor-note { grid-column:1/-1; }
  .dar-strengths, .dar-template { min-width:0; margin:0; padding:0; border:0; }
  .dar-strengths { border-bottom:1px solid var(--dar-rule); padding-bottom:14px; }
  .dar-strengths legend { padding:0; margin-bottom:9px; font-size:13px; font-weight:600; }
  .dar-strength-note { margin-bottom:8px; }
  .dar-strengths .dar-actions { margin-top:10px; }
  .dar-checks { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:8px; }
  .dar-check { display:inline-flex; align-items:center; gap:5px; padding:3px 7px; border:1px solid var(--dar-rule); border-radius:var(--dsw-radius-sm,6px); cursor:pointer; font-size:12px; line-height:20px; }
  .dar-check:has(input:checked) { background:var(--dar-surface); }
  .dar-check:has(input:disabled) { opacity:.55; cursor:default; }
  .dar-check input { width:13px; height:13px; margin:0; accent-color:var(--dsw-alias-state-business-primary); cursor:inherit; }
  .dar-sources { container:dar-sources / inline-size; min-width:0; }
  .dar-tabs { display:flex; flex-wrap:wrap; column-gap:12px; border-bottom:1px solid var(--dar-rule); }
  .dar-tab { min-height:32px; max-width:100%; margin-bottom:-1px; padding:4px 3px; border:0; border-bottom:2px solid transparent; background:none; color:var(--dar-subtle); font:inherit; font-size:12px; cursor:pointer; }
  .dar-tab[aria-selected=true] { border-bottom-color:var(--dsw-alias-state-business-primary); color:var(--dsw-alias-label-primary); font-weight:600; }
  .dar-panel { padding-top:10px; }
  .dar-template { display:grid; gap:10px; }
  .dar-template .dar-row { padding:0; border:0; }
  .dar-filters { display:grid; align-items:start; gap:6px; min-width:0; }
  .dar-template-search { box-sizing:border-box; width:100%; min-width:0; min-height:32px; padding:6px 8px; border:1px solid var(--dar-rule); border-radius:var(--dsw-radius-sm,6px); background:var(--dar-surface); color:inherit; font:inherit; font-size:13px; }
  .dar-preview { display:grid; gap:4px; padding:8px 10px; border-radius:var(--dsw-radius-sm,6px); background:var(--dar-surface); }
  .dar-template-footer { display:flex; flex-wrap:wrap; align-items:center; gap:6px 12px; }
  .dar-model-summary:focus-visible, .dar-tab:focus-visible, .dar-template-search:focus-visible, .dar-check input:focus-visible { outline:2px solid var(--dar-focus); outline-offset:1px; }
  .dar-model-summary:focus-visible { position:relative; outline-offset:-2px; }
  .dar-status { margin:0; padding:8px 10px; background:var(--dar-surface); color:var(--dsw-alias-state-success-primary); border-radius:var(--dsw-radius-sm,6px); font-size:12px; line-height:18px; }
  .dar-error { color:var(--dsw-alias-state-error-primary); }
  .dar-empty { display:grid; gap:4px; padding:14px 16px; border-radius:var(--dsw-radius-lg,8px); background:var(--dar-surface); }
  @container dar-layout (min-width:560px) {
    .dar-model-summary { grid-template-columns:minmax(0,1fr) minmax(0,220px) auto; }
    .dar-model-summary > .dar-levels, .dar-model-summary > .dar-model-state { grid-column:2; grid-row:1; }
    .dar-model-disclosure { grid-column:3; }
  }
  @container dar-layout (min-width:720px) {
    .dar-editor { grid-template-columns:minmax(180px,0.85fr) minmax(0,1.7fr); }
    .dar-strengths { align-self:stretch; padding:0 14px 0 0; border-bottom:0; border-right:1px solid var(--dar-rule); }
  }
  @container dar-sources (min-width:350px) {
    .dar-filters { grid-template-columns:minmax(0,1fr) minmax(96px,auto); }
  }
  `;
  function ChoiceMenu({ label, value, options, placeholder, onChange, disabled }) {
    const [open, setOpen] = React2.useState(false);
    const trigger = React2.useRef(null);
    const restoreFocus = React2.useRef(false);
    React2.useEffect(() => {
      if (disabled) setOpen(false);
    }, [disabled]);
    React2.useEffect(() => {
      if (!disabled && restoreFocus.current) {
        restoreFocus.current = false;
        if (document.activeElement === document.body || document.activeElement === trigger.current) trigger.current?.focus({ preventScroll: true });
      }
    }, [disabled, open]);
    const selected = options.findIndex((option) => option.value === value);
    const current = options[selected]?.label ?? placeholder ?? value;
    return h(Menu, {
      open: open && !disabled,
      onClose: () => setOpen(false),
      items: options.map((option, index) => ({ id: String(index), label: option.label })),
      selectedId: selected < 0 ? void 0 : String(selected),
      onSelect: (id) => {
        const option = options[Number(id)];
        if (option && !disabled) {
          restoreFocus.current = true;
          setOpen(false);
          onChange(option.value);
        }
      },
      // Anchor to the actual control for the CSS-positioned menus in DSH 0.2.2.
      // The public ref also keeps older portal menus aligned with the trigger.
      align: "end",
      portal: true,
      anchorRef: trigger,
      minWidthFromAnchor: true,
      autoFocus: true,
      anchor: h(Button, {
        ref: trigger,
        type: "button",
        variant: "ghost",
        className: "dar-selector",
        disabled,
        "aria-label": label + "\uFF1A" + current,
        "aria-haspopup": "menu",
        "aria-expanded": open && !disabled,
        onClick: () => setOpen((previous) => !previous)
      }, h("span", { className: "dar-selector-label" }, current), h(IconChevronDownOutlineRegular, { className: "dar-chevron" }))
    });
  }
  function SettingRow({ title, description, children }) {
    return h(
      "div",
      { className: "dar-row" },
      h("div", { className: "dar-row-copy" }, h("div", { className: "dar-row-title" }, title), description ? h("p", { className: "dar-description" }, description) : null),
      children
    );
  }
  function LevelPills({ levels, label }) {
    return h(
      "span",
      { className: "dar-levels", role: "group", "aria-label": label + "\uFF1A" + levels.map((level) => LABELS2[level] || level).join("\u3001") },
      ...levels.map((level) => h("span", { key: level, className: "dar-level" }, LABELS2[level] || level))
    );
  }
  function TemplatePreview({ preset }) {
    return h(
      "div",
      { className: "dar-preview", role: "status" },
      h(LevelPills, { levels: levelsFromEfforts2(preset.efforts), label: "\u6A21\u677F\u6863\u4F4D" }),
      h("p", { className: "dar-meta" }, preset.description)
    );
  }
  function CapabilitySources({ panes }) {
    const prefix = React2.useId();
    const [active, setActive] = React2.useState(0);
    function navigate(event, index) {
      const end = panes.length - 1;
      const next = { ArrowLeft: index === 0 ? end : index - 1, ArrowRight: index === end ? 0 : index + 1, Home: 0, End: end }[event.key];
      if (typeof next !== "number") return;
      event.preventDefault();
      setActive(next);
      event.currentTarget.parentElement.children[next]?.focus();
    }
    return h(
      "div",
      { className: "dar-sources" },
      h("div", { className: "dar-tabs", role: "tablist", "aria-label": "\u63A8\u7406\u80FD\u529B\u6765\u6E90" }, ...panes.map(({ label }, index) => h("button", {
        key: label,
        type: "button",
        className: "dar-tab",
        role: "tab",
        id: prefix + "-tab-" + index,
        "aria-controls": prefix + "-panel-" + index,
        "aria-selected": active === index,
        tabIndex: active === index ? 0 : -1,
        onClick: () => setActive(index),
        onKeyDown: (event) => navigate(event, index)
      }, label))),
      ...panes.map(({ label, render }, index) => h("div", {
        key: label,
        className: "dar-panel",
        role: "tabpanel",
        id: prefix + "-panel-" + index,
        "aria-labelledby": prefix + "-tab-" + index,
        hidden: active !== index
      }, render(active !== index)))
    );
  }
  const searchKey = (value) => value.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  function ModelTemplatePicker({ modelId, protocolKey, entries, active, disabled, onApply }) {
    const recommended = entries.find(([, preset]) => preset.recommended);
    const [brand, setBrand] = React2.useState("");
    const [query, setQuery] = React2.useState("");
    const [selectedId, setSelectedId] = React2.useState(active || recommended?.[0] || "");
    React2.useEffect(() => {
      setBrand("");
      setQuery("");
      setSelectedId(active || recommended?.[0] || "");
    }, [modelId, protocolKey]);
    const brands = [...new Set(entries.map(([, preset]) => preset.brand))];
    const keywords = query.trim().split(/\s+/).map(searchKey).filter(Boolean);
    const visible = entries.filter(([, preset]) => {
      if (brand && preset.brand !== brand) return false;
      if (!keywords.length) return true;
      const fields = [preset.label, preset.modelId, preset.brand, ...preset.aliases].map(searchKey);
      return keywords.every((keyword) => fields.some((field) => field.includes(keyword)));
    });
    const selected = visible.find(([id]) => id === selectedId)?.[1];
    return h(
      "fieldset",
      { className: "dar-template", disabled },
      h("legend", { className: "dar-visually-hidden" }, "\u4E3B\u6D41\u6A21\u578B\u6A21\u677F"),
      h(
        "div",
        { className: "dar-filters" },
        h("input", { className: "dar-template-search", type: "search", value: query, disabled, placeholder: "\u641C\u7D22\u540D\u79F0\u3001\u578B\u53F7\u6216\u522B\u540D", "aria-label": modelId + " \u641C\u7D22\u4E3B\u6D41\u6A21\u578B\u6A21\u677F", onChange: (event) => setQuery(event.target.value) }),
        h(ChoiceMenu, { label: modelId + " \u6A21\u677F\u54C1\u724C", value: brand, options: [{ value: "", label: "\u5168\u90E8\u54C1\u724C" }, ...brands.map((value) => ({ value, label: value }))], disabled, onChange: setBrand })
      ),
      h(
        SettingRow,
        { title: "\u6A21\u578B\u6A21\u677F", description: visible.length + " \u4E2A\u6A21\u677F" },
        h(ChoiceMenu, { label: modelId + " \u4E3B\u6D41\u6A21\u578B\u6A21\u677F", value: selected ? selectedId : "", placeholder: "\u9009\u62E9\u6A21\u578B\u6A21\u677F", options: visible.map(([value, preset]) => ({ value, label: preset.label + (preset.recommended ? "\uFF08\u5339\u914D\u5F53\u524D\u6A21\u578B\uFF09" : "") })), disabled: disabled || !visible.length, onChange: setSelectedId })
      ),
      !visible.length ? h("p", { className: "dar-meta", role: "status" }, entries.length ? "\u6CA1\u6709\u5339\u914D\u7684\u6A21\u677F\uFF0C\u8BF7\u6E05\u7A7A\u641C\u7D22\u6216\u9009\u62E9\u5176\u4ED6\u54C1\u724C\u3002" : "\u5F53\u524D\u63A5\u53E3\u6CA1\u6709\u53EF\u7528\u7684\u4E3B\u6D41\u6A21\u578B\u6A21\u677F\u3002") : null,
      selected ? h(TemplatePreview, { preset: selected }) : null,
      h(
        "div",
        { className: "dar-template-footer" },
        h(Button, { type: "button", variant: "primary", size: "sm", disabled: disabled || !selected, onClick: () => onApply(selectedId, selected) }, "\u5E94\u7528\u6A21\u578B\u6A21\u677F"),
        active && selectedId === active && selected ? h("span", { className: "dar-meta" }, "\u5F53\u524D\u5DF2\u5E94\u7528") : null
      )
    );
  }
  function ProtocolTemplatePicker({ modelId, protocolKey, entries, active, recognition, disabled, onApply }) {
    const [selectedId, setSelectedId] = React2.useState(active);
    React2.useEffect(() => setSelectedId(active), [modelId, protocolKey, active]);
    const options = recognition ? [["auto", { ...recognition, label: "\u6309\u6A21\u578B\u81EA\u52A8\u5339\u914D", description: recognition.label }], ...entries] : entries;
    const selected = options.find(([id]) => id === selectedId)?.[1];
    return h(
      "fieldset",
      { className: "dar-template", disabled },
      h("legend", { className: "dar-visually-hidden" }, "\u63A5\u53E3\u901A\u7528\u6A21\u677F"),
      h(
        SettingRow,
        { title: "\u80FD\u529B\u6A21\u677F" },
        h(ChoiceMenu, { label: modelId + " \u80FD\u529B\u6A21\u677F", value: selectedId, placeholder: "\u9009\u62E9\u6A21\u677F", options: options.map(([value, preset]) => ({ value, label: preset.label })), disabled, onChange: setSelectedId })
      ),
      selected ? h(TemplatePreview, { preset: selected }) : h("p", { className: "dar-meta" }, "\u6309\u670D\u52A1\u5546\u5B9E\u9645\u652F\u6301\u7684\u534F\u8BAE\u548C\u6863\u4F4D\u9009\u62E9\u3002"),
      h("div", { className: "dar-actions" }, h(Button, { type: "button", variant: "primary", size: "sm", disabled: disabled || !selected, onClick: () => onApply(selectedId, selected) }, "\u5E94\u7528\u80FD\u529B\u6A21\u677F"))
    );
  }
  function StrengthPicker({ modelId, selection, disabled, recommended, note, onSave, onRestore }) {
    const signature = JSON.stringify(selection.selected);
    const [selected, setSelected] = React2.useState(selection.selected);
    React2.useEffect(() => {
      setSelected(JSON.parse(signature));
    }, [signature]);
    const dirty = Boolean(selection.automatic) || JSON.stringify(selected) !== signature;
    return h(
      "fieldset",
      { className: "dar-strengths", disabled },
      h("legend", null, "\u81EA\u9009\u53EF\u7528\u5F3A\u5EA6"),
      note ? h("p", { className: "dar-meta dar-strength-note" }, note) : null,
      selection.available.length ? h("div", { className: "dar-checks", role: "group", "aria-label": modelId + " \u53EF\u7528\u5F3A\u5EA6\u591A\u9009" }, ...selection.available.map((level) => h(
        "label",
        { className: "dar-check", key: level },
        h("input", {
          type: "checkbox",
          checked: selected.includes(level),
          disabled,
          "aria-label": modelId + " " + LABELS2[level],
          onChange: (event) => {
            const checked = event.target.checked;
            setSelected((previous) => LEVELS2.filter((value) => value === level ? checked : previous.includes(value)));
          }
        }),
        LABELS2[level]
      ))) : null,
      h("p", { className: "dar-meta" }, !selection.available.length ? "\u5E94\u7528\u6A21\u677F\u6216\u540C\u6B65\u4E0A\u6E38\u540E\u53EF\u9009\u6863\u4F4D\u3002" : !selected.length ? "\u8BF7\u81F3\u5C11\u52FE\u9009\u4E00\u4E2A\u6863\u4F4D\u3002" : selection.automatic ? "\u5F53\u524D\u662F\u6A21\u578B\u63A8\u8350\u6863\u4F4D\uFF0C\u4FDD\u5B58\u540E\u751F\u6548\u3002" : "\u52FE\u9009\u8981\u5728\u5BF9\u8BDD\u4E2D\u663E\u793A\u7684\u6863\u4F4D\u3002"),
      h(
        "div",
        { className: "dar-actions" },
        selection.available.length ? h(Button, { type: "button", variant: "primary", size: "sm", disabled: disabled || !selected.length || !dirty, onClick: () => onSave(selected) }, "\u4FDD\u5B58\u6240\u9009\u5F3A\u5EA6") : null,
        selection.available.length ? h(Button, { type: "button", variant: "outline", size: "sm", disabled: disabled || selected.length === selection.available.length, onClick: () => setSelected([...selection.available]) }, "\u5168\u9009") : null,
        recommended ? h(Button, { type: "button", variant: "ghost", size: "sm", disabled, onClick: async () => {
          if (await onRestore()) setSelected([...recommended]);
        } }, "\u6062\u590D\u6A21\u578B\u63A8\u8350") : null
      )
    );
  }
  function UpstreamPicker({ modelId, current, disabled, read, onApply }) {
    const [pending, setPending] = React2.useState(false);
    const [result, setResult] = React2.useState(null);
    const [selected, setSelected] = React2.useState([]);
    const [mode, setMode] = React2.useState("keep");
    const active = React2.useRef(true);
    React2.useEffect(() => {
      active.current = true;
      return () => {
        active.current = false;
      };
    }, []);
    const available = result?.status === "ready" ? levelsFromEfforts2(result.efforts) : [];
    const retained = available.filter((level) => current.includes(level));
    async function load() {
      if (pending || disabled || !read) return;
      setPending(true);
      setResult(null);
      setSelected([]);
      try {
        const value = await read();
        if (!active.current) return;
        setResult(value);
        const offered = value.status === "ready" ? levelsFromEfforts2(value.efforts) : [];
        const kept = offered.filter((level) => current.includes(level));
        setMode(kept.length ? "keep" : "all");
        setSelected(kept.length ? kept : offered);
      } catch {
        if (active.current) setResult({ status: "unavailable", message: "\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5 DSH \u8FDE\u63A5\u5E76\u786E\u8BA4\u63D2\u4EF6\u5DF2\u66F4\u65B0\uFF1B\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002" });
      } finally {
        if (active.current) setPending(false);
      }
    }
    return h(
      "fieldset",
      { className: "dar-template", disabled: disabled || pending },
      h("legend", { className: "dar-visually-hidden" }, "\u540C\u6B65\u4E0A\u6E38\u53EF\u7528\u63A8\u7406\u6863\u4F4D"),
      h("p", { className: "dar-meta" }, "\u67E5\u770B\u63A5\u5165\u670D\u52A1\u516C\u5E03\u7684\u6863\u4F4D\uFF0C\u52FE\u9009\u540E\u540C\u6B65\u3002"),
      h("div", { className: "dar-actions" }, h(Button, { type: "button", variant: "outline", size: "sm", disabled: disabled || pending || !read, onClick: load }, pending ? "\u6B63\u5728\u8BFB\u53D6\u4E0A\u6E38\u2026" : result ? "\u91CD\u65B0\u8BFB\u53D6\u4E0A\u6E38\u6863\u4F4D" : "\u8BFB\u53D6\u4E0A\u6E38\u6863\u4F4D")),
      result?.status === "unavailable" ? h("p", { className: "dar-meta", role: "status" }, result.message) : null,
      available.length ? h(
        React2.Fragment,
        null,
        h("p", { className: "dar-description", role: "status" }, result.efforts === false ? "\u4E0A\u6E38\u660E\u786E\u58F0\u660E\u6B64\u6A21\u578B\u4E0D\u63D0\u4F9B\u63A8\u7406\uFF0C\u53EA\u53EF\u9009\u62E9\u5173\u95ED\u3002" : "\u4E0A\u6E38\u53EF\u7528\u6863\u4F4D\uFF1A" + available.map((level) => LABELS2[level]).join("\u3001")),
        h(SettingRow, { title: "\u540C\u6B65\u65B9\u5F0F" }, h(ChoiceMenu, { label: modelId + " \u4E0A\u6E38\u6863\u4F4D\u540C\u6B65\u65B9\u5F0F", value: mode, options: [{ value: "keep", label: "\u4FDD\u7559\u5F53\u524D\u52FE\u9009" }, { value: "all", label: "\u91C7\u7528\u5168\u90E8\u4E0A\u6E38\u6863\u4F4D" }, { value: "custom", label: "\u81EA\u9009\u4E0A\u6E38\u6863\u4F4D" }], disabled: disabled || pending, onChange: (value) => {
          setMode(value);
          if (value !== "custom") setSelected(value === "all" ? [...available] : retained);
        } })),
        h("div", { className: "dar-checks", role: "group", "aria-label": modelId + " \u4E0A\u6E38\u53EF\u7528\u6863\u4F4D" }, ...available.map((level) => h(
          "label",
          { className: "dar-check", key: level },
          h("input", { type: "checkbox", checked: selected.includes(level), disabled: disabled || pending, "aria-label": modelId + " \u4E0A\u6E38 " + LABELS2[level], onChange: (event) => {
            const checked = event.target.checked;
            setMode("custom");
            setSelected((previous) => available.filter((value) => value === level ? checked : previous.includes(value)));
          } }),
          LABELS2[level]
        ))),
        h("p", { className: "dar-meta" }, selected.length ? "\u70B9\u51FB\u540C\u6B65\u540E\u66FF\u6362\u5F53\u524D\u6A21\u578B\u7684\u53EF\u7528\u6863\u4F4D\uFF1B\u5176\u4ED6\u6A21\u578B\u548C\u8FDE\u63A5\u8BBE\u7F6E\u4F1A\u4FDD\u7559\u3002" : "\u5F53\u524D\u6CA1\u6709\u52FE\u9009\u53EF\u7528\u6863\u4F4D\uFF0C\u8BF7\u81F3\u5C11\u9009\u62E9\u4E00\u4E2A\u3002"),
        h("div", { className: "dar-actions" }, h(Button, { type: "button", variant: "primary", size: "sm", disabled: disabled || pending || !selected.length, onClick: () => onApply(result, selected) }, "\u540C\u6B65\u6240\u9009\u6863\u4F4D"))
      ) : null
    );
  }
  function Page({ mirror, write, reload, readUpstream }) {
    const store = React2.useMemo(() => ({ subscribe: (listener) => mirror.subscribe(listener), getSnapshot: () => mirror.getSnapshot() }), [mirror]);
    const snapshot = React2.useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
    const [pending, setPending] = React2.useState(false);
    const saving = React2.useRef(false);
    const [notice, setNotice] = React2.useState("");
    const [error, setError] = React2.useState("");
    React2.useEffect(() => {
      let active = true;
      Promise.resolve().then(() => mirror.ensure()).catch((failure2) => {
        if (active) setError(failure2?.message || "\u914D\u7F6E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u70B9\u51FB\u5237\u65B0\u91CD\u8BD5\u3002");
      });
      return () => {
        active = false;
      };
    }, [mirror]);
    const namespaces = snapshot.view?.namespaces ?? [];
    const own = namespaces.find((row) => row.ns === "auto-reasoning") ?? namespaces.find((row) => {
      const schema = JSON.stringify(row.schema ?? {});
      return schema.includes('"defaultEffort"') && schema.includes('"followProvider"');
    });
    const enabled = own?.value?.enabled ?? true;
    const adapters = namespaces.filter((row) => row.value?.providers && JSON.stringify(row.schema ?? {}).includes('"reasoningEfforts"'));
    const editable = snapshot.view?.writable === true && !pending;
    const levelOptions = (levels) => levels.map((level) => ({ value: level, label: LABELS2[level] || level }));
    const providerOption = { value: "", label: "\u8DDF\u968F\u670D\u52A1\u5546\u9ED8\u8BA4" };
    async function saveMany(edits, success = "\u5DF2\u4FDD\u5B58") {
      if (saving.current) return false;
      saving.current = true;
      setPending(true);
      setError("");
      setNotice("");
      try {
        for (const { row, ops } of edits) {
          await write(row.ns, ops, row.revision);
        }
        setNotice(success);
        return true;
      } catch (failure2) {
        setError(failure2?.message || "\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002");
        return false;
      } finally {
        saving.current = false;
        setPending(false);
      }
    }
    function save(row, ops) {
      return saveMany([{ row, ops }]);
    }
    function configureAutomatically() {
      const edits = adapters.flatMap((row) => {
        const ops = Object.entries(row.value.providers).flatMap(([route, profile]) => {
          const follow = own?.value?.followProvider?.includes(JSON.stringify([row.ns, route]));
          return automaticOps2(route, profile, follow ? "provider" : own?.value?.defaultEffort ?? "medium");
        });
        return ops.length ? [{ row, ops }] : [];
      });
      if (edits.length) void saveMany(edits, "\u5DF2\u6309\u6A21\u578B\u81EA\u52A8\u914D\u7F6E\uFF1B\u5DF2\u6709\u80FD\u529B\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002");
      else {
        setError("");
        setNotice("\u5DF2\u8BC6\u522B\u7684\u6A21\u578B\u5DF2\u6709\u914D\u7F6E\uFF1B\u672A\u5339\u914D\u7684\u6A21\u578B\u53EF\u624B\u52A8\u9009\u62E9\u80FD\u529B\u6A21\u677F\u3002");
      }
    }
    function providerCard(row, route, profile) {
      if (!profile || typeof profile !== "object") return null;
      const models = Array.isArray(profile.models) ? profile.models : [];
      const common = commonLevels2([], route, profile);
      const current = profile.reasoning ?? "";
      const routeName = profile.displayName || route;
      const protocol = profile.api;
      const protocolKey = JSON.stringify([protocol, profile.baseURL]);
      const templates = compatiblePresets2(protocol);
      const preferenceKey = JSON.stringify([row.ns, route]);
      const followsProvider = own?.value?.followProvider?.includes(preferenceKey);
      const preferred = followsProvider ? "provider" : own?.value?.defaultEffort ?? "medium";
      return h(
        "section",
        { className: "dar-card", key: row.ns + ":" + route },
        h(
          "div",
          { className: "dar-provider-head" },
          h(
            "div",
            { className: "dar-provider-identity" },
            h("h4", { className: "dar-provider-name" }, routeName),
            routeName !== route ? h("span", { className: "dar-meta dar-provider-id" }, route) : null
          ),
          models.length ? h(
            "div",
            { className: "dar-provider-default" },
            h("span", { className: "dar-meta" }, "\u9ED8\u8BA4\u5F3A\u5EA6"),
            h(ChoiceMenu, {
              label: routeName + " \u9ED8\u8BA4\u5F3A\u5EA6",
              value: current,
              placeholder: current ? "\u5F53\u524D\u6863\u4F4D\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9" : void 0,
              options: [providerOption, ...levelOptions(common)],
              disabled: !editable,
              onChange: (value) => {
                const ops = [value ? { op: "set", path: ["providers", route, "reasoning"], value } : { op: "unset", path: ["providers", route, "reasoning"] }];
                if (own) {
                  const previous = own.value.followProvider ?? [];
                  const keys = value ? previous.filter((item) => item !== preferenceKey) : [.../* @__PURE__ */ new Set([...previous, preferenceKey])];
                  const preference = { row: own, ops: [{ op: "set", path: ["followProvider"], value: keys }] };
                  void saveMany(!value ? [preference, { row, ops }] : [{ row, ops }, preference]);
                } else void save(row, ops);
              }
            })
          ) : null
        ),
        !models.length ? h("p", { className: "dar-meta dar-provider-note" }, "\u4F7F\u7528\u5185\u7F6E\u6A21\u578B\u76EE\u5F55\uFF0C\u53EF\u5728\u5BF9\u8BDD\u4E2D\u9009\u62E9\u63A8\u7406\u5F3A\u5EA6\u3002") : null,
        models.length > 0 && common.length === 0 ? h("p", { className: "dar-meta dar-provider-note" }, "\u5F53\u524D\u6CA1\u6709\u5171\u540C\u6863\u4F4D\uFF0C\u53EF\u5728\u5BF9\u8BDD\u4E2D\u4E3A\u5404\u6A21\u578B\u5206\u522B\u9009\u62E9\u3002") : null,
        models.length ? h("div", { className: "dar-models" }, ...models.map((entry, index) => {
          const model = typeof entry === "string" ? { id: entry } : entry;
          if (!model || typeof model !== "object") return null;
          const offered = levelsFromEfforts2(model.reasoningEfforts);
          const name = model.name || model.id;
          const named = modelPresets2(profile, model);
          const selectedPreset = identifyPreset2(profile, model);
          const recognition = automaticModel2([], route, profile, { id: model.id });
          const note = model.reasoningEfforts === false ? "\u5DF2\u5173\u95ED\u63A8\u7406\uFF0C\u81EA\u52A8\u914D\u7F6E\u4F1A\u4FDD\u7559" : !offered.length ? recognition?.label ?? "\u672A\u5339\u914D\u6A21\u578B\u89C4\u5219" : "";
          return h(
            "details",
            { className: "dar-model", key: model.id + ":" + index },
            h(
              "summary",
              { className: "dar-model-summary" },
              h(
                "span",
                null,
                h("span", { className: "dar-model-name" }, name),
                name !== model.id ? h("span", { className: "dar-meta dar-model-id" }, model.id) : null
              ),
              offered.length ? h(LevelPills, { levels: offered, label: "\u53EF\u7528\u5F3A\u5EA6" }) : h("span", { className: "dar-meta dar-model-state" }, recognition ? "\u5F85\u81EA\u52A8\u914D\u7F6E\u63A8\u7406\u80FD\u529B" : "\u5C1A\u672A\u8BC6\u522B\u63A8\u7406\u80FD\u529B"),
              h("span", { className: "dar-model-disclosure" }, "\u8C03\u6574\u6A21\u578B\u80FD\u529B", h(IconChevronDownOutlineRegular, { "aria-hidden": true }))
            ),
            h(
              "div",
              { className: "dar-editor" },
              h(StrengthPicker, {
                modelId: model.id,
                selection: strengthSelection2(profile, model),
                disabled: !editable,
                note,
                recommended: recognition ? levelsFromEfforts2(recognition.efforts) : void 0,
                onSave: (selected) => {
                  try {
                    const ops = strengthOps2(route, profile, index, selected, preferred);
                    void saveMany([{ row, ops }], "\u5DF2\u4FDD\u5B58\u6240\u9009\u5F3A\u5EA6\uFF1B\u81EA\u52A8\u914D\u7F6E\u4F1A\u4FDD\u7559\u4F60\u7684\u9009\u62E9\u3002");
                  } catch (failure2) {
                    setError(failure2?.message || "\u5F3A\u5EA6\u65E0\u6CD5\u4FDD\u5B58\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002");
                  }
                },
                onRestore: () => {
                  try {
                    return saveMany([{ row, ops: automaticPresetOps2(route, profile, index, preferred) }], "\u5DF2\u6062\u590D\u6A21\u578B\u63A8\u8350\u5F3A\u5EA6\u3002");
                  } catch (failure2) {
                    setError(failure2?.message || "\u63A8\u8350\u5F3A\u5EA6\u65E0\u6CD5\u6062\u590D\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002");
                    return false;
                  }
                }
              }),
              h(CapabilitySources, { panes: [
                { label: "\u4E3B\u6D41\u6A21\u578B\u6A21\u677F", render: (inactive) => h(ModelTemplatePicker, {
                  modelId: model.id,
                  protocolKey,
                  entries: named,
                  active: identifyModelPreset2(profile, model),
                  disabled: !editable || inactive,
                  onApply: (id, preset) => {
                    try {
                      const ops = presetOps2(route, profile, index, id, preferred);
                      void saveMany([{ row, ops }], "\u5DF2\u5E94\u7528 " + preset.label + " \u6A21\u677F\uFF1B\u53EF\u7EE7\u7EED\u52FE\u9009\u9700\u8981\u7684\u5F3A\u5EA6\u3002");
                    } catch (failure2) {
                      setError(failure2?.message || "\u6A21\u578B\u6A21\u677F\u65E0\u6CD5\u5E94\u7528\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002");
                    }
                  }
                }) },
                { label: "\u63A5\u53E3\u901A\u7528\u6A21\u677F", render: (inactive) => h(ProtocolTemplatePicker, {
                  modelId: model.id,
                  protocolKey,
                  entries: templates,
                  active: selectedPreset,
                  recognition,
                  disabled: !editable || inactive,
                  onApply: (id, preset) => {
                    try {
                      const ops = id === "auto" ? automaticPresetOps2(route, profile, index, preferred) : presetOps2(route, profile, index, id, preferred);
                      void saveMany([{ row, ops }], "\u5DF2\u5E94\u7528 " + preset.label + "\uFF1B\u53EF\u7EE7\u7EED\u52FE\u9009\u9700\u8981\u7684\u5F3A\u5EA6\u3002");
                    } catch (failure2) {
                      setError(failure2?.message || "\u6A21\u677F\u65E0\u6CD5\u5E94\u7528\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002");
                    }
                  }
                }) },
                { label: "\u540C\u6B65\u4E0A\u6E38", render: (inactive) => h(UpstreamPicker, {
                  key: JSON.stringify([row.ns, route, model.id, row.revision]),
                  modelId: model.id,
                  current: offered,
                  disabled: !editable || inactive,
                  read: readUpstream ? () => readUpstream(row.ns, route, model.id, row.revision) : void 0,
                  onApply: (advertised, selected) => {
                    try {
                      const ops = upstreamOps2(route, profile, index, advertised, selected, preferred);
                      void saveMany([{ row, ops }], "\u5DF2\u540C\u6B65\u4E0A\u6E38\u6240\u9009\u6863\u4F4D\uFF1B\u81EA\u52A8\u914D\u7F6E\u4F1A\u4FDD\u7559\u4F60\u7684\u9009\u62E9\u3002");
                    } catch (failure2) {
                      setError(failure2?.message || "\u4E0A\u6E38\u6863\u4F4D\u65E0\u6CD5\u4FDD\u5B58\uFF0C\u8BF7\u91CD\u65B0\u8BFB\u53D6\u540E\u91CD\u8BD5\u3002");
                    }
                  }
                }) }
              ] }),
              !protocol ? h("p", { className: "dar-meta dar-editor-note" }, "\u5E94\u7528\u6A21\u677F\u65F6\u4F1A\u4E00\u5E76\u8BBE\u7F6E\u4F9B\u5E94\u5546\u7684\u63A5\u53E3\u534F\u8BAE\u3002") : null
            )
          );
        })) : null
      );
    }
    const failure = error || snapshot.error;
    const loading = snapshot.status === "loading" || snapshot.status === "idle";
    return h(
      "div",
      { className: "dar" },
      h(
        "div",
        null,
        h("h2", { className: "dar-title" }, "\u63A8\u7406\u5F3A\u5EA6"),
        h("p", { className: "dar-intro" }, "\u8BBE\u7F6E\u9ED8\u8BA4\u5F3A\u5EA6\uFF0C\u4EE5\u53CA\u6BCF\u4E2A\u6A21\u578B\u5728\u5BF9\u8BDD\u4E2D\u53EF\u9009\u7684\u6863\u4F4D\u3002")
      ),
      own ? h(
        "div",
        { className: "dar-settings" },
        h(
          SettingRow,
          { title: "\u81EA\u52A8\u914D\u7F6E\u63A8\u7406\u80FD\u529B", description: "\u63A5\u5165\u6A21\u578B\u6216\u4FEE\u6539\u8FDE\u63A5\u540E\uFF0C\u6309\u6A21\u578B\u76EE\u5F55\u3001\u7CFB\u5217\u548C\u63A5\u53E3\u534F\u8BAE\u8865\u9F50\u80FD\u529B\uFF1B\u4FDD\u7559\u5DF2\u6709\u914D\u7F6E\u3002" },
          h(Switch, { checked: enabled, disabled: !editable, label: "\u81EA\u52A8\u914D\u7F6E\u63A8\u7406\u80FD\u529B", onChange: (checked) => {
            void save(own, [{ op: "set", path: ["enabled"], value: checked }]);
          } })
        ),
        h(
          SettingRow,
          { title: "\u65B0\u63A5\u5165\u6A21\u578B\u7684\u9ED8\u8BA4\u5F3A\u5EA6", description: "\u6240\u9009\u6863\u4F4D\u4E0D\u53EF\u7528\u65F6\uFF0C\u4F7F\u7528\u6700\u63A5\u8FD1\u7684\u53EF\u7528\u6863\u4F4D\u3002" },
          h(ChoiceMenu, {
            label: "\u65B0\u63A5\u5165\u6A21\u578B\u7684\u9ED8\u8BA4\u5F3A\u5EA6",
            value: own.value.defaultEffort ?? "medium",
            options: [{ value: "provider", label: "\u8DDF\u968F\u670D\u52A1\u5546\u9ED8\u8BA4" }, ...levelOptions(LEVELS2)],
            disabled: !editable,
            onChange: (value) => {
              void save(own, [{ op: "set", path: ["defaultEffort"], value }]);
            }
          })
        )
      ) : null,
      h(
        "section",
        { className: "dar-section" },
        h(
          "div",
          { className: "dar-section-head" },
          h("h3", { className: "dar-section-title" }, "\u5DF2\u8FDE\u63A5\u7684\u6A21\u578B"),
          h(
            "div",
            { className: "dar-actions" },
            h(Button, { type: "button", variant: "outline", size: "sm", disabled: !editable || !adapters.length, onClick: configureAutomatically }, "\u6309\u6A21\u578B\u81EA\u52A8\u914D\u7F6E"),
            h(Button, { type: "button", variant: "ghost", size: "sm", disabled: pending, onClick: async () => {
              setError("");
              try {
                await reload();
                setNotice("\u5DF2\u5237\u65B0");
              } catch {
                setError("\u5237\u65B0\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u4E0E\u672C\u673A DSH \u7684\u8FDE\u63A5\u3002");
              }
            } }, "\u5237\u65B0")
          )
        ),
        failure || notice || loading ? h("p", { className: failure ? "dar-status dar-error" : loading ? "dar-meta" : "dar-status", role: failure ? "alert" : "status", "aria-live": "polite" }, failure || notice || "\u6B63\u5728\u8BFB\u53D6\u914D\u7F6E\u2026") : null,
        h("div", { className: "dar-providers" }, ...adapters.flatMap((row) => Object.entries(row.value.providers).map(([route, profile]) => providerCard(row, route, profile)))),
        snapshot.status === "ready" && adapters.every((row) => !Object.keys(row.value.providers).length) ? h("div", { className: "dar-empty" }, h("div", { className: "dar-row-title" }, "\u5148\u8FDE\u63A5\u4E00\u4E2A\u6A21\u578B"), h("p", { className: "dar-meta" }, "\u5728\u201C\u6A21\u578B\u201D\u8BBE\u7F6E\u4E2D\u8FDE\u63A5\u63A5\u53E3\u5E76\u4FDD\u5B58\u6A21\u578B\u540E\uFF0C\u8FD9\u91CC\u4F1A\u663E\u793A\u53EF\u8C03\u6574\u7684\u63A8\u7406\u9009\u9879\u3002")) : null
      )
    );
  }
  return {
    name: "auto-reasoning-settings",
    inject: ["slots", "configForms", "remote", "remote.settings"],
    apply(ctx) {
      const mirror = ctx.configForms.describe();
      const upstreamReady = Promise.resolve().then(() => typeof ctx.remote.$mount === "function" ? ctx.remote.$mount(upstreamRemoteContribution2()).then(() => true) : false).catch(() => false);
      const readUpstream = async (ns, route, modelId, revision) => {
        if (!await upstreamReady) return { status: "unavailable", message: "\u5F53\u524D DSH \u5BA2\u6237\u7AEF\u6682\u4E0D\u652F\u6301\u4E0A\u6E38\u540C\u6B65\u63A5\u53E3\uFF0C\u8BF7\u66F4\u65B0 DSH \u540E\u91CD\u8BD5\uFF1B\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002" };
        const response = await ctx.remote.autoReasoningUpstream.read(ns, route, modelId, revision);
        if (!response.ok) return { status: "unavailable", message: "\u8BFB\u53D6\u4E0A\u6E38\u6863\u4F4D\u5931\u8D25\uFF0C\u8BF7\u5237\u65B0\u8BBE\u7F6E\u6216\u91CD\u542F DSH \u540E\u91CD\u8BD5\uFF1B\u5F53\u524D\u914D\u7F6E\u5DF2\u4FDD\u7559\u3002" };
        return response.value;
      };
      const write = async (ns, ops, revision) => {
        const response = await ctx.remote.settings.mutate(ns, ops, revision);
        if (!response.ok) {
          if (response.error?.code === "settings/conflict") {
            try {
              await reload();
            } catch {
            }
            throw new Error("\u914D\u7F6E\u521A\u521A\u53D1\u751F\u53D8\u5316\uFF0C\u5DF2\u5C1D\u8BD5\u5237\u65B0\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u3002");
          }
          throw new Error(response.error?.message || "\u4FDD\u5B58\u5931\u8D25");
        }
        mirror.acceptView(response.value);
      };
      const reload = async () => {
        const response = await ctx.remote.settings.describe();
        if (!response.ok) throw new Error("\u8BFB\u53D6\u5931\u8D25");
        for (const row of response.value.namespaces) mirror.acceptView(row);
      };
      ctx.effect(() => {
        const style = document.createElement("style");
        style.dataset.plugin = "dsh-auto-reasoning";
        style.textContent = css;
        document.head.append(style);
        return () => style.remove();
      });
      ctx.slots.inject("settings.section", () => ctx.slots.register({ name: "settings.section", id: "reasoning", order: 15, label: () => "\u63A8\u7406\u5F3A\u5EA6", inject: () => ({ mirror, write, reload, readUpstream }) }, Page));
    },
    Page
  };
}

// src/auto-reasoning/policy.js
var policy_exports = {};
__export(policy_exports, {
  LABELS: () => LABELS,
  LEVELS: () => LEVELS,
  PRESETS: () => PRESETS,
  REASONING_COMPAT_KEYS: () => REASONING_COMPAT_KEYS,
  assembleProviders: () => assembleProviders,
  automaticModel: () => automaticModel,
  automaticOps: () => automaticOps,
  automaticPresetOps: () => automaticPresetOps,
  canonicalProvider: () => canonicalProvider,
  capabilities: () => capabilities,
  catalogEfforts: () => catalogEfforts,
  chooseDefault: () => chooseDefault,
  commonLevels: () => commonLevels,
  compatiblePresets: () => compatiblePresets,
  findCatalogModel: () => findCatalogModel,
  identifyModelPreset: () => identifyModelPreset,
  identifyPreset: () => identifyPreset,
  levelsFromEfforts: () => levelsFromEfforts,
  mergeConfig: () => mergeConfig,
  modelPresets: () => modelPresets,
  presetOps: () => presetOps,
  reasoningCompat: () => reasoningCompat,
  strengthOps: () => strengthOps,
  strengthSelection: () => strengthSelection,
  upstreamOps: () => upstreamOps,
  upstreamRemoteContribution: () => upstreamRemoteContribution
});

// src/auto-reasoning/model-rules.js
var THREE = { low: "low", medium: "medium", high: "high" };
var FOUR = { ...THREE, xhigh: "xhigh" };
var FIVE = { ...FOUR, max: "max" };
var TOGGLE = { off: null, high: "high" };
var RESPONSES = ["openai-responses", "azure-openai-responses", "openai-codex-responses"];
var CHAT = "openai-completions";
var ANTHROPIC = "anthropic-messages";
var chat = (thinkingFormat, extra = {}) => ({ thinkingFormat, supportsReasoningEffort: false, ...extra });
var DEEPSEEK_LEVELS = { low: "low", high: "high", max: "max" };
var DEEPSEEK_CHAT = chat("deepseek", { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true });
var deepseekV4 = (api, efforts = DEEPSEEK_LEVELS) => api === "openai-responses" ? { label: "DeepSeek V4 / V4.1", api, efforts: { off: "none", ...efforts }, family: "deepseek" } : { label: "DeepSeek V4 / V4.1", api: CHAT, efforts: { off: null, ...efforts }, compat: DEEPSEEK_CHAT, family: "deepseek" };
var boundary = "(?:$|-(?:\\d{8}|\\d{4}-\\d{2}-\\d{2}|\\d{4})(?:$|[-:@])|[-:@](?!\\d))";
var version = (id, pattern) => new RegExp("^(?:" + pattern + ")" + boundary).test(id);
var openaiSpecialized = /(?:^|-)(?:pro|chat|image|audio|realtime|search|transcribe|tts|embedding|codex|mini|nano|preview|cyber)(?:-|$)/;
var MODEL_TEMPLATES = [
  ["gpt-6.2-astra", "GPT-6.2 Astra", "OpenAI", "\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\u3001\u6700\u9AD8\u3002\u5DE5\u5177\u8C03\u7528\u4F7F\u7528 Responses \u63A5\u53E3\u3002"],
  ["gpt-6.2-sol", "GPT-6.2 Sol", "OpenAI", "\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\u3001\u6700\u9AD8\u3002\u5DE5\u5177\u8C03\u7528\u4F7F\u7528 Responses \u63A5\u53E3\u3002"],
  ["gpt-6-astra", "GPT-6 Astra", "OpenAI", "\u4E0D\u652F\u6301\u5173\u95ED\u6216\u6781\u4F4E\u3002\u5DE5\u5177\u8C03\u7528\u8BF7\u4F7F\u7528 Responses \u63A5\u53E3\u3002"],
  ["gpt-6.1-sol", "GPT-6.1 Sol", "OpenAI", "\u4E0D\u652F\u6301\u5173\u95ED\u6216\u6781\u4F4E\u3002\u5DE5\u5177\u8C03\u7528\u8BF7\u4F7F\u7528 Responses \u63A5\u53E3\u3002"],
  ["gpt-6.1-terra", "GPT-6.1 Terra", "OpenAI", "\u652F\u6301\u5173\u95ED\u53CA\u4E94\u6863\u63A8\u7406\u3002\u5DE5\u5177\u8C03\u7528\u8BF7\u4F7F\u7528 Responses \u63A5\u53E3\u3002"],
  ["gpt-6-sol", "GPT-6 Sol", "OpenAI", "\u652F\u6301\u5173\u95ED\u53CA\u4E94\u6863\u63A8\u7406\u3002\u5DE5\u5177\u8C03\u7528\u8BF7\u4F7F\u7528 Responses \u63A5\u53E3\u3002"],
  ["gpt-6-luna", "GPT-6 Luna", "OpenAI", "\u652F\u6301\u5173\u95ED\u53CA\u4E94\u6863\u63A8\u7406\uFF1B\u9700\u8981\u5DE5\u5177\u8C03\u7528\u65F6\u5EFA\u8BAE\u4F7F\u7528 Responses\u3002"],
  ["gpt-5.6-sol", "GPT-5.6 Sol", "OpenAI", "\u652F\u6301\u5173\u95ED\u53CA\u4E94\u6863\u63A8\u7406\u3002", ["gpt-5.6"]],
  ["gpt-5.6-terra", "GPT-5.6 Terra", "OpenAI"],
  ["gpt-5.6-luna", "GPT-5.6 Luna", "OpenAI", "\u652F\u6301\u5173\u95ED\u53CA\u4E94\u6863\u63A8\u7406\u3002"],
  ["gpt-5.5-pro", "GPT-5.5 Pro", "OpenAI", "\u5B98\u65B9 Responses \u63A5\u53E3\u652F\u6301\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\u3002"],
  ["gpt-5.5", "GPT-5.5", "OpenAI"],
  ["gpt-5.4-pro", "GPT-5.4 Pro", "OpenAI", "\u5B98\u65B9 Responses \u63A5\u53E3\u652F\u6301\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\u3002"],
  ["gpt-5.4", "GPT-5.4", "OpenAI"],
  ["gpt-5.4-mini", "GPT-5.4 Mini", "OpenAI", "\u652F\u6301\u5173\u95ED\u3001\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\u3002"],
  ["grok-4.7", "Grok 4.7", "xAI", "\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\uFF1B\u4E0D\u652F\u6301\u5173\u95ED\u6216\u6700\u9AD8\u3002", ["grok-4.6"]],
  ["grok-4.5", "Grok 4.5", "xAI", "\u4EC5\u4F4E\u3001\u4E2D\u3001\u9AD8\u4E09\u6863\u3002"],
  ["grok-4.3", "Grok 4.3", "xAI", "\u652F\u6301\u5173\u95ED\u53CA\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002"],
  ["claude-opus-5", "Claude Opus 5 / Sonnet 5", "Claude", "\u4E94\u6863\u81EA\u9002\u5E94\u601D\u8003\u3002Anthropic Messages \u63A5\u53E3\u53EF\u5173\u95ED\u601D\u8003\u3002", ["claude-sonnet-5"]],
  ["claude-opus-5-5", "Claude Opus 5.5", "Claude", "\u59CB\u7EC8\u81EA\u9002\u5E94\u601D\u8003\uFF0C\u4E0D\u63D0\u4F9B\u5173\u95ED\u3002"],
  ["claude-sonnet-5-5", "Claude Sonnet 5.5", "Claude", "\u652F\u6301\u4E94\u6863\u81EA\u9002\u5E94\u601D\u8003\u3002"],
  ["claude-haiku-5-5", "Claude Haiku 5.5", "Claude", "\u652F\u6301\u4E94\u6863\u81EA\u9002\u5E94\u601D\u8003\u3002Anthropic Messages \u63A5\u53E3\u4E5F\u53EF\u5173\u95ED\u601D\u8003\u3002"],
  ["claude-fable-5-1", "Claude Fable 5 / 5.1", "Claude", "\u4E94\u6863\u81EA\u9002\u5E94\u601D\u8003\uFF0C\u4E0D\u63D0\u4F9B\u5173\u95ED\u3002", ["claude-fable-5"]],
  ["claude-fable-5-2", "Claude Fable / Mythos 5.2", "Claude", "\u4E94\u6863\u81EA\u9002\u5E94\u601D\u8003\uFF0C\u4E0D\u63D0\u4F9B\u5173\u95ED\u3002", ["claude-mythos-5-2"]],
  ["claude-opus-4-8", "Claude Opus 4.7 / 4.8", "Claude", "\u4E94\u6863\u81EA\u9002\u5E94\u601D\u8003\u3002Anthropic Messages \u63A5\u53E3\u53EF\u5173\u95ED\u601D\u8003\u3002", ["claude-opus-4-7"]],
  ["claude-opus-4-6", "Claude Opus 4.6", "Claude", "\u652F\u6301\u5173\u95ED\u53CA\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6700\u9AD8\uFF1B\u4E0D\u652F\u6301\u6781\u9AD8\u3002"],
  ["claude-sonnet-4-6", "Claude Sonnet 4.6", "Claude", "\u652F\u6301\u5173\u95ED\u53CA\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6700\u9AD8\uFF1B\u4E0D\u652F\u6301\u6781\u9AD8\u3002"],
  ["deepseek-flash", "DeepSeek V4.1 Flash\uFF081017\uFF09", "DeepSeek", "\u5B98\u65B9\u901A\u8FC7 deepseek-flash \u8C03\u7528 1017 \u7248\u672C\uFF0C\u652F\u6301\u5173\u95ED\u3001\u4F4E\u3001\u9AD8\u3001\u6700\u9AD8\u3002", ["deepseek-v4.1-flash"]],
  ["deepseek-v4-pro", "DeepSeek V4 Pro", "DeepSeek", "\u6B63\u5F0F\u7248\u652F\u6301\u5173\u95ED\u3001\u4F4E\u3001\u9AD8\u3001\u6700\u9AD8\u3002"],
  ["deepseek-v4-pro-0813", "DeepSeek V4 Pro\uFF080813\uFF09", "DeepSeek", "\u9002\u7528\u4E8E\u63D0\u4F9B 0813 \u5FEB\u7167\u7684\u63A5\u5165\u670D\u52A1\u3002", ["deepseek-v4-pro-20260813"]],
  ["deepseek-v4-flash", "DeepSeek V4 Flash", "DeepSeek", "\u652F\u6301\u5173\u95ED\u53CA\u4F4E\u3001\u9AD8\u3001\u6700\u9AD8\u3002\u5B98\u65B9\u65E7\u522B\u540D\u5DF2\u8F6C\u81F3 V4.1 Flash\u3002"],
  ["deepseek-v4-flash-0731", "DeepSeek V4 Flash\uFF080731\uFF09", "DeepSeek", "\u9002\u7528\u4E8E\u63D0\u4F9B 0731 \u5FEB\u7167\u7684\u63A5\u5165\u670D\u52A1\u3002", ["deepseek-v4-flash-20260731"]],
  ["kimi-k3.1-pro", "Kimi K3.1 Pro / Highspeed", "Kimi", "\u5B98\u65B9\u63A5\u53E3\u59CB\u7EC8\u601D\u8003\uFF0C\u4EC5\u652F\u6301\u4F4E\u3001\u9AD8\u3001\u6700\u9AD8\uFF1B\u767E\u70BC\u652F\u6301\u8303\u56F4\u5355\u72EC\u5904\u7406\u3002", ["kimi-k3.1-pro-highspeed", "k3.1-pro", "k3.1-pro-highspeed"]],
  ["kimi-k3", "Kimi K3", "Kimi", "\u652F\u6301\u4F4E\u3001\u9AD8\u3001\u6700\u9AD8\u3002", ["kimi-k3-256k", "k3", "k3-256k"]],
  ["kimi-for-coding", "Kimi K2.8 Preview\uFF08Kimi Code\uFF09", "Kimi", "\u5BF9\u5E94 Kimi Code \u7684 kimi-for-coding\uFF0C\u652F\u6301\u4F4E\u3001\u9AD8\u3001\u6700\u9AD8\u3002"],
  ["kimi-for-coding-highspeed", "Kimi K2.7 Code Highspeed", "Kimi", "\u56FA\u5B9A\u601D\u8003\uFF0C\u65E0\u53EF\u8C03\u6863\u4F4D\u3002\u5173\u95ED\u4F1A\u5207\u5230\u5176\u4ED6\u6A21\u578B\u3002"],
  ["kimi-k2.6", "Kimi K2.6", "Kimi", "\u4EC5\u63D0\u4F9B\u601D\u8003\u5F00\u5173\u3002"],
  ["kimi-k2.5", "Kimi K2.5", "Kimi", "\u4EC5\u63D0\u4F9B\u601D\u8003\u5F00\u5173\u3002"],
  ["glm-5.4", "GLM 5.4", "GLM", "\u59CB\u7EC8\u601D\u8003\uFF0C\u4EC5\u652F\u6301\u4F4E\u3001\u9AD8\u3001\u6700\u9AD8\u3002"],
  ["glm-5.3", "GLM 5.3", "GLM", "\u59CB\u7EC8\u601D\u8003\uFF0C\u4EC5\u652F\u6301\u4F4E\u3001\u9AD8\u3001\u6700\u9AD8\u3002"],
  ["glm-5.3-flash", "GLM 5.3 Flash / FlashX", "GLM", "\u59CB\u7EC8\u601D\u8003\uFF0C\u4EC5\u652F\u6301\u4F4E\u3001\u9AD8\u3001\u6700\u9AD8\u3002", ["glm-5.3-flashx"]],
  ["glm-5.2", "GLM 5.2", "GLM", "\u652F\u6301\u5173\u95ED\u3001\u9AD8\u3001\u6700\u9AD8\u3002"],
  ["glm-5.1", "GLM 5 / 5.1", "GLM", "\u4EC5\u63D0\u4F9B\u601D\u8003\u5F00\u5173\u3002", ["glm-5"]],
  ["qwen4-max", "Qwen4-Max", "Qwen", "\u652F\u6301\u5173\u95ED\u3001\u4F4E\u3001\u9AD8\u3001\u6781\u9AD8\u3002", ["qwen4-max-preview"]],
  ["qwen3.8-max", "Qwen 3.8 Max", "Qwen", "\u767E\u70BC\uFF1A\u5173\u95ED\u3001\u4F4E\u3001\u4E2D\u3001\u6781\u9AD8\u3002\u672C\u5730\u670D\u52A1\u4FDD\u7559\u539F\u751F\u601D\u8003\uFF0C\u4E0D\u53D1\u9001\u5173\u95ED\u5F00\u5173\u3002"],
  ["qwen3.8-flash", "Qwen 3.8 Flash", "Qwen", "\u767E\u70BC\uFF1A\u5173\u95ED\u3001\u4F4E\u3001\u4E2D\u3001\u6781\u9AD8\u3002\u672C\u5730\u670D\u52A1\u4FDD\u7559\u539F\u751F\u601D\u8003\u3002"],
  ["qwen3.7-plus", "Qwen 3.7 Plus / Max / Flash", "Qwen", "\u4EC5\u63D0\u4F9B\u601D\u8003\u5F00\u5173\uFF1B\u672C\u5730\u670D\u52A1\u4F7F\u7528\u804A\u5929\u6A21\u677F\u5F00\u5173\u3002", ["qwen3.7-max", "qwen3.7-flash"]],
  ["qwen3.5-27b", "Qwen 3.5 \u6DF7\u5408\u601D\u8003", "Qwen", "\u4EC5\u63D0\u4F9B\u601D\u8003\u5F00\u5173\uFF1B\u4E0D\u9002\u7528\u4E8E instruct\u3001embedding \u7B49\u4E13\u7528\u53D8\u4F53\u3002", ["qwen3.5-plus", "qwen3.5-flash"]],
  ["gemini-4-hydrogen", "Gemini 4 Hydrogen", "Gemini", "OpenAI \u517C\u5BB9 Chat\uFF1A\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\u3002"],
  ["gemini-4-neon", "Gemini 4 Neon", "Gemini", "OpenAI \u517C\u5BB9 Chat\uFF1A\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\u3002"],
  ["gemini-4-carbon", "Gemini 4 Carbon", "Gemini", "OpenAI \u517C\u5BB9 Chat\uFF1A\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002"],
  ["gemini-4-argon", "Gemini 4 Argon", "Gemini", "OpenAI \u517C\u5BB9 Chat\uFF1A\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002"],
  ["gemini-3.8-flash", "Gemini 3.8 Flash", "Gemini", "OpenAI \u517C\u5BB9 Chat\uFF1A\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002\u5B98\u65B9 Gemini 3.7 Flash \u5DF2\u8F6C\u81F3\u6B64\u7248\u672C\u3002", ["gemini-3.7-flash"]],
  ["gemini-3.6-flash", "Gemini 3.6 Flash", "Gemini", "OpenAI \u517C\u5BB9 Chat\uFF1A\u6781\u4F4E\u3001\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002\u5B98\u65B9 Gemini 3.5 Flash \u5DF2\u8F6C\u81F3\u6B64\u7248\u672C\u3002", ["gemini-3.5-flash"]],
  ["gemini-3.5-flash-lite", "Gemini 3.5 Flash-Lite", "Gemini", "OpenAI \u517C\u5BB9 Chat\uFF1A\u6781\u4F4E\u3001\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002"],
  ["gemini-3.1-pro-preview", "Gemini 3.1 Pro", "Gemini", "\u4EC5\u9002\u7528\u4E8E OpenAI \u517C\u5BB9 Chat \u63A5\u53E3\uFF1B\u4F4E\u3001\u4E2D\u3001\u9AD8\u4E09\u6863\u3002"],
  ["gemini-3.1-flash-lite", "Gemini 3.1 Flash-Lite", "Gemini", "OpenAI \u517C\u5BB9 Chat\uFF1A\u6781\u4F4E\u3001\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002", ["gemini-3.1-flash-lite-preview"]],
  ["MiniMax-M4", "MiniMax M4", "MiniMax", "\u59CB\u7EC8\u601D\u8003\uFF0C\u652F\u6301\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\u3001\u6700\u9AD8\u3002"],
  ["MiniMax-M3.1-Flash", "MiniMax M3.1 Flash", "MiniMax", "\u59CB\u7EC8\u601D\u8003\uFF0C\u652F\u6301\u4E94\u6863\u5F3A\u5EA6\uFF1B\u4E0D\u9002\u7528\u4E8E M3 \u6216 M2.x\u3002"],
  ["Ling-3.2-flash", "\u8682\u8681 Ling 3.2 Flash", "Ling", "\u4F7F\u7528 thinking.type \u542F\u7528\u6216\u5173\u95ED\u601D\u8003\u3002"],
  ["Ring-2.6-1T", "\u8682\u8681 Ring 2.6 1T", "Ling", "OpenAI \u517C\u5BB9 Chat\uFF1A\u9AD8\u3001\u6781\u9AD8\u4E24\u6863\uFF0C\u4F7F\u7528 reasoning.effort \u5B57\u6BB5\u3002"],
  ["step-5", "\u9636\u8DC3\u661F\u8FB0 Step 5", "StepFun", "Chat Completions \u548C Responses \u652F\u6301\u4F4E\u3001\u4E2D\u3001\u9AD8\u3001\u6781\u9AD8\u3001\u6700\u9AD8\u3002"],
  ["step-5-preview", "\u9636\u8DC3\u661F\u8FB0 Step 5 Preview", "StepFun", "Chat Completions \u652F\u6301\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002"],
  ["step-3.7-flash", "\u9636\u8DC3\u661F\u8FB0 Step 3.7 Flash", "StepFun", "Chat Completions \u652F\u6301\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002"],
  ["hy4", "\u817E\u8BAF\u6DF7\u5143 Hy4 / Hy4 Flash", "\u6DF7\u5143", "\u9002\u7528\u4E8E\u817E\u8BAF\u4E91 TokenHub \u7684 Chat Completions\u3002\u4EC5\u63D0\u4F9B\u9AD8\u548C\u5173\u95ED\u4E24\u6863\u3002", ["hy4-flash"]],
  ["doubao-seed-2-1-pro-260915", "\u8C46\u5305 Seed 2.1 Pro / Lite", "\u8C46\u5305", "\u706B\u5C71\u65B9\u821F Chat Completions \u548C Responses \u652F\u6301\u5173\u95ED\u3001\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002", ["doubao-seed-2-1-lite-260915"]],
  ["mistral-large-4", "Mistral Large 4", "Mistral", "Chat Completions \u652F\u6301\u4F4E\u3001\u4E2D\u3001\u9AD8\u3002", ["mistral-large-4-0"]]
].map(([modelId, label, brand, description = "\u6309\u6240\u9009\u6A21\u578B\u7684\u5DF2\u77E5\u6863\u4F4D\u914D\u7F6E\u3002", aliases = []]) => ({ id: "model:" + modelId.toLowerCase(), modelId, label, brand, description, aliases }));
function matchesModelTemplate(template, entry) {
  const id = modelIdentity(entry);
  return [template.modelId, ...template.aliases].some((candidate) => {
    const name = candidate.toLowerCase();
    if (!id.startsWith(name)) return false;
    return /^(?:-(?:\d{8}|\d{4}-\d{2}-\d{2}|\d{4}))?(?::(?:free|nitro|floor))?$/.test(id.slice(name.length));
  });
}
function modelIdentity(entry) {
  const id = typeof entry === "string" ? entry : entry?.id;
  return typeof id === "string" ? id.split("/").at(-1).toLowerCase() : "";
}
function endpointKind(profile) {
  let host;
  try {
    host = new URL(profile.baseURL).hostname.toLowerCase();
  } catch {
    return "";
  }
  const domain = (name) => host === name || host.endsWith("." + name);
  if (domain("openrouter.ai")) return "openrouter";
  if (domain("together.ai") || domain("together.xyz")) return "together";
  if (domain("dashscope.aliyuncs.com") || domain("maas.aliyuncs.com") || domain("qwencloudapi.com")) return "qwen";
  if (domain("bigmodel.cn") || domain("z.ai")) return "zai";
  if (domain("moonshot.ai") || domain("moonshot.cn") || domain("kimi.ai") || domain("deepseek.com")) return "deepseek";
  if (host === "localhost" || host === "[::1]" || /^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host) || /^172\.(?:1[6-9]|2\d|3[01])\./.test(host)) return "local";
  return "";
}
function modelRule(profile, entry) {
  const id = modelIdentity(entry);
  const endpoint = endpointKind(profile);
  let rule;
  if (!openaiSpecialized.test(id) && version(id, "gpt-6\\.2-(?:astra|sol)")) rule = { label: "GPT-6.2 Astra / Sol", api: "openai-responses", efforts: FIVE, family: "openai" };
  else if (!openaiSpecialized.test(id) && version(id, "gpt-6-astra|gpt-6\\.1-sol")) rule = { label: "GPT-6 Astra / GPT-6.1 Sol", api: "openai-responses", efforts: FIVE, family: "openai" };
  else if (!openaiSpecialized.test(id) && version(id, "gpt-6-sol|gpt-6-luna|gpt-6\\.1-terra")) rule = { label: "GPT-6 Sol / Luna / GPT-6.1 Terra", api: "openai-responses", efforts: { off: "none", ...FIVE }, family: "openai" };
  else if (version(id, "gpt-5(?:\\.3)?-chat-latest")) rule = { label: "OpenAI \u975E\u63A8\u7406\u804A\u5929\u6A21\u578B", api: "openai-responses", efforts: false, family: "openai" };
  else if (version(id, "gpt-5\\.2-chat-latest")) rule = { label: "GPT-5.2 Chat", api: "openai-responses", efforts: { medium: "medium", xhigh: "xhigh" }, family: "openai" };
  else if (version(id, "gpt-5-pro")) rule = { label: "GPT-5 Pro", api: "openai-responses", efforts: { high: "high" }, family: "openai" };
  else if (version(id, "gpt-5\\.[245]-pro")) rule = { label: "GPT-5 Pro \u4E09\u6863", api: "openai-responses", efforts: { medium: "medium", high: "high", xhigh: "xhigh" }, family: "openai" };
  else if (version(id, "gpt-5\\.3-codex-spark")) rule = { label: "GPT-5.3 Codex Spark", api: "openai-responses", efforts: FOUR, family: "openai" };
  else if (version(id, "gpt-5\\.3-codex|gpt-5\\.4-(?:mini|nano)")) rule = { label: "OpenAI \u5DF2\u77E5\u63A8\u7406\u6A21\u578B", api: "openai-responses", efforts: { off: "none", ...FOUR }, family: "openai" };
  else if (version(id, "gpt-5-(?:mini|nano)")) rule = { label: "GPT-5 Mini / Nano", api: "openai-responses", efforts: { minimal: "minimal", ...THREE }, family: "openai" };
  else if (!openaiSpecialized.test(id) && version(id, "gpt-5\\.6(?:-(?:sol|luna|terra))?")) rule = { label: "GPT-5.6 \u63A8\u7406\u6A21\u578B", api: "openai-responses", efforts: { off: "none", ...FIVE }, family: "openai" };
  else if (version(id, "o1-pro|o3-(?:mini|pro)|o4-mini")) rule = { label: "OpenAI o \u7CFB\u5217\u63A8\u7406\u6A21\u578B", api: "openai-responses", efforts: THREE, family: "openai" };
  else if (version(id, "gpt-daybreak-(?:blue|red)")) rule = { label: "GPT Daybreak", api: "openai-responses", efforts: { off: "none", ...FIVE }, family: "openai" };
  else if (version(id, "gpt-oss-(?:120b|20b)")) rule = { label: "GPT-OSS \u5F00\u6E90\u63A8\u7406", api: CHAT, efforts: THREE, compat: chat("openai", { supportsReasoningEffort: true }), family: "gpt-oss" };
  else if (version(id, "grok-4\\.[67]")) rule = { label: "Grok 4.6 / 4.7", api: "openai-responses", efforts: FOUR, family: "openai" };
  else if (version(id, "grok-4\\.5")) rule = { label: "Grok 4.5", api: "openai-responses", efforts: THREE, family: "openai" };
  else if (version(id, "grok-4\\.3")) rule = { label: "Grok 4.3", api: "openai-responses", efforts: { off: "none", ...THREE }, family: "openai" };
  else if (!openaiSpecialized.test(id) && version(id, "gpt-5")) rule = { label: "GPT-5", api: "openai-responses", efforts: { minimal: "minimal", ...THREE }, family: "openai" };
  else if (!openaiSpecialized.test(id) && version(id, "gpt-5\\.1")) rule = { label: "GPT-5.1", api: "openai-responses", efforts: { off: "none", ...THREE }, family: "openai" };
  else if (!openaiSpecialized.test(id) && version(id, "gpt-5\\.[245]")) rule = { label: "OpenAI \u5DF2\u77E5\u63A8\u7406\u6A21\u578B", api: "openai-responses", efforts: { off: "none", ...FOUR }, family: "openai" };
  else if (!openaiSpecialized.test(id) && /^(?:gpt-(?:[5-9](?:\.|-)|[1-9]\d)|o[1-9](?:-|$))/.test(id)) rule = { label: "OpenAI \u63A8\u7406\u6A21\u578B\u7CFB\u5217", api: "openai-responses", efforts: THREE, family: "openai", inferred: true };
  else if (version(id, "claude-(?:opus|sonnet)-5(?:-5)?|claude-opus-4-[78]|claude-haiku-5-5|claude-(?:fable|mythos)-5(?:-[12])?")) rule = { label: "Claude \u81EA\u9002\u5E94\u4E94\u6863", api: ANTHROPIC, efforts: FIVE, compat: { forceAdaptiveThinking: true }, family: "anthropic" };
  else if (version(id, "claude-(?:opus|sonnet)-4-6")) rule = { label: "Claude 4.6 \u81EA\u9002\u5E94", api: ANTHROPIC, efforts: { off: null, ...THREE, max: "max" }, compat: { forceAdaptiveThinking: true }, family: "anthropic" };
  else if (version(id, "claude-(?:opus|sonnet|haiku)-4-5|claude-(?:opus|sonnet)-4(?:-[01])?|claude-3-7-sonnet")) rule = { label: "Claude \u6269\u5C55\u601D\u8003\u9884\u7B97", api: ANTHROPIC, efforts: { off: null, minimal: "minimal", ...THREE }, compat: { forceAdaptiveThinking: false }, family: "anthropic" };
  else if (version(id, "deepseek-v4-flash-(?:0731|20260731)|deepseek-v4-pro-(?:0813|20260813)")) rule = deepseekV4(profile.api);
  else if (version(id, "deepseek-v4-(?:flash|pro)-\\d{4}")) rule = { label: "DeepSeek V4 \u65E5\u671F\u5FEB\u7167", api: CHAT, efforts: { off: null, high: "high", max: "max" }, compat: DEEPSEEK_CHAT, family: "deepseek" };
  else if (version(id, "deepseek-v4-pro") && (endpoint === "qwen" || id.startsWith("deepseek-v4-pro-"))) rule = deepseekV4(profile.api, { high: "high", max: "max" });
  else if (version(id, "deepseek-v4\\.1-flash|deepseek-v4-flash|deepseek-v4-pro|deepseek-flash")) rule = deepseekV4(profile.api);
  else if (version(id, "kimi-k3(?:-256k)?|k3(?:-256k)?|(?:kimi-)?k3\\.1-pro|kimi-for-coding(?!-highspeed)")) {
    const label = id.startsWith("kimi-for-coding") ? "Kimi K2.8 Preview" : /k3\.1-pro/.test(id) ? "Kimi K3.1 Pro" : "Kimi K3";
    const efforts = { low: "low", high: "high", max: "max" };
    rule = profile.api === "openai-responses" ? { label, api: "openai-responses", efforts, family: "kimi" } : { label, api: CHAT, efforts, compat: chat("openai", { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), family: "kimi" };
  } else if (version(id, "kimi-for-coding-highspeed")) rule = { label: "Kimi K2.7 Code Highspeed", api: CHAT, efforts: { high: "high" }, compat: chat("deepseek", { requiresReasoningContentOnAssistantMessages: true }), family: "kimi" };
  else if (version(id, "minimax-m4|minimax-m3\\.1-flash")) rule = { label: id.startsWith("minimax-m4") ? "MiniMax M4" : "MiniMax M3.1 Flash", api: CHAT, efforts: FIVE, compat: chat("openai", { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), family: "minimax" };
  else if (id.startsWith("gemini-") && !/(?:^|-)(?:audio|embedding|image|live|transcribe|tts)(?:-|$)/.test(id)) {
    const geminiEfforts = version(id, "gemini-4-(?:hydrogen|neon)") ? FOUR : version(id, "gemini-4-(?:carbon|argon)|gemini-3\\.8-flash|gemini-3\\.7-flash|gemini-3\\.1-pro-preview") ? THREE : version(id, "gemini-3\\.6-flash|gemini-3\\.5-flash(?:-lite)?|gemini-3\\.1-flash-lite|gemini-3-flash-preview") ? { minimal: "minimal", ...THREE } : void 0;
    if (geminiEfforts) rule = {
      label: "Gemini OpenAI \u517C\u5BB9\u63A5\u53E3",
      api: CHAT,
      efforts: geminiEfforts,
      compat: chat("openai", { supportsReasoningEffort: true }),
      family: "google"
    };
  } else if (version(id, "deepseek-v3\\.[12]|kimi-k2\\.[567]")) rule = { label: "DeepSeek / Kimi \u601D\u8003\u5F00\u5173", api: CHAT, efforts: TOGGLE, compat: chat("deepseek", { requiresReasoningContentOnAssistantMessages: true }), family: "deepseek" };
  else if (version(id, "ring-2\\.6-1t")) rule = { label: "\u8682\u8681 Ring 2.6 1T", api: CHAT, efforts: { high: "high", xhigh: "xhigh" }, compat: chat("openrouter"), family: "ant" };
  else if (version(id, "ling-3\\.2-flash")) rule = { label: "\u8682\u8681 Ling 3.2 Flash", api: CHAT, efforts: TOGGLE, compat: chat("deepseek"), family: "ant" };
  else if (version(id, "glm-5\\.[34]")) rule = { label: "GLM 5.3 / 5.4 \u56FA\u5B9A\u601D\u8003", api: CHAT, efforts: { low: "low", high: "high", max: "max" }, compat: chat("zai", { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), family: "zai" };
  else if (version(id, "glm-5\\.2")) rule = { label: "GLM 5.2 \u601D\u8003\u5F3A\u5EA6", api: CHAT, efforts: { off: "none", high: "high", max: "max" }, compat: chat("zai", { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), family: "zai" };
  else if (version(id, "glm-5(?:\\.1)?|glm-4\\.[567]")) rule = { label: "GLM \u601D\u8003\u5F00\u5173", api: CHAT, efforts: TOGGLE, compat: chat("zai", { requiresReasoningContentOnAssistantMessages: true }), family: "zai" };
  else if (version(id, "step-5-preview|step-3\\.7-flash")) rule = { label: id.startsWith("step-5") ? "Step 5 Preview" : "Step 3.7 Flash", api: CHAT, efforts: THREE, compat: chat("openai", { supportsReasoningEffort: true }), family: "stepfun" };
  else if (version(id, "step-5")) rule = profile.api === "openai-responses" ? { label: "Step 5", api: "openai-responses", efforts: FIVE, family: "stepfun" } : { label: "Step 5", api: CHAT, efforts: FIVE, compat: chat("openai", { supportsReasoningEffort: true }), family: "stepfun" };
  else if (endpoint !== "local" && version(id, "hy4-flash|hy4(?!-preview)")) rule = { label: "\u6DF7\u5143 Hy4", api: CHAT, efforts: { off: "no_think", high: "high" }, compat: chat("openai", { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), family: "hunyuan" };
  else if (version(id, "doubao-seed-2-1-(?:pro|lite)-260915")) {
    const efforts = { off: "none", ...THREE };
    rule = profile.api === "openai-responses" ? { label: "\u8C46\u5305 Seed 2.1", api: "openai-responses", efforts, family: "doubao" } : { label: "\u8C46\u5305 Seed 2.1", api: CHAT, efforts, compat: chat("openai", { supportsReasoningEffort: true }), family: "doubao" };
  } else if (version(id, "mistral-large-4(?:-0)?")) rule = { label: "Mistral Large 4", api: CHAT, efforts: THREE, compat: chat("openai", { supportsReasoningEffort: true }), family: "mistral" };
  else if (version(id, "qwen4-max(?:-preview)?")) {
    const efforts = { low: "low", high: "high", xhigh: "xhigh" };
    rule = profile.api === "openai-responses" ? { label: "Qwen4-Max", api: "openai-responses", efforts: { off: "none", ...efforts }, family: "qwen" } : { label: "Qwen4-Max", api: CHAT, efforts: { off: null, ...efforts }, compat: chat("qwen", { supportsReasoningEffort: true }), family: "qwen" };
  } else if (/^qwen(?:3(?:\.[5-8])?|4)(?:[-.:]|$)/.test(id) && !/(?:caption|embedding|rerank|guard|instruct|thinking)/.test(id)) {
    if (/^qwen3\.8(?:[-.:]|$)/.test(id)) {
      rule = {
        label: endpoint === "local" ? "Qwen 3.8 \u672C\u5730\u4E09\u6863" : "Qwen 3.8 \u601D\u8003\u5F3A\u5EA6",
        api: CHAT,
        efforts: { ...endpoint === "local" ? {} : { off: null }, low: "low", medium: "medium", xhigh: "xhigh" },
        compat: chat(endpoint === "local" ? "openai" : "qwen", { supportsReasoningEffort: true, supportsThinkingTokenBudget: false }),
        family: "qwen"
      };
    } else rule = {
      label: endpoint === "local" ? "Qwen \u672C\u5730\u804A\u5929\u6A21\u677F" : "Qwen \u601D\u8003\u5F00\u5173",
      api: CHAT,
      efforts: TOGGLE,
      compat: endpoint === "local" ? chat("chat-template", { chatTemplateKwargs: { enable_thinking: { $var: "thinking.enabled" } } }) : chat("qwen"),
      family: "qwen",
      inferred: endpoint !== "qwen" && endpoint !== "local"
    };
  }
  if (!rule) return void 0;
  const serviceChat = ["openrouter", "together", "qwen"].includes(endpoint);
  const api = profile.api ?? (serviceChat ? CHAT : rule.api);
  if (rule.family === "openai") {
    if (api === CHAT) {
      if (version(id, "gpt-5\\.[245]-pro") && endpoint !== "openrouter") return void 0;
      rule = { ...rule, compat: chat("openai", { supportsReasoningEffort: true }) };
    } else if (!RESPONSES.includes(api)) return void 0;
  } else if (api !== rule.api && !(api === CHAT && serviceChat)) return void 0;
  if (api === ANTHROPIC && version(id, "claude-haiku-5-5|claude-opus-5(?!-5)|claude-sonnet-5(?!-5)|claude-opus-4-[78]")) rule = { ...rule, efforts: { off: null, ...FIVE } };
  if (api === CHAT && endpoint === "openrouter") rule = { ...rule, compat: chat("openrouter"), efforts: rule.efforts === false ? false : Object.fromEntries(Object.entries(rule.efforts).map(([key, value]) => [key, key === "off" ? "none" : value])) };
  else if (api === CHAT && endpoint === "together") rule = { ...rule, efforts: rule.efforts === false ? false : Object.hasOwn(rule.efforts, "off") ? TOGGLE : { high: "high" }, compat: chat("together") };
  else if (api === CHAT && endpoint === "qwen" && !["openai", "qwen"].includes(rule.family)) {
    if (rule.family === "kimi" && !version(id, "kimi-for-coding(?:-highspeed)?")) rule = { ...rule, efforts: { off: null, ...THREE, max: "max" }, compat: chat("qwen", { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }) };
    else if (["deepseek", "zai"].includes(rule.family)) rule = {
      ...rule,
      efforts: Object.fromEntries(Object.entries(rule.efforts).map(([key, value]) => [key, key === "off" ? null : value])),
      compat: chat("qwen", { supportsReasoningEffort: rule.compat?.supportsReasoningEffort ?? false, requiresReasoningContentOnAssistantMessages: true })
    };
    else return void 0;
  }
  return { ...rule, api };
}

// src/auto-reasoning/policy.js
var LEVELS = ["off", "minimal", "low", "medium", "high", "xhigh", "max"];
var LABELS = { off: "\u5173\u95ED", minimal: "\u6781\u4F4E", low: "\u4F4E", medium: "\u4E2D", high: "\u9AD8", xhigh: "\u6781\u9AD8", max: "\u6700\u9AD8" };
var THREE2 = { low: "low", medium: "medium", high: "high" };
var FOUR2 = { ...THREE2, xhigh: "xhigh" };
var FIVE2 = { ...FOUR2, max: "max" };
var TOGGLE2 = { off: null, high: "high" };
var BUDGET = { off: null, minimal: "minimal", ...THREE2 };
var RESPONSES_APIS = ["openai-responses", "azure-openai-responses", "openai-codex-responses"];
var completions = (format, extra = {}) => ({
  thinkingFormat: format,
  supportsReasoningEffort: false,
  supportsThinkingTokenBudget: false,
  requiresReasoningContentOnAssistantMessages: false,
  chatTemplateKwargs: {},
  chatTemplateArgs: {},
  ...extra
});
var PRESETS = {
  openai: { label: "OpenAI Chat \u4E09\u6863", description: "\u9002\u7528\u4E8E\u652F\u6301 low\u3001medium\u3001high \u7684 Chat Completions \u63A5\u53E3\u3002", efforts: THREE2, compat: completions("openai", { supportsReasoningEffort: true }), api: "openai-completions" },
  "openai-xhigh": { label: "OpenAI Chat \u56DB\u6863\uFF08\u542B xhigh\uFF09", description: "\u63A5\u53E3\u9700\u989D\u5916\u652F\u6301 xhigh\u3002", efforts: FOUR2, compat: completions("openai", { supportsReasoningEffort: true }), api: "openai-completions" },
  "openai-max": { label: "OpenAI Chat \u4E94\u6863\uFF08\u542B max\uFF09", description: "\u9002\u7528\u4E8E\u660E\u786E\u652F\u6301 low \u81F3 max \u7684\u6A21\u578B\u6216\u4E2D\u8F6C\u63A5\u53E3\u3002", efforts: FIVE2, compat: completions("openai", { supportsReasoningEffort: true }), api: "openai-completions" },
  "openai-none": { label: "OpenAI Chat \u53EF\u5173\u95ED / \u6781\u4F4E / \u56DB\u6863", description: "\u63A5\u53E3\u9700\u652F\u6301 none\u3001minimal \u53CA xhigh\u3002", efforts: { off: "none", minimal: "minimal", ...FOUR2 }, compat: completions("openai", { supportsReasoningEffort: true }), api: "openai-completions" },
  "responses-basic": { label: "Responses \u4E09\u6863", description: "\u9002\u7528\u4E8E\u652F\u6301 low\u3001medium\u3001high \u7684 Responses \u63A5\u53E3\u3002", efforts: THREE2, api: "openai-responses", apis: RESPONSES_APIS },
  responses: { label: "Responses \u56DB\u6863\uFF08\u542B xhigh\uFF09", description: "\u63A5\u53E3\u9700\u989D\u5916\u652F\u6301 xhigh\u3002", efforts: FOUR2, api: "openai-responses", apis: RESPONSES_APIS },
  "responses-max": { label: "Responses \u4E94\u6863\uFF08\u542B max\uFF09", description: "\u9002\u7528\u4E8E\u660E\u786E\u652F\u6301 low \u81F3 max \u7684\u6A21\u578B\u6216\u4E2D\u8F6C\u63A5\u53E3\u3002", efforts: FIVE2, api: "openai-responses", apis: RESPONSES_APIS },
  "responses-none": { label: "Responses \u53EF\u5173\u95ED / \u6781\u4F4E / \u56DB\u6863", description: "\u63A5\u53E3\u9700\u652F\u6301 none\u3001minimal \u53CA xhigh\u3002", efforts: { off: "none", minimal: "minimal", ...FOUR2 }, api: "openai-responses", apis: RESPONSES_APIS },
  deepseek: { label: "DeepSeek \u601D\u8003\u5F00\u5173 / \u9AD8\u3001\u6700\u9AD8", description: "\u9002\u7528\u4E8E\u652F\u6301 high\u3001max \u548C\u601D\u8003\u5F00\u5173\u7684 DeepSeek \u517C\u5BB9\u63A5\u53E3\u3002", efforts: { off: null, high: "high", max: "max" }, compat: completions("deepseek", { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), api: "openai-completions" },
  "deepseek-flash": { label: "DeepSeek \u601D\u8003\u5F00\u5173 / \u4F4E\u3001\u9AD8\u3001\u6700\u9AD8", description: "\u9002\u7528\u4E8E\u652F\u6301 low\u3001high\u3001max \u548C\u601D\u8003\u5F00\u5173\u7684 DeepSeek \u517C\u5BB9\u63A5\u53E3\u3002", efforts: { off: null, low: "low", high: "high", max: "max" }, compat: completions("deepseek", { supportsReasoningEffort: true, requiresReasoningContentOnAssistantMessages: true }), api: "openai-completions" },
  "deepseek-toggle": { label: "DeepSeek / Kimi \u601D\u8003\u5F00\u5173", description: "\u53EA\u53D1\u9001\u601D\u8003\u5F00\u5173\uFF0C\u4E0D\u53D1\u9001 reasoning_effort\u3002", efforts: TOGGLE2, compat: completions("deepseek", { requiresReasoningContentOnAssistantMessages: true }), api: "openai-completions" },
  "anthropic-adaptive": { label: "Claude \u81EA\u9002\u5E94\u56DB\u6863\uFF08\u542B max\uFF09", description: "\u9002\u7528\u4E8E\u652F\u6301 adaptive thinking \u7684 Claude \u6A21\u578B\u6216\u517C\u5BB9\u63A5\u53E3\u3002", efforts: { off: null, ...THREE2, max: "max" }, compat: { forceAdaptiveThinking: true }, api: "anthropic-messages" },
  "anthropic-xhigh": { label: "Claude \u81EA\u9002\u5E94\u4E94\u6863\uFF08\u542B xhigh / max\uFF09", description: "\u6A21\u578B\u6216\u4E2D\u8F6C\u63A5\u53E3\u9700\u660E\u786E\u652F\u6301 xhigh\u3002", efforts: { off: null, ...FIVE2 }, compat: { forceAdaptiveThinking: true }, api: "anthropic-messages" },
  "anthropic-budget": { label: "Claude \u4F20\u7EDF\u601D\u8003\u9884\u7B97", description: "\u9002\u7528\u4E8E\u4F7F\u7528 budget_tokens \u7684\u4F20\u7EDF\u6269\u5C55\u601D\u8003\u63A5\u53E3\u3002", efforts: BUDGET, compat: { forceAdaptiveThinking: false }, api: "anthropic-messages" },
  "zai-toggle": { label: "GLM / \u667A\u8C31 \u601D\u8003\u5F00\u5173", description: "\u53D1\u9001 thinking \u5F00\u5173\u5E76\u4FDD\u7559\u63A8\u7406\u5185\u5BB9\uFF0C\u4E0D\u53D1\u9001\u5F3A\u5EA6\u3002", efforts: TOGGLE2, compat: completions("zai", { requiresReasoningContentOnAssistantMessages: true }), api: "openai-completions" },
  "qwen-toggle": { label: "Qwen / \u767E\u70BC \u601D\u8003\u5F00\u5173", description: "\u9002\u7528\u4E8E\u4F7F\u7528 enable_thinking \u7684\u63A5\u53E3\u3002", efforts: TOGGLE2, compat: completions("qwen"), api: "openai-completions" },
  "qwen-budget": { label: "Qwen / \u767E\u70BC \u601D\u8003\u9884\u7B97", description: "\u9002\u7528\u4E8E\u540C\u65F6\u652F\u6301 enable_thinking \u548C thinking_budget \u7684\u63A5\u53E3\u3002", efforts: BUDGET, compat: completions("qwen", { supportsThinkingTokenBudget: true, thinkingTokenBudgetField: "thinking_budget" }), api: "openai-completions" },
  "qwen-chat-template": { label: "Qwen \u672C\u5730\u670D\u52A1\uFF08\u4FDD\u7559\u601D\u8003\uFF09", description: "\u9002\u7528\u4E8E\u652F\u6301 chat_template_kwargs \u4E0E preserve_thinking \u7684\u672C\u5730\u670D\u52A1\u3002", efforts: TOGGLE2, compat: completions("qwen-chat-template"), api: "openai-completions" },
  "string-thinking": { label: "\u901A\u7528\u5B57\u7B26\u4E32\u601D\u8003\uFF08thinking\uFF09", description: "\u901A\u8FC7\u9876\u5C42 thinking \u5B57\u7B26\u4E32\u53D1\u9001\u6863\u4F4D\uFF0C\u9002\u7528\u4E8E\u81EA\u5E26\u8BE5\u53C2\u6570\u7684\u63A8\u7406\u670D\u52A1\u3002", efforts: { off: "none", ...THREE2 }, compat: completions("string-thinking"), api: "openai-completions" },
  "ant-ling": { label: "\u8682\u8681 Ring / Ling \u4E24\u6863", description: "\u901A\u8FC7\u9876\u5C42 reasoning.effort \u53D1\u9001\u5F3A\u5EA6\uFF1B\u4EC5\u9AD8\u3001\u6781\u9AD8\u4E24\u6863\u3002", efforts: { high: "high", xhigh: "xhigh" }, compat: completions("openrouter"), api: "openai-completions" },
  "chat-template": { label: "vLLM / SGLang \u601D\u8003\u5F00\u5173", description: "\u901A\u8FC7 chat_template_kwargs.enable_thinking \u5207\u6362\u3002", efforts: TOGGLE2, compat: completions("chat-template", { chatTemplateKwargs: { enable_thinking: { $var: "thinking.enabled" } } }), api: "openai-completions" },
  "chat-template-budget": { label: "vLLM / SGLang \u601D\u8003\u9884\u7B97", description: "\u670D\u52A1\u7AEF\u6A21\u677F\u9700\u652F\u6301 thinking_budget \u53C2\u6570\u3002", efforts: BUDGET, compat: completions("chat-template", { chatTemplateKwargs: { enable_thinking: { $var: "thinking.enabled" }, thinking_budget: { $var: "thinking.budget", omitWhenOff: true } } }), api: "openai-completions" },
  openrouter: { label: "OpenRouter \u56DB\u6863 / \u5173\u95ED", description: "\u901A\u8FC7\u5D4C\u5957 reasoning.effort \u53D1\u9001\u5F3A\u5EA6\uFF1B\u5177\u4F53\u6863\u4F4D\u4EE5\u6240\u9009\u6A21\u578B\u4E3A\u51C6\u3002", efforts: { off: "none", ...FOUR2 }, compat: completions("openrouter"), api: "openai-completions" },
  "together-toggle": { label: "Together \u601D\u8003\u5F00\u5173", description: "\u9002\u7528\u4E8E\u4F7F\u7528 reasoning.enabled \u7684\u63A5\u53E3\u3002", efforts: TOGGLE2, compat: completions("together"), api: "openai-completions" },
  baseten: { label: "Baseten \u601D\u8003\u5F00\u5173 / \u4E09\u6863", description: "\u63A5\u53E3\u9700\u652F\u6301 chat_template_args.enable_thinking \u4E0E reasoning_effort\u3002", efforts: { off: null, ...THREE2 }, compat: completions("baseten", { supportsReasoningEffort: true, chatTemplateArgs: { enable_thinking: { $var: "thinking.enabled" } } }), api: "openai-completions" },
  disabled: { label: "\u4E0D\u652F\u6301\u63A8\u7406", description: "\u5173\u95ED\u672C\u6A21\u578B\u7684\u63A8\u7406\u80FD\u529B\u58F0\u660E\u3002", efforts: false }
};
var REASONING_COMPAT_KEYS = ["thinkingFormat", "supportsReasoningEffort", "requiresReasoningContentOnAssistantMessages", "thinkingTokenBudgetField", "supportsThinkingTokenBudget", "forceAdaptiveThinking", "chatTemplateKwargs", "chatTemplateArgs"];
var isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var asModel = (entry) => typeof entry === "string" ? { id: entry } : entry;
var sameValue = (a, b) => {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((value, index) => sameValue(value, b[index]));
  if (!isObject(a) || !isObject(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => Object.hasOwn(b, key) && sameValue(a[key], b[key]));
};
function compatiblePresets(api) {
  return Object.entries(PRESETS).filter(([, preset]) => !api || !preset.api || (preset.apis ?? [preset.api]).includes(api));
}
function modelPresets(profile, entry) {
  const actual = modelRule(profile, entry);
  const identity = modelIdentity(entry).split(":")[0];
  const transport = endpointKind(profile);
  const entries = MODEL_TEMPLATES.flatMap((template) => {
    const rule = modelRule(profile, template.modelId);
    if (!rule) return [];
    const compat = rule.api === "openai-completions" ? completions(rule.compat?.thinkingFormat ?? "openai", rule.compat) : rule.compat;
    const note = transport === "together" ? "\u5F53\u524D Together \u63A5\u53E3\u4EC5\u914D\u7F6E\u601D\u8003\u5F00\u5173\uFF0C\u4E0D\u63D0\u4F9B\u5206\u6863\u3002" : transport === "openrouter" ? "\u4F7F\u7528 OpenRouter \u7684 reasoning.effort \u53C2\u6570\u3002" : transport === "qwen" ? "\u4F7F\u7528\u767E\u70BC\u7684\u6A21\u578B\u6863\u4F4D\u4E0E enable_thinking \u53C2\u6570\u3002" : "";
    return [[template.id, {
      ...template,
      ...rule,
      compat,
      label: template.label,
      description: template.description + (note ? " " + note : ""),
      recommended: Boolean(actual && matchesModelTemplate(template, entry) && sameValue(actual.efforts, rule.efforts) && sameValue(actual.compat, rule.compat))
    }]];
  });
  const recommended = entries.find(([, preset]) => preset.recommended && [preset.modelId, ...preset.aliases].some((id) => id.toLowerCase() === identity)) ?? entries.find(([, preset]) => preset.recommended);
  if (!recommended) return entries;
  for (const entry2 of entries) entry2[1].recommended = entry2 === recommended;
  return [recommended, ...entries.filter((entry2) => entry2 !== recommended)];
}
function matchesPreset(profile, model, preset) {
  if (!sameValue(model.reasoningEfforts, preset.efforts)) return false;
  if (preset.efforts === false) return true;
  const compat = { ...profile.compat, ...model.compat };
  return REASONING_COMPAT_KEYS.every((key) => {
    const expected = preset.compat?.[key];
    const actual = compat[key];
    return expected === void 0 ? actual === void 0 || isObject(actual) && !Object.keys(actual).length : sameValue(actual, expected);
  });
}
function identifyModelPreset(profile, entry) {
  const model = asModel(entry);
  if (!isObject(model)) return "";
  return modelPresets(profile, model).find(([, preset]) => preset.recommended && matchesPreset(profile, model, preset))?.[0] ?? "";
}
function identifyPreset(profile, entry) {
  const model = asModel(entry);
  if (!isObject(model)) return "";
  return compatiblePresets(profile.api).find(([, preset]) => matchesPreset(profile, model, preset))?.[0] ?? "";
}
function presetOps(route, profile, index, presetId, preferred = "medium") {
  const preset = modelPresets(profile, profile.models?.[index]).find(([id]) => id === presetId)?.[1] ?? compatiblePresets(profile.api).find(([id]) => id === presetId)?.[1];
  if (!preset) throw new Error("\u6B64\u6A21\u677F\u4E0E\u4F9B\u5E94\u5546\u63A5\u53E3\u534F\u8BAE\u4E0D\u517C\u5BB9\u3002");
  return capabilityOps(route, profile, index, preset, preferred);
}
function automaticPresetOps(route, profile, index, preferred = "medium", catalog = []) {
  const target = asModel(profile.models?.[index]);
  const automatic = automaticModel(catalog, route, profile, { id: target?.id });
  if (!automatic) throw new Error("\u672A\u627E\u5230\u8BE5\u6A21\u578B\u4E0E\u63A5\u53E3\u534F\u8BAE\u7684\u5339\u914D\u89C4\u5219\uFF0C\u8BF7\u624B\u52A8\u9009\u62E9\u80FD\u529B\u6A21\u677F\u3002");
  return capabilityOps(route, profile, index, automatic, preferred);
}
function strengthSelection(profile, entry) {
  const model = asModel(entry);
  const configured = isObject(model) && Object.hasOwn(model, "reasoningEfforts");
  const automatic = configured ? void 0 : automaticModel([], "", profile, model);
  const efforts = configured ? model.reasoningEfforts : automatic?.efforts;
  const available = levelsFromEfforts(efforts);
  return { available, selected: [...available], efforts, automatic };
}
function strengthOps(route, profile, index, selected, preferred = "medium") {
  if (!Array.isArray(profile.models) || !Number.isInteger(index) || index < 0 || index >= profile.models.length) throw new Error("\u6A21\u578B\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002");
  const target = asModel(profile.models[index]);
  const selection = strengthSelection(profile, target);
  if (!Array.isArray(selected) || !selected.length) throw new Error("\u8BF7\u81F3\u5C11\u52FE\u9009\u4E00\u4E2A\u5F3A\u5EA6\u3002");
  if (new Set(selected).size !== selected.length || selected.some((level) => !selection.available.includes(level))) throw new Error("\u6240\u9009\u5F3A\u5EA6\u4E0D\u53EF\u7528\uFF0C\u8BF7\u5237\u65B0\u6216\u91CD\u65B0\u9009\u62E9\u80FD\u529B\u6A21\u677F\u3002");
  const efforts = selected.every((level) => level === "off") ? false : Object.fromEntries(LEVELS.filter((level) => selected.includes(level)).map((level) => [level, selection.efforts[level]]));
  if (selection.automatic) return capabilityOps(route, profile, index, { ...selection.automatic, efforts }, preferred);
  const next = { ...profile, models: [...profile.models] };
  next.models[index] = { ...target, reasoningEfforts: efforts };
  const ops = [{ op: "set", path: ["providers", route, "models", String(index)], value: next.models[index] }];
  repairDefault(ops, route, profile, next, preferred);
  return ops;
}
function upstreamOps(route, profile, index, advertised, selected, preferred = "medium") {
  if (advertised?.status !== "ready") throw new Error("\u8BF7\u5148\u8BFB\u53D6\u4E0A\u6E38\u516C\u5E03\u7684\u63A8\u7406\u6863\u4F4D\u3002");
  const available = levelsFromEfforts(advertised.efforts);
  if (!Array.isArray(selected) || !selected.length || new Set(selected).size !== selected.length || selected.some((level) => !available.includes(level))) throw new Error("\u8BF7\u9009\u62E9\u4E0A\u6E38\u5B9E\u9645\u516C\u5E03\u7684\u81F3\u5C11\u4E00\u4E2A\u6863\u4F4D\u3002");
  const efforts = selected.every((level) => level === "off") ? false : Object.fromEntries(LEVELS.filter((level) => selected.includes(level)).map((level) => [level, advertised.efforts[level]]));
  return capabilityOps(route, profile, index, { efforts, compat: advertised.compat, api: profile.api }, preferred);
}
function upstreamRemoteContribution() {
  const string = { mode: "strict", typeSymbol: "string", create: () => ({ parse(value) {
    if (typeof value !== "string" || !value || value.length > 512) throw new Error("\u65E0\u6548\u7684\u6A21\u578B\u5730\u5740\u3002");
    return value;
  } }) };
  const integer = { mode: "strict", typeSymbol: "number", create: () => ({ parse(value) {
    if (!Number.isSafeInteger(value) || value < 0) throw new Error("\u65E0\u6548\u7684\u914D\u7F6E\u7248\u672C\u3002");
    return value;
  } }) };
  return { package: "dsh-auto-reasoning", descriptors: [{
    id: "dsh-auto-reasoning#autoReasoningUpstream/read",
    service: "autoReasoningUpstream",
    namespace: "autoReasoningUpstream",
    method: "read",
    invocation: { kind: "direct" },
    parameters: ["ns", "route", "modelId", "revision"].map((name) => ({ name, wire: name, source: "json", codec: name === "revision" ? integer : string })),
    result: { mode: "strict", typeSymbol: "UpstreamReasoning", create: () => ({ parse(value) {
      if (!isObject(value) || !["ready", "unavailable"].includes(value.status)) throw new Error("\u65E0\u6548\u7684\u4E0A\u6E38\u80FD\u529B\u54CD\u5E94\u3002");
      if (value.status === "ready" && !levelsFromEfforts(value.efforts).length) throw new Error("\u65E0\u6548\u7684\u4E0A\u6E38\u6863\u4F4D\u3002");
      return value;
    } }) }
  }] };
}
function repairDefault(ops, route, profile, next, preferred) {
  const common = commonLevels([], route, next);
  if (!profile.reasoning || !common.includes(profile.reasoning)) {
    const effort = chooseDefault(preferred, common);
    if (effort !== void 0) ops.push({ op: "set", path: ["providers", route, "reasoning"], value: effort });
    else if (profile.reasoning !== void 0) ops.push({ op: "unset", path: ["providers", route, "reasoning"] });
  }
}
function capabilityOps(route, profile, index, preset, preferred) {
  if (!Array.isArray(profile.models) || !Number.isInteger(index) || index < 0 || index >= profile.models.length) throw new Error("\u6A21\u578B\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002");
  const target = asModel(profile.models[index]);
  if (!isObject(target) || typeof target.id !== "string") throw new Error("\u6A21\u578B\u914D\u7F6E\u65E0\u6548\u3002");
  const ops = [];
  const next = { ...profile, models: [...profile.models] };
  const inherited = Object.fromEntries(REASONING_COMPAT_KEYS.filter((key) => profile.compat?.[key] !== void 0).map((key) => [key, profile.compat[key]]));
  for (const key of Object.keys(inherited)) ops.push({ op: "unset", path: ["providers", route, "compat", key] });
  for (const [position, entry] of profile.models.entries()) {
    const model = asModel(entry);
    if (!isObject(model)) throw new Error("\u6A21\u578B\u914D\u7F6E\u65E0\u6548\u3002");
    if (position !== index && !Object.keys(inherited).length) continue;
    const compat = { ...inherited, ...model.compat };
    if (position === index) {
      for (const key of REASONING_COMPAT_KEYS) delete compat[key];
      Object.assign(compat, structuredClone(preset.compat ?? {}));
    }
    const normalized = { ...model, ...position === index ? { reasoningEfforts: structuredClone(preset.efforts) } : {} };
    if (Object.keys(compat).length) normalized.compat = compat;
    else delete normalized.compat;
    next.models[position] = normalized;
    ops.push({ op: "set", path: ["providers", route, "models", String(position)], value: normalized });
  }
  if (!profile.api && preset.api) {
    next.api = preset.api;
    ops.push({ op: "set", path: ["providers", route, "api"], value: preset.api });
  }
  repairDefault(ops, route, profile, next, preferred);
  return ops;
}
function levelsFromEfforts(efforts) {
  if (efforts === false) return ["off"];
  if (!efforts || typeof efforts !== "object") return [];
  return LEVELS.filter((level) => Object.hasOwn(efforts, level));
}
function catalogEfforts(model) {
  if (!model?.reasoning) return false;
  const efforts = {};
  for (const level of LEVELS) {
    const wire = model.thinkingLevelMap?.[level];
    if (wire === null || (level === "xhigh" || level === "max") && wire === void 0) continue;
    const fallback = level === "minimal" && model.api === "anthropic-messages" && model.compat?.forceAdaptiveThinking ? "low" : level;
    efforts[level] = wire ?? (level === "off" ? null : fallback);
  }
  return efforts;
}
function canonicalProvider(id) {
  if (typeof id !== "string") return void 0;
  const bare = modelIdentity(id);
  if (/^(gpt-|o[1-9](?:-|$)|chatgpt-)/.test(bare)) return "openai";
  if (/^deepseek-/.test(bare)) return "deepseek";
  if (/^claude-/.test(bare)) return "anthropic";
  if (/^gemini-/.test(bare)) return "google";
  if (/^qwen/.test(bare)) return "alibaba";
  if (/^glm-/.test(bare)) return "zai";
  if (/^kimi-/.test(bare)) return "moonshot";
  return void 0;
}
function findCatalogModel(catalog, route, profile, entry) {
  const id = typeof entry === "string" ? entry : entry?.id;
  if (typeof id !== "string") return void 0;
  const api = profile.api;
  const bare = modelIdentity(id);
  const preferred = canonicalProvider(id);
  const candidates = catalog.filter((m) => m.id.toLowerCase() === id.toLowerCase() || preferred && m.provider === preferred && m.id.toLowerCase() === bare);
  const compatible = candidates.filter((m) => !api || m.api === api || preferred === "openai" && api === "openai-completions" && m.api === "openai-responses");
  return compatible.find((m) => m.provider === route && m.id === id) ?? compatible.find((m) => m.provider === preferred) ?? (compatible.length === 1 ? compatible[0] : void 0);
}
function automaticModel(catalog, route, profile, entry) {
  const model = asModel(entry);
  if (!isObject(model) || typeof model.id !== "string") return void 0;
  const source = findCatalogModel(catalog, route, profile, model);
  const rule = modelRule(profile, model);
  if (Object.hasOwn(model, "reasoningEfforts")) return { source: "configured", label: model.reasoningEfforts === false ? "\u5DF2\u5173\u95ED\u63A8\u7406\uFF0C\u81EA\u52A8\u914D\u7F6E\u4F1A\u4FDD\u7559" : "\u5DF2\u6709\u80FD\u529B\u914D\u7F6E\uFF0C\u81EA\u52A8\u914D\u7F6E\u4F1A\u4FDD\u7559", api: profile.api ?? source?.api ?? rule?.api, efforts: model.reasoningEfforts };
  if (source) {
    const api = profile.api ?? source.api;
    const fromCatalog = { source: "catalog", label: "\u5185\u7F6E\u6A21\u578B\u76EE\u5F55\uFF1A" + source.id, api, efforts: catalogEfforts(source), compat: reasoningCompat(source, api) };
    const endpoint = endpointKind(profile);
    const wireOverride = ["openrouter", "together", "qwen"].includes(endpoint) || endpoint === "local" && rule?.family === "qwen";
    const knownModelWithoutEfforts = rule && rule.api === api && !rule.inferred && !source.thinkingLevelMap && ["openai", "anthropic", "google"].includes(rule.family);
    const chatWireOverride = api === "openai-completions" && (wireOverride || !source.thinkingLevelMap && !fromCatalog.compat?.thinkingFormat);
    if (source.reasoning && rule && (knownModelWithoutEfforts || chatWireOverride)) return { ...rule, source: "rule", label: "\u6A21\u578B\u89C4\u5219\uFF1A" + rule.label };
    return fromCatalog;
  }
  return rule ? { ...rule, source: "rule", label: (rule.inferred ? "\u7CFB\u5217\u5339\u914D\uFF1A" : "\u6A21\u578B\u89C4\u5219\uFF1A") + rule.label } : void 0;
}
function capabilities(catalog, route, profile, entry) {
  if (isObject(entry) && Object.hasOwn(entry, "reasoningEfforts")) return entry.reasoningEfforts;
  const model = findCatalogModel(catalog, route, profile, entry);
  return model ? catalogEfforts(model) : void 0;
}
function commonLevels(catalog, route, profile) {
  const models = profile.models?.length ? profile.models : catalog.filter((m) => m.provider === route).map((model) => ({ ...model, ...profile.modelOverrides?.[model.id] }));
  if (!models.length) return [];
  return models.reduce((common, entry) => {
    const offered = levelsFromEfforts(capabilities(catalog, route, profile, entry));
    return common.filter((level) => offered.includes(level));
  }, LEVELS);
}
function chooseDefault(preferred, supported) {
  if (preferred === "provider" || !LEVELS.includes(preferred) || !supported.length) return void 0;
  if (supported.includes(preferred)) return preferred;
  if (preferred === "off") return void 0;
  return supported.filter((level) => level !== "off").sort((a, b) => Math.abs(LEVELS.indexOf(a) - LEVELS.indexOf(preferred)) - Math.abs(LEVELS.indexOf(b) - LEVELS.indexOf(preferred)) || LEVELS.indexOf(b) - LEVELS.indexOf(a))[0];
}
function reasoningCompat(source, api) {
  if (source.provider === "openai" && api === "openai-completions") return { thinkingFormat: "openai", supportsReasoningEffort: true };
  const keys = api === "anthropic-messages" ? ["forceAdaptiveThinking"] : api === "openai-completions" ? REASONING_COMPAT_KEYS.filter((key) => key !== "forceAdaptiveThinking") : [];
  return Object.fromEntries(keys.filter((key) => source.compat?.[key] !== void 0).map((key) => [key, source.compat[key]]));
}
function assembleProviders(providers, catalog, preferred = "medium") {
  const changes = [];
  for (const [route, profile] of Object.entries(providers ?? {})) {
    if (!profile || typeof profile !== "object") continue;
    const desired = typeof preferred === "function" ? preferred(route) : preferred;
    let changed = false;
    const next = { ...profile };
    if (Array.isArray(profile.models) && profile.models.length) {
      if (!profile.api) {
        const policies = profile.models.map((entry) => automaticModel(catalog, route, profile, entry));
        const apis = new Set(policies.map((policy) => policy?.api));
        if (apis.size === 1 && ["openai-completions", "openai-responses", "anthropic-messages"].includes(policies[0]?.api)) {
          next.api = policies[0].api;
          changed = true;
        } else if (!catalog.some((model) => model.provider === route)) continue;
      }
      next.models = profile.models.map((entry) => {
        const model = typeof entry === "string" ? { id: entry } : entry;
        if (!model || typeof model !== "object" || Object.hasOwn(model, "reasoningEfforts")) return entry;
        const source = automaticModel(catalog, route, next, model);
        if (!source || source.source === "configured") return entry;
        const compat = Object.fromEntries(Object.entries(source.compat ?? {}).filter(([key]) => profile.compat?.[key] === void 0 && model.compat?.[key] === void 0));
        changed = true;
        return { ...model, reasoningEfforts: structuredClone(source.efforts), ...Object.keys(compat).length ? { compat: { ...compat, ...model.compat } } : {} };
      });
    }
    if (profile.reasoning === void 0 && desired !== "provider") {
      const effort = chooseDefault(desired, commonLevels(catalog, route, next));
      if (effort !== void 0 && effort !== "off") {
        next.reasoning = effort;
        changed = true;
      } else if (effort === "off" && desired === "off") {
        next.reasoning = effort;
        changed = true;
      }
    }
    if (changed) changes.push({ route, profile: next });
  }
  return changes;
}
function automaticOps(route, profile, preferred = "medium", catalog = []) {
  if (!isObject(profile)) return [];
  const [change] = assembleProviders({ [route]: profile }, catalog, preferred);
  if (!change) return [];
  const ops = [];
  for (const key of ["api", "models", "reasoning"]) {
    if (!sameValue(change.profile[key], profile[key]) && change.profile[key] !== void 0) ops.push({ op: "set", path: ["providers", route, key], value: change.profile[key] });
  }
  return ops;
}
function mergeConfig(base, patch) {
  const plain = (value) => value && typeof value === "object" && !Array.isArray(value);
  if (!plain(base) || !plain(patch)) return structuredClone(patch);
  const out = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
    out[key] = plain(out[key]) && plain(value) ? mergeConfig(out[key], value) : structuredClone(value);
  }
  return out;
}

// src/shared/i18n.ts
var MESSAGES = {
  zh: {
    "brand.name": "\u6301\u7EED\u6A21\u5F0F",
    "brand.short": "\u6301\u7EED",
    "pill.enableTitle": "\u5F00\u542F\u6301\u7EED\u6A21\u5F0F\uFF08GPT-6.3a \u98CE\u683C\u81EA\u4E3B\u957F\u65F6\u5FAA\u73AF\uFF09",
    "pill.activeTitle": "\u6301\u7EED\u6A21\u5F0F\u5DF2\u6FC0\u6D3B \u2014 \u70B9\u51FB\u67E5\u770B\u6216\u8C03\u6574\u9884\u7B97",
    "pill.armed": "\u5F85\u547D",
    "popover.title": "\u6301\u7EED\u6A21\u5F0F (Persistent Mode)",
    "popover.subtitle": "\u8BBE\u5B9A\u65F6\u95F4\u9884\u7B97\uFF0C\u8BA9 AI \u8DE8\u8F6E\u81EA\u4E3B\u89C4\u5212\u3001\u9A8C\u8BC1\u3001\u7EA0\u9519\u76F4\u81F3\u5B8C\u6210\u9A8C\u6536",
    "popover.duration": "\u65F6\u95F4\u9884\u7B97",
    "popover.customMinutes": "\u81EA\u5B9A\u4E49 (\u5206\u949F)",
    "popover.maxTurns": "\u6700\u5927\u8F6E\u6B21",
    "popover.selfAudit": "\u5B8C\u7ED3\u524D\u5F3A\u5236\u81EA\u68C0\u590D\u6838",
    "popover.selfAuditHint": "\u9996\u6B21\u8C03\u7528\u5B8C\u7ED3\u5DE5\u5177\u65F6\u89E6\u53D1\u4E00\u6B21\u6279\u5224\u5F0F\u590D\u6838\uFF0C\u9632\u6B62\u8FC7\u65E9\u4EA4\u5377",
    "popover.armBtn": "\u6FC0\u6D3B\u6301\u7EED\u6A21\u5F0F",
    "popover.startNowBtn": "\u7ACB\u5373\u542F\u52A8",
    "popover.disarmBtn": "\u53D6\u6D88\u6301\u7EED\u6A21\u5F0F",
    "popover.stopBtn": "\u505C\u6B62\u6301\u7EED\u6A21\u5F0F",
    "popover.pauseBtn": "\u6682\u505C",
    "popover.resumeBtn": "\u7EE7\u7EED\u8FD0\u884C",
    "popover.extend30": "+30m",
    "popover.extend60": "+1h",
    "popover.costNotice": "\u63D0\u793A\uFF1A\u6301\u7EED\u6A21\u5F0F\u4F1A\u8FDE\u7EED\u591A\u8F6E\u6D88\u8017 Token\uFF0C\u5EFA\u8BAE\u660E\u786E\u76EE\u6807\u5E76\u5408\u7406\u8BBE\u5B9A\u9884\u7B97\u3002",
    "astra.persistent": "Persistent",
    "astra.quotaWarning": "\u4F7F\u7528\u989D\u5EA6\u6D88\u8017\u66F4\u5FEB",
    "astra.holdToEnable": "\u7EE7\u7EED\u6309\u4F4F\u5373\u53EF\u542F\u7528",
    "astra.dragToDisable": "\u5411\u5DE6\u62D6\u51FA \u221E \u5373\u53EF\u5173\u95ED\u6301\u7EED\u6A21\u5F0F",
    "astra.budgetSubtitle": "\u6301\u7EED\u9884\u7B97 {budget} \xB7 \u6700\u591A {turns} \u8F6E",
    "astra.selectModel": "\u5207\u6362\u6A21\u578B",
    "astra.searchModels": "\u641C\u7D22\u6A21\u578B\u2026",
    "astra.noModels": "\u6682\u65E0\u53EF\u5207\u6362\u6A21\u578B",
    "astra.noMatchingModels": "\u6CA1\u6709\u5339\u914D\u7684\u6A21\u578B",
    "astra.loadingModels": "\u6B63\u5728\u52A0\u8F7D\u6A21\u578B\u2026",
    "astra.chooseModel": "\u9009\u62E9\u6A21\u578B",
    "astra.effortPillAria": "\u63A8\u7406\u5F3A\u5EA6\u4E0E\u6301\u7EED\u6A21\u5F0F\uFF0C\u5F53\u524D {label}",
    "astra.modelTriggerAria": "\u5207\u6362\u6A21\u578B\uFF0C\u5F53\u524D {model}",
    "astra.tuneTooltip": "\u8C03\u6574\u6301\u7EED\u6A21\u5F0F\u9884\u7B97\u3001\u8F6E\u6B21\u4E0E\u81EA\u68C0\u8BBE\u7F6E",
    "astra.resetTooltip": "\u6062\u590D\u9ED8\u8BA4\u9884\u7B97",
    "astra.extendTooltip": "\u5EF6\u957F 30 \u5206\u949F\u9884\u7B97",
    "astra.orbAriaEnable": "\u62D6\u52A8\u81F3\u6B64\u6309\u4F4F\u6216\u70B9\u51FB\u4EE5\u542F\u7528\u6301\u7EED\u6A21\u5F0F",
    "astra.orbAriaDisable": "\u6301\u7EED\u6A21\u5F0F\u5DF2\u542F\u7528\uFF0C\u5411\u5DE6\u62D6\u52A8\u6216\u70B9\u51FB\u4EE5\u5173\u95ED",
    "effort.off": "\u5173\u95ED",
    "effort.minimal": "\u6781\u4F4E",
    "effort.low": "\u4F4E",
    "effort.medium": "\u4E2D",
    "effort.high": "\u9AD8",
    "effort.xhigh": "\u6781\u9AD8",
    "effort.max": "\u6700\u9AD8",
    "status.inactive": "\u672A\u5F00\u542F",
    "status.armed": "\u5DF2\u5F85\u547D \xB7 \u53D1\u9001\u9996\u6761\u6D88\u606F\u5373\u542F\u52A8",
    "status.running": "\u6301\u7EED\u653B\u575A\u4E2D",
    "status.paused_user": "\u5DF2\u6682\u505C",
    "status.paused_need_input": "\u7B49\u5F85\u4F60\u7684\u56DE\u590D",
    "status.recovering": "\u6545\u969C\u6062\u590D\u4E2D",
    "status.completed": "\u5DF2\u9A8C\u6536\u5B8C\u6210",
    "status.stopped_budget": "\u9884\u7B97\u5DF2\u8017\u5C3D",
    "status.stopped_circuit_breaker": "\u5B89\u5168\u7194\u65AD\u5DF2\u89E6\u53D1",
    "status.stopped_user": "\u5DF2\u624B\u52A8\u505C\u6B62",
    "phase.planning": "\u89C4\u5212\u9636\u6BB5",
    "phase.working": "\u6267\u884C\u653B\u575A",
    "phase.auditing": "\u81EA\u68C0\u590D\u6838",
    "phase.wrapping_up": "\u6536\u5C3E\u51B2\u523A",
    "dock.turn": "\u8F6E\u6B21",
    "dock.remaining": "\u5269\u4F59",
    "dock.elapsed": "\u5DF2\u7528",
    "dock.details": "\u8BE6\u60C5",
    "dock.collapse": "\u6536\u8D77",
    "dock.dismiss": "\u5173\u95ED",
    "dock.goalLabel": "\u6301\u7EED\u76EE\u6807",
    "dock.noGoalYet": "\u53D1\u9001\u4E0B\u4E00\u6761\u6D88\u606F\u5373\u53EF\u9501\u5B9A\u6301\u7EED\u76EE\u6807\u5E76\u5F00\u59CB\u81EA\u4E3B\u5FAA\u73AF",
    "dock.checkpointsTitle": "\u8FDB\u5EA6\u91CC\u7A0B\u7891",
    "dock.noCheckpoints": "\u5C1A\u672A\u8BB0\u5F55\u91CC\u7A0B\u7891",
    "dock.steeringTitle": "\u52A8\u6001\u8F6C\u5411\u8BB0\u5F55",
    "dock.verifiedTitle": "\u9A8C\u6536\u8BC1\u636E\u6E05\u5355",
    "dock.caveatsTitle": "\u9057\u7559\u6CE8\u610F\u4E8B\u9879",
    "dock.needInputTitle": "Agent \u9700\u8981\u4F60\u7684\u51B3\u7B56\u4EE5\u7EE7\u7EED\u63A8\u8FDB",
    "dock.recoveringMsg": "\u9047\u5230\u77AC\u65F6\u5F02\u5E38\uFF08{reason}\uFF09\uFF0C\u5C06\u5728 {delay} \u540E\u91CD\u8BD5\uFF08\u7B2C {attempt}/{max} \u6B21\uFF09",
    "dock.restartedNotice": "\u68C0\u6D4B\u5230 DSH \u5BBF\u4E3B\u91CD\u542F\uFF0C\u4E3A\u9632\u6B62\u610F\u5916\u6263\u8D39\u5DF2\u81EA\u52A8\u5B89\u5168\u6682\u505C\uFF0C\u70B9\u51FB\u201C\u7EE7\u7EED\u8FD0\u884C\u201D\u6062\u590D\u3002",
    "settings.title": "\u6301\u7EED\u6A21\u5F0F",
    "settings.subtitle": "\u914D\u7F6E GPT-6.3a \u98CE\u683C\u6301\u7EED\u8FD0\u884C\u5F15\u64CE\u7684\u9ED8\u8BA4\u9884\u7B97\u3001\u81EA\u68C0\u95E8\u7981\u4E0E\u5B89\u5168\u7194\u65AD\u7B56\u7565",
    "settings.defaultDuration": "\u9ED8\u8BA4\u65F6\u95F4\u9884\u7B97\uFF08\u5206\u949F\uFF09",
    "settings.maxDuration": "\u6700\u5927\u5141\u8BB8\u65F6\u957F\uFF08\u5206\u949F\uFF0C\u6700\u9AD8 1440\uFF09",
    "settings.maxTurns": "\u9ED8\u8BA4\u6700\u5927\u8F6E\u6B21",
    "settings.wrapUpLeadMinutes": "\u6536\u5C3E\u9884\u8B66\u63D0\u524D\u91CF\uFF08\u5206\u949F\uFF09",
    "settings.cooldownMs": "\u8F6E\u6B21\u95F4\u51B7\u5374\u5EF6\u8FDF\uFF08\u6BEB\u79D2\uFF09",
    "settings.maxConsecutiveErrors": "\u8FDE\u7EED\u9519\u8BEF\u7194\u65AD\u9608\u503C",
    "settings.maxStagnantTurns": "\u8FDE\u7EED\u505C\u6EDE\u7A7A\u8F6C\u7194\u65AD\u8F6E\u6B21",
    "settings.requireSelfAudit": "\u9ED8\u8BA4\u5F00\u542F\u201C\u5B8C\u7ED3\u524D\u5F3A\u5236\u81EA\u68C0\u590D\u6838\u201D",
    "settings.resumeOnStartup": "DSH \u91CD\u542F\u540E\u81EA\u52A8\u6062\u590D\u8FD0\u884C\u4E2D\u4F1A\u8BDD\uFF08\u8C28\u614E\u5F00\u542F\uFF09",
    "settings.notifications": "\u5B8C\u6210 / \u9700\u4EBA\u5DE5\u786E\u8BA4 / \u7194\u65AD\u65F6\u53D1\u9001\u6D4F\u89C8\u5668\u901A\u77E5",
    "settings.save": "\u4FDD\u5B58\u8BBE\u7F6E",
    "settings.saved": "\u5DF2\u4FDD\u5B58",
    "settings.reset": "\u6062\u590D\u9ED8\u8BA4",
    "settings.activeSessions": "\u5F53\u524D\u6D3B\u8DC3\u6301\u7EED\u4F1A\u8BDD",
    "settings.noActiveSessions": "\u5F53\u524D\u6CA1\u6709\u8FD0\u884C\u4E2D\u7684\u6301\u7EED\u6A21\u5F0F\u4F1A\u8BDD",
    "notify.completedTitle": "\u6301\u7EED\u6A21\u5F0F\u5DF2\u5B8C\u6210\u9A8C\u6536",
    "notify.needInputTitle": "\u6301\u7EED\u6A21\u5F0F\u9700\u8981\u4F60\u7684\u786E\u8BA4",
    "notify.stoppedTitle": "\u6301\u7EED\u6A21\u5F0F\u5DF2\u505C\u6B62"
  },
  en: {
    "brand.name": "Persistent Mode",
    "brand.short": "Persistent",
    "pill.enableTitle": "Enable Persistent Mode (GPT-6.3a style autonomous loop)",
    "pill.activeTitle": "Persistent Mode active \u2014 click to inspect or adjust budget",
    "pill.armed": "Armed",
    "popover.title": "Persistent Mode",
    "popover.subtitle": "Set a time budget for autonomous multi-turn planning, verification, and self-correction.",
    "popover.duration": "Time Budget",
    "popover.customMinutes": "Custom (min)",
    "popover.maxTurns": "Max Turns",
    "popover.selfAudit": "Require Self-Audit before finish",
    "popover.selfAuditHint": "Challenges the first finish call with an adversarial review pass",
    "popover.armBtn": "Enable Persistent Mode",
    "popover.startNowBtn": "Start Now",
    "popover.disarmBtn": "Turn Off",
    "popover.stopBtn": "Stop Persistent Mode",
    "popover.pauseBtn": "Pause",
    "popover.resumeBtn": "Resume",
    "popover.extend30": "+30m",
    "popover.extend60": "+1h",
    "popover.costNotice": "Note: Persistent mode executes autonomously across turns and increases token usage.",
    "astra.persistent": "Persistent",
    "astra.quotaWarning": "Uses quota faster",
    "astra.holdToEnable": "Keep holding to enable",
    "astra.dragToDisable": "Drag left out of \u221E to turn off",
    "astra.budgetSubtitle": "Budget {budget} \xB7 up to {turns} turns",
    "astra.selectModel": "Switch Model",
    "astra.searchModels": "Search models\u2026",
    "astra.noModels": "No selectable models",
    "astra.noMatchingModels": "No matching models",
    "astra.loadingModels": "Loading models\u2026",
    "astra.chooseModel": "Select model",
    "astra.effortPillAria": "Reasoning effort & Persistent Mode, current {label}",
    "astra.modelTriggerAria": "Switch model, current {model}",
    "astra.tuneTooltip": "Configure time budget, max turns & self-audit",
    "astra.resetTooltip": "Reset default budget",
    "astra.extendTooltip": "Extend budget by +30m",
    "astra.orbAriaEnable": "Drag and hold or click to enable Persistent Mode",
    "astra.orbAriaDisable": "Persistent Mode active \u2014 drag left or click to disable",
    "effort.off": "Off",
    "effort.minimal": "Minimal",
    "effort.low": "Low",
    "effort.medium": "Medium",
    "effort.high": "High",
    "effort.xhigh": "Extra High",
    "effort.max": "Max",
    "status.inactive": "Off",
    "status.armed": "Armed \xB7 Send prompt to begin",
    "status.running": "Persistent",
    "status.paused_user": "Paused",
    "status.paused_need_input": "Needs Input",
    "status.recovering": "Recovering",
    "status.completed": "Completed",
    "status.stopped_budget": "Budget Reached",
    "status.stopped_circuit_breaker": "Circuit Breaker",
    "status.stopped_user": "Stopped",
    "phase.planning": "Planning",
    "phase.working": "Working",
    "phase.auditing": "Self-Auditing",
    "phase.wrapping_up": "Wrapping Up",
    "dock.turn": "Turn",
    "dock.remaining": "Left",
    "dock.elapsed": "Elapsed",
    "dock.details": "Details",
    "dock.collapse": "Hide",
    "dock.dismiss": "Dismiss",
    "dock.goalLabel": "Persistent Goal",
    "dock.noGoalYet": "Send your next message to lock in the goal and start the autonomous loop.",
    "dock.checkpointsTitle": "Checkpoints",
    "dock.noCheckpoints": "No checkpoints recorded yet",
    "dock.steeringTitle": "Steering History",
    "dock.verifiedTitle": "Verified Criteria",
    "dock.caveatsTitle": "Remaining Caveats",
    "dock.needInputTitle": "Agent needs your input to continue",
    "dock.recoveringMsg": "Transient issue ({reason}) \u2014 retrying in {delay} (attempt {attempt}/{max})",
    "dock.restartedNotice": "Host restarted while this run was active. Safely paused to prevent surprise spend \u2014 click Resume to continue.",
    "settings.title": "Persistent Mode",
    "settings.subtitle": "Configure default time budgets, self-audit gates, and safety circuit breakers for autonomous loops.",
    "settings.defaultDuration": "Default Time Budget (minutes)",
    "settings.maxDuration": "Max Allowed Duration (minutes, up to 1440)",
    "settings.maxTurns": "Default Max Turns",
    "settings.wrapUpLeadMinutes": "Wrap-Up Lead Time (minutes)",
    "settings.cooldownMs": "Turn Cooldown (ms)",
    "settings.maxConsecutiveErrors": "Max Consecutive Errors",
    "settings.maxStagnantTurns": "Max Stagnant Turns",
    "settings.requireSelfAudit": "Require Self-Audit before persistent_finish",
    "settings.resumeOnStartup": "Auto-resume active sessions after host restart (use with caution)",
    "settings.notifications": "Desktop notifications on completion, input requests, or stops",
    "settings.save": "Save Settings",
    "settings.saved": "Saved",
    "settings.reset": "Reset Defaults",
    "settings.activeSessions": "Active Persistent Sessions",
    "settings.noActiveSessions": "No active persistent sessions",
    "notify.completedTitle": "Persistent Mode Completed",
    "notify.needInputTitle": "Persistent Mode Needs Your Input",
    "notify.stoppedTitle": "Persistent Mode Stopped"
  }
};
function detectBrowserLocale(explicitLocale) {
  const candidate = (explicitLocale ?? (typeof navigator !== "undefined" ? navigator.language : "") ?? "en").toLowerCase();
  return candidate.startsWith("zh") ? "zh" : "en";
}
function translate(locale, key, params) {
  const template = MESSAGES[locale][key] ?? MESSAGES.en[key] ?? key;
  if (!params) return template;
  return template.replace(
    /\{(\w+)\}/g,
    (_, name) => params[name] !== void 0 ? String(params[name]) : `{${name}}`
  );
}

// src/client/components/AstraModelEffortSeat.tsx
var import_react5 = require("react");
var import_react_dom3 = require("react-dom");

// src/client/components/AstraContextRing.tsx
var import_react2 = require("react");
var import_react_dom = require("react-dom");

// src/shared/types.ts
var DEFAULT_PERSISTENT_CONFIG = {
  defaultDurationMinutes: 60,
  maxDurationMinutes: 1440,
  maxTurns: 40,
  wrapUpLeadMinutes: 10,
  wrapUpLeadRatio: 0.15,
  requireSelfAudit: true,
  cooldownMs: 3e3,
  maxConsecutiveErrors: 5,
  maxStagnantTurns: 3,
  baseRetryDelayMs: 5e3,
  maxRetryDelayMs: 12e4,
  resumeOnStartup: false,
  enableBrowserNotifications: true
};
function isActivePersistentStatus(status) {
  return status === "armed" || status === "running" || status === "paused_user" || status === "paused_need_input" || status === "recovering";
}
function isTerminalPersistentStatus(status) {
  return status === "completed" || status === "stopped_budget" || status === "stopped_circuit_breaker" || status === "stopped_user";
}

// src/client/context-bridge.ts
var EMPTY_CONTEXT_SNAPSHOT = {
  available: false,
  hasOccupancy: false,
  percent: 0,
  usedTokens: null,
  contextWindow: null,
  remainingTokens: null,
  pressureTokens: null,
  projectedTokens: null,
  health: "idle",
  breakdown: null,
  usage: null
};
function formatCompactTokens(value) {
  if (!Number.isFinite(value) || value <= 0) return "0";
  if (value < 1e3) return String(Math.round(value));
  if (value < 1e6) {
    const k = value / 1e3;
    return k >= 100 ? `${Math.round(k)}K` : `${Math.round(k * 10) / 10}K`;
  }
  const m = value / 1e6;
  return m >= 100 ? `${Math.round(m)}M` : `${Math.round(m * 100) / 100}M`;
}
function classifyContextHealth(percent, hasOccupancy) {
  if (!hasOccupancy) return "idle";
  if (percent >= 90) return "critical";
  if (percent >= 75) return "high";
  if (percent >= 50) return "moderate";
  return "healthy";
}
function safeNumber(v) {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null;
}
function createSessionContextBridge(projections) {
  if (!projections || typeof projections.faceOf !== "function") {
    return {
      getSnapshot: () => EMPTY_CONTEXT_SNAPSHOT,
      subscribe: () => () => {
      }
    };
  }
  let pressureFace;
  let breakdownFace;
  let usageFace;
  try {
    pressureFace = projections.faceOf("contextPressure");
    breakdownFace = projections.faceOf("contextBreakdown");
    usageFace = projections.faceOf("tokenUsage");
  } catch {
  }
  let cachedRefs = [null, null, null];
  let cachedKey = "";
  let cachedSnap = {
    ...EMPTY_CONTEXT_SNAPSHOT,
    available: true
  };
  const getSnapshot = () => {
    const rawPressure = pressureFace?.getSnapshot();
    const rawBreakdown = breakdownFace?.getSnapshot();
    const rawUsage = usageFace?.getSnapshot();
    if (rawPressure === cachedRefs[0] && rawBreakdown === cachedRefs[1] && rawUsage === cachedRefs[2] && cachedKey !== "") {
      return cachedSnap;
    }
    const pressureTokens = safeNumber(rawPressure?.pressureTokens);
    const projectedTokens = safeNumber(rawPressure?.projectedTokens);
    const contextWindow = safeNumber(rawPressure?.contextWindow);
    const usedTokens = projectedTokens ?? pressureTokens;
    const hasOccupancy = usedTokens !== null && contextWindow !== null && contextWindow > 0;
    const percent = hasOccupancy ? Math.min(100, Math.round(usedTokens / contextWindow * 100)) : 0;
    const remainingTokens = hasOccupancy ? Math.max(0, contextWindow - usedTokens) : null;
    let breakdown = null;
    if (rawBreakdown && typeof rawBreakdown === "object") {
      const systemTokens = safeNumber(rawBreakdown.systemTokens) ?? 0;
      const toolsTokens = safeNumber(rawBreakdown.toolsTokens) ?? 0;
      const messageTokens = safeNumber(rawBreakdown.messageTokens) ?? 0;
      const totalTokens = systemTokens + toolsTokens + messageTokens;
      if (totalTokens > 0) {
        const scale = hasOccupancy ? percent : 0;
        breakdown = {
          systemTokens,
          toolsTokens,
          messageTokens,
          totalTokens,
          systemWidthPct: scale * (systemTokens / totalTokens),
          toolsWidthPct: scale * (toolsTokens / totalTokens),
          messageWidthPct: scale * (messageTokens / totalTokens)
        };
      }
    }
    let usage = null;
    if (rawUsage && typeof rawUsage === "object") {
      const uncachedInputTokens = safeNumber(rawUsage.uncachedInputTokens) ?? 0;
      const outputTokens = safeNumber(rawUsage.outputTokens) ?? 0;
      const cacheReadTokens = safeNumber(rawUsage.cacheReadTokens) ?? 0;
      const cacheWriteTokens = safeNumber(rawUsage.cacheWriteTokens) ?? 0;
      const totalInputTokens = uncachedInputTokens + cacheReadTokens + cacheWriteTokens;
      const totalTokens = totalInputTokens + outputTokens;
      if (totalTokens > 0) {
        usage = {
          uncachedInputTokens,
          outputTokens,
          cacheReadTokens,
          cacheWriteTokens,
          totalInputTokens,
          totalTokens,
          cacheHitRate: totalInputTokens > 0 ? Math.round(cacheReadTokens / totalInputTokens * 1e3) / 10 : null
        };
      }
    }
    const nextSnap = {
      available: true,
      hasOccupancy,
      percent,
      usedTokens,
      contextWindow,
      remainingTokens,
      pressureTokens,
      projectedTokens,
      health: classifyContextHealth(percent, hasOccupancy),
      breakdown,
      usage
    };
    const nextKey = JSON.stringify(nextSnap);
    cachedRefs = [rawPressure, rawBreakdown, rawUsage];
    if (nextKey === cachedKey) {
      return cachedSnap;
    }
    cachedKey = nextKey;
    cachedSnap = nextSnap;
    return cachedSnap;
  };
  return {
    getSnapshot,
    subscribe: (listener) => {
      const unsubs = [];
      if (pressureFace?.subscribe) unsubs.push(pressureFace.subscribe(listener));
      if (breakdownFace?.subscribe) unsubs.push(breakdownFace.subscribe(listener));
      if (usageFace?.subscribe) unsubs.push(usageFace.subscribe(listener));
      return () => {
        for (const fn of unsubs) {
          try {
            fn();
          } catch {
          }
        }
      };
    }
  };
}

// src/client/store.ts
var import_react = require("react");
function makeInactive(sessionId, config) {
  return {
    sessionId,
    goal: "",
    status: "inactive",
    phase: "planning",
    budgetMs: config.defaultDurationMinutes * 6e4,
    totalPausedMs: 0,
    turnCount: 0,
    maxTurns: config.maxTurns,
    requireSelfAudit: config.requireSelfAudit,
    auditRequested: false,
    checkpoints: [],
    steeringHistory: [],
    consecutiveErrors: 0,
    stagnationCount: 0,
    updatedAt: 0
  };
}
var PersistentClientStore = class {
  baseUrl;
  fetchFn;
  enableSse;
  getLocale;
  config = { ...DEFAULT_PERSISTENT_CONFIG };
  sessions = /* @__PURE__ */ new Map();
  fetchedSessions = /* @__PURE__ */ new Set();
  activeSessionsCache = [];
  configLoaded = false;
  serverOffsetMs = 0;
  listeners = /* @__PURE__ */ new Set();
  eventSource = null;
  reconnectTimer = null;
  reconnectAttempt = 0;
  disposed = false;
  // Shared 1-second clock tick for smooth countdown rendering
  tickNow = Date.now();
  tickTimer = null;
  tickListeners = /* @__PURE__ */ new Set();
  constructor(options = {}) {
    this.baseUrl = (options.baseUrl ?? "/api/plugins/persistent-mode").replace(/\/$/, "");
    this.fetchFn = options.fetchImpl ?? ((input, init) => globalThis.fetch(input, init));
    this.enableSse = options.enableSse ?? typeof EventSource !== "undefined";
    this.getLocale = options.getLocale ?? (() => detectBrowserLocale());
    if (this.enableSse) {
      this.connectSse();
    }
  }
  subscribe = (listener) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  subscribeTick = (listener) => {
    this.tickListeners.add(listener);
    this.ensureTickTimer();
    return () => {
      this.tickListeners.delete(listener);
      if (this.tickListeners.size === 0 && this.tickTimer !== null) {
        clearInterval(this.tickTimer);
        this.tickTimer = null;
      }
    };
  };
  getAdjustedNow = () => this.tickNow + this.serverOffsetMs;
  getConfigSnapshot = () => this.config;
  getActiveSessionsSnapshot = () => this.activeSessionsCache;
  getSessionSnapshot = (sessionId) => {
    const existing = this.sessions.get(sessionId);
    if (existing) return existing;
    const fallback = makeInactive(sessionId, this.config);
    this.sessions.set(sessionId, fallback);
    return fallback;
  };
  ensureSessionLoaded(sessionId) {
    if (!sessionId || this.fetchedSessions.has(sessionId) || this.disposed) return;
    this.fetchedSessions.add(sessionId);
    void this.fetchSession(sessionId);
  }
  ensureConfigLoaded() {
    if (this.configLoaded || this.disposed) return;
    this.configLoaded = true;
    void this.fetchConfig();
  }
  async fetchConfig() {
    try {
      const res = await this.fetchFn(`${this.baseUrl}/config`, { credentials: "same-origin" });
      if (!res.ok) return this.config;
      const data = await res.json();
      if (typeof data.serverTime === "number") {
        this.serverOffsetMs = data.serverTime - Date.now();
      }
      if (data.config) {
        this.config = data.config;
        this.emit();
      }
    } catch {
    }
    return this.config;
  }
  async fetchSession(sessionId) {
    try {
      const res = await this.fetchFn(
        `${this.baseUrl}/sessions/${encodeURIComponent(sessionId)}`,
        { credentials: "same-origin" }
      );
      if (!res.ok) return this.getSessionSnapshot(sessionId);
      const data = await res.json();
      if (typeof data.serverTime === "number") {
        this.serverOffsetMs = data.serverTime - Date.now();
      }
      if (data.state) {
        this.applySessionState(data.state, false);
      }
    } catch {
    }
    return this.getSessionSnapshot(sessionId);
  }
  async fetchActiveSessions() {
    try {
      const res = await this.fetchFn(`${this.baseUrl}/sessions?active=true`, {
        credentials: "same-origin"
      });
      if (!res.ok) return this.activeSessionsCache;
      const data = await res.json();
      if (typeof data.serverTime === "number") {
        this.serverOffsetMs = data.serverTime - Date.now();
      }
      if (Array.isArray(data.sessions)) {
        for (const s of data.sessions) {
          this.sessions.set(s.sessionId, s);
        }
        this.rebuildActiveCache();
        this.emit();
      }
    } catch {
    }
    return this.activeSessionsCache;
  }
  async arm(sessionId, input = {}) {
    return this.postSessionAction(sessionId, "arm", input);
  }
  async start(sessionId, input = {}) {
    return this.postSessionAction(sessionId, "start", input);
  }
  async pause(sessionId, abortTurn = false) {
    return this.postSessionAction(sessionId, "pause", { abortTurn });
  }
  async resume(sessionId, wake = true) {
    return this.postSessionAction(sessionId, "resume", { wake });
  }
  async extend(sessionId, input) {
    return this.postSessionAction(sessionId, "extend", input);
  }
  async steer(sessionId, instruction) {
    return this.postSessionAction(sessionId, "steer", { instruction, dispatch: true });
  }
  async stop(sessionId, abortTurn = false) {
    return this.postSessionAction(sessionId, "stop", { abortTurn });
  }
  async dismiss(sessionId) {
    return this.postSessionAction(sessionId, "dismiss", {});
  }
  async setUltra(sessionId, enabled, effort) {
    return this.postSessionAction(sessionId, "ultra", {
      enabled,
      ...effort !== void 0 ? { effort } : {}
    });
  }
  async compactSession(sessionId) {
    const res = await this.fetchFn(
      `${this.baseUrl}/sessions/${encodeURIComponent(sessionId)}/compact`,
      {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: "{}"
      }
    );
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error ?? `Context compaction failed (${res.status})`);
    }
    return await res.json();
  }
  async saveConfig(patch) {
    const res = await this.fetchFn(`${this.baseUrl}/config`, {
      method: "PUT",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error ?? `Failed to update config (${res.status})`);
    }
    const data = await res.json();
    if (typeof data.serverTime === "number") {
      this.serverOffsetMs = data.serverTime - Date.now();
    }
    this.config = data.config;
    this.emit();
    return this.config;
  }
  /** Direct state injection helper useful for tests. */
  hydrateForTest(state, config) {
    if (config) this.config = config;
    this.fetchedSessions.add(state.sessionId);
    this.applySessionState(state, false);
  }
  dispose() {
    this.disposed = true;
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.tickTimer !== null) {
      clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
    this.listeners.clear();
    this.tickListeners.clear();
  }
  async postSessionAction(sessionId, action, body) {
    const res = await this.fetchFn(
      `${this.baseUrl}/sessions/${encodeURIComponent(sessionId)}/${action}`,
      {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      }
    );
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error ?? `Persistent action "${action}" failed (${res.status})`);
    }
    const data = await res.json();
    if (typeof data.serverTime === "number") {
      this.serverOffsetMs = data.serverTime - Date.now();
    }
    this.applySessionState(data.state, false);
    return data.state;
  }
  applySessionState(next, allowNotify) {
    const prev = this.sessions.get(next.sessionId);
    this.sessions.set(next.sessionId, next);
    this.rebuildActiveCache();
    this.emit();
    if (allowNotify && prev && prev.status !== next.status) {
      this.maybeNotifyTransition(prev.status, next);
    }
  }
  maybeNotifyTransition(prevStatus, next) {
    if (!this.config.enableBrowserNotifications) return;
    if (prevStatus !== "running" && prevStatus !== "recovering") return;
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const locale = this.getLocale();
    if (next.status === "completed") {
      new Notification(translate(locale, "notify.completedTitle"), {
        body: next.finalReport?.summary ?? next.goal
      });
    } else if (next.status === "paused_need_input") {
      new Notification(translate(locale, "notify.needInputTitle"), {
        body: next.pendingInput?.question ?? next.goal
      });
    } else if (next.status === "stopped_budget" || next.status === "stopped_circuit_breaker") {
      new Notification(translate(locale, "notify.stoppedTitle"), {
        body: next.stopReason ?? next.goal
      });
    }
  }
  rebuildActiveCache() {
    this.activeSessionsCache = [...this.sessions.values()].filter((s) => isActivePersistentStatus(s.status)).sort((a, b) => b.updatedAt - a.updatedAt);
  }
  connectSse() {
    if (this.disposed || typeof EventSource === "undefined") return;
    try {
      const es = new EventSource(`${this.baseUrl}/events`, { withCredentials: true });
      this.eventSource = es;
      es.onopen = () => {
        this.reconnectAttempt = 0;
      };
      es.onmessage = (event) => {
        if (this.disposed) return;
        try {
          const parsed = JSON.parse(event.data);
          if (typeof parsed.serverTime === "number") {
            this.serverOffsetMs = parsed.serverTime - Date.now();
          }
          if (parsed.type === "config") {
            this.config = parsed.config;
            this.configLoaded = true;
            this.emit();
          } else if (parsed.type === "state") {
            this.fetchedSessions.add(parsed.sessionId);
            this.applySessionState(parsed.state, true);
          }
        } catch {
        }
      };
      es.onerror = () => {
        es.close();
        if (this.eventSource === es) {
          this.eventSource = null;
        }
        if (this.disposed) return;
        const delay = Math.min(3e4, 1500 * Math.pow(2, this.reconnectAttempt));
        this.reconnectAttempt += 1;
        this.reconnectTimer = setTimeout(() => {
          this.reconnectTimer = null;
          this.connectSse();
        }, delay);
      };
    } catch {
    }
  }
  ensureTickTimer() {
    if (this.tickTimer !== null || this.disposed) return;
    this.tickNow = Date.now();
    this.tickTimer = setInterval(() => {
      this.tickNow = Date.now();
      for (const listener of this.tickListeners) {
        listener();
      }
    }, 1e3);
  }
  emit() {
    for (const listener of this.listeners) {
      listener();
    }
  }
};
function usePersistentSession(store, sessionId) {
  (0, import_react.useEffect)(() => {
    store.ensureConfigLoaded();
    store.ensureSessionLoaded(sessionId);
  }, [store, sessionId]);
  return (0, import_react.useSyncExternalStore)(
    store.subscribe,
    () => store.getSessionSnapshot(sessionId),
    () => store.getSessionSnapshot(sessionId)
  );
}
function usePersistentConfig(store) {
  (0, import_react.useEffect)(() => {
    store.ensureConfigLoaded();
  }, [store]);
  return (0, import_react.useSyncExternalStore)(
    store.subscribe,
    store.getConfigSnapshot,
    store.getConfigSnapshot
  );
}
function useActivePersistentSessions(store) {
  (0, import_react.useEffect)(() => {
    void store.fetchActiveSessions();
  }, [store]);
  return (0, import_react.useSyncExternalStore)(
    store.subscribe,
    store.getActiveSessionsSnapshot,
    store.getActiveSessionsSnapshot
  );
}
function useLiveNow(store, active) {
  const subscribe = active ? store.subscribeTick : noopSubscribe;
  return (0, import_react.useSyncExternalStore)(subscribe, store.getAdjustedNow, store.getAdjustedNow);
}
function noopSubscribe() {
  return () => {
  };
}

// src/client/components/AstraContextRing.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var RING_RADIUS = 5.6;
var RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
function healthLabel(health, locale) {
  if (locale === "zh") {
    switch (health) {
      case "critical":
        return "\u4E34\u754C";
      case "high":
        return "\u504F\u9AD8";
      case "moderate":
        return "\u9002\u4E2D";
      case "healthy":
        return "\u5145\u88D5";
      default:
        return "\u5F85\u547D";
    }
  }
  switch (health) {
    case "critical":
      return "Critical";
    case "high":
      return "High";
    case "moderate":
      return "Moderate";
    case "healthy":
      return "Optimal";
    default:
      return "Ready";
  }
}
function AstraContextRing({
  sessionId,
  store,
  locale,
  contextBridge,
  modelName,
  open: controlledOpen,
  onOpenChange
}) {
  const snap = (0, import_react2.useSyncExternalStore)(
    (0, import_react2.useCallback)(
      (listener) => contextBridge ? contextBridge.subscribe(listener) : () => {
      },
      [contextBridge]
    ),
    () => contextBridge ? contextBridge.getSnapshot() : EMPTY_CONTEXT_SNAPSHOT,
    () => contextBridge ? contextBridge.getSnapshot() : EMPTY_CONTEXT_SNAPSHOT
  );
  const persistentState = usePersistentSession(store, sessionId);
  const [uncontrolledOpen, setUncontrolledOpen] = (0, import_react2.useState)(false);
  const open = controlledOpen !== void 0 ? controlledOpen : uncontrolledOpen;
  const setOpen = (0, import_react2.useCallback)((next) => {
    const resolved = typeof next === "function" ? next(open) : next;
    if (controlledOpen === void 0) setUncontrolledOpen(resolved);
    onOpenChange?.(resolved);
  }, [open, controlledOpen, onOpenChange]);
  const [compacting, setCompacting] = (0, import_react2.useState)(false);
  const [compactFeedback, setCompactFeedback] = (0, import_react2.useState)(null);
  const [coords, setCoords] = (0, import_react2.useState)({ bottom: 64, left: 16 });
  const triggerRef = (0, import_react2.useRef)(null);
  const popoverRef = (0, import_react2.useRef)(null);
  (0, import_react2.useEffect)(() => {
    if (!open) setCompactFeedback(null);
  }, [open]);
  (0, import_react2.useLayoutEffect)(() => {
    if (!open || !triggerRef.current) return;
    const syncPosition = () => {
      const el = triggerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const popWidth = 276;
      const left = Math.max(12, Math.min(window.innerWidth - popWidth - 12, rect.right - popWidth));
      const bottom = Math.max(12, window.innerHeight - rect.top + 8);
      setCoords((prev) => Math.abs(prev.bottom - bottom) < 0.5 && Math.abs(prev.left - left) < 0.5 ? prev : { bottom, left });
    };
    syncPosition();
    const rafId = typeof requestAnimationFrame === "function" ? requestAnimationFrame(syncPosition) : 0;
    window.addEventListener("resize", syncPosition);
    window.addEventListener("scroll", syncPosition, true);
    return () => {
      if (rafId && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
      window.removeEventListener("resize", syncPosition);
      window.removeEventListener("scroll", syncPosition, true);
    };
  }, [open, snap.hasOccupancy, snap.usage !== null, compactFeedback !== null]);
  (0, import_react2.useEffect)(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e) => {
      const target = e.target;
      if (!target) return;
      if (triggerRef.current?.contains(target) || popoverRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open, setOpen]);
  const handleCompact = async () => {
    if (compacting) return;
    setCompacting(true);
    setCompactFeedback(null);
    try {
      const res = await store.compactSession(sessionId);
      if (res.compacted) {
        const msg = locale === "zh" ? res.shadowedCount !== void 0 && res.shadowedTokens !== void 0 ? `\u5DF2\u538B\u7F29 ${res.shadowedCount} \u6761\u5386\u53F2\uFF08\u91CA\u653E ~${formatCompactTokens(res.shadowedTokens)} tokens\uFF09` : "\u4E0A\u4E0B\u6587\u5DF2\u538B\u7F29" : res.message;
        setCompactFeedback({ ok: true, text: msg });
      } else {
        const msg = locale === "zh" && res.ok ? "\u5F53\u524D\u6682\u65E0\u53EF\u538B\u7F29\u7684\u5386\u53F2\u6D88\u606F" : res.message;
        setCompactFeedback({ ok: res.ok, text: msg });
      }
    } catch (err) {
      setCompactFeedback({
        ok: false,
        text: err instanceof Error ? err.message : String(err)
      });
    } finally {
      setCompacting(false);
    }
  };
  const zh = locale === "zh";
  const strokeDash = snap.hasOccupancy ? `${RING_CIRCUMFERENCE * Math.max(2, snap.percent) / 100} ${RING_CIRCUMFERENCE}` : `0 ${RING_CIRCUMFERENCE}`;
  const tooltipText = (() => {
    if (!snap.hasOccupancy || snap.usedTokens === null || snap.contextWindow === null) {
      return zh ? "\u67E5\u770B\u4E0A\u4E0B\u6587\u4E0E Token \u7528\u91CF" : "Inspect context & token usage";
    }
    const base = zh ? `\u4E0A\u4E0B\u6587 ${formatCompactTokens(snap.usedTokens)} / ${formatCompactTokens(snap.contextWindow)} (${snap.percent}%)` : `Context ${formatCompactTokens(snap.usedTokens)} / ${formatCompactTokens(snap.contextWindow)} (${snap.percent}%)`;
    if (snap.usage?.cacheHitRate !== null && snap.usage?.cacheHitRate !== void 0) {
      return zh ? `${base} \xB7 \u7F13\u5B58\u547D\u4E2D ${snap.usage.cacheHitRate}%` : `${base} \xB7 Cache Hit ${snap.usage.cacheHitRate}%`;
    }
    return base;
  })();
  const persistentActive = isActivePersistentStatus(persistentState.status);
  const ultraActive = persistentState.ultraMode === true;
  const breakdown = snap.breakdown;
  const usage = snap.usage;
  const sharePct = (tokens) => {
    if (!snap.contextWindow || snap.contextWindow <= 0) return "";
    const pct = tokens / snap.contextWindow * 100;
    return pct < 0.1 && tokens > 0 ? "<0.1%" : `${Math.round(pct * 10) / 10}%`;
  };
  const popoverNode = open && typeof document !== "undefined" ? (0, import_react_dom.createPortal)(
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "div",
      {
        ref: popoverRef,
        className: "dsh-astra-ctx-card",
        style: { bottom: coords.bottom, left: coords.left },
        role: "dialog",
        "aria-label": zh ? "\u4E0A\u4E0B\u6587\u4E0E Token \u7EDF\u8BA1" : "Context & Token Telemetry",
        "data-astra-context-popover": true,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-astra-ctx-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-astra-ctx-head-left", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `dsh-astra-ctx-pct dsh-astra-ctx-pct--${snap.health}`, "data-astra-context-percent": true, children: snap.hasOccupancy ? `${snap.percent}%` : "0%" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `dsh-astra-ctx-badge dsh-astra-ctx-badge--${snap.health}`, children: healthLabel(snap.health, locale) }),
              ultraActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-mode dsh-astra-ctx-mode--ultra", children: "Ultra" }),
              persistentActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-mode dsh-astra-ctx-mode--persistent", children: "\u221E" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-astra-ctx-head-right", children: snap.hasOccupancy && snap.usedTokens !== null && snap.contextWindow !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dsh-astra-ctx-figures", children: [
                "~",
                formatCompactTokens(snap.usedTokens),
                " / ",
                formatCompactTokens(snap.contextWindow)
              ] }),
              snap.remainingTokens !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-sub", children: zh ? `\u5269\u4F59 ${formatCompactTokens(snap.remainingTokens)}` : `${formatCompactTokens(snap.remainingTokens)} free` })
            ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dsh-astra-ctx-sub", children: [
              modelName ? `${modelName} \xB7 ` : "",
              zh ? "\u53D1\u9001\u6D88\u606F\u540E\u4E0A\u62A5" : "Awaiting first turn"
            ] }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-astra-ctx-bar", "aria-hidden": true, children: breakdown && snap.hasOccupancy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
            breakdown.systemWidthPct > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "div",
              {
                className: "dsh-astra-ctx-seg dsh-astra-ctx-seg--system",
                style: { width: `${breakdown.systemWidthPct}%` }
              }
            ),
            breakdown.toolsWidthPct > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "div",
              {
                className: "dsh-astra-ctx-seg dsh-astra-ctx-seg--tools",
                style: { width: `${breakdown.toolsWidthPct}%` }
              }
            ),
            breakdown.messageWidthPct > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "div",
              {
                className: "dsh-astra-ctx-seg dsh-astra-ctx-seg--messages",
                style: { width: `${breakdown.messageWidthPct}%` }
              }
            )
          ] }) : snap.hasOccupancy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "div",
            {
              className: `dsh-astra-ctx-seg dsh-astra-ctx-seg--${snap.health}`,
              style: { width: `${snap.percent}%` }
            }
          ) : null }),
          breakdown && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-astra-ctx-section", "data-astra-context-breakdown": true, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-astra-ctx-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dsh-astra-ctx-row-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-dot dsh-astra-ctx-dot--system", "aria-hidden": true }),
                zh ? "\u7CFB\u7EDF\u63D0\u793A\u8BCD" : "System Prompt"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dsh-astra-ctx-row-val", children: [
                "~",
                formatCompactTokens(breakdown.systemTokens),
                snap.contextWindow ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-row-pct", children: sharePct(breakdown.systemTokens) }) : null
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-astra-ctx-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dsh-astra-ctx-row-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-dot dsh-astra-ctx-dot--tools", "aria-hidden": true }),
                zh ? "\u5DE5\u5177\u5B9A\u4E49" : "Tool Schemas"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dsh-astra-ctx-row-val", children: [
                "~",
                formatCompactTokens(breakdown.toolsTokens),
                snap.contextWindow ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-row-pct", children: sharePct(breakdown.toolsTokens) }) : null
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-astra-ctx-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dsh-astra-ctx-row-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-dot dsh-astra-ctx-dot--messages", "aria-hidden": true }),
                zh ? "\u5BF9\u8BDD\u6D88\u606F" : "Messages"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dsh-astra-ctx-row-val", children: [
                "~",
                formatCompactTokens(breakdown.messageTokens),
                snap.contextWindow ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-row-pct", children: sharePct(breakdown.messageTokens) }) : null
              ] })
            ] }),
            snap.remainingTokens !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-astra-ctx-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dsh-astra-ctx-row-label", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-dot dsh-astra-ctx-dot--free", "aria-hidden": true }),
                zh ? "\u5269\u4F59\u7A7A\u95F4" : "Available"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dsh-astra-ctx-row-val", children: [
                "~",
                formatCompactTokens(snap.remainingTokens),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dsh-astra-ctx-row-pct", children: [
                  100 - snap.percent,
                  "%"
                ] })
              ] })
            ] })
          ] }),
          usage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-astra-ctx-usage", "data-astra-context-usage": true, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-astra-ctx-usage-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: zh ? "\u672C\u4F1A\u8BDD\u7D2F\u8BA1 Token" : "Session Cumulative" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-usage-total", children: formatCompactTokens(usage.totalTokens) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-astra-ctx-grid", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-astra-ctx-tile", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-tile-label", children: zh ? "\u8F93\u5165 (Input)" : "Input" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-tile-val", children: formatCompactTokens(usage.totalInputTokens) }),
                usage.uncachedInputTokens > 0 && usage.cacheReadTokens > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-tile-sub", children: zh ? `\u672A\u7F13\u5B58 ${formatCompactTokens(usage.uncachedInputTokens)}` : `Uncached ${formatCompactTokens(usage.uncachedInputTokens)}` })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-astra-ctx-tile", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-tile-label", children: zh ? "\u8F93\u51FA (Output)" : "Output" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-tile-val", children: formatCompactTokens(usage.outputTokens) }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-tile-sub", children: zh ? "\u542B\u63A8\u7406\u601D\u8003" : "Incl. reasoning" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-astra-ctx-tile", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-tile-label", children: zh ? "\u7F13\u5B58\u8BFB\u53D6" : "Cache Read" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-tile-val", children: formatCompactTokens(usage.cacheReadTokens) }),
                usage.cacheWriteTokens > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-tile-sub", children: zh ? `\u5199\u5165 ${formatCompactTokens(usage.cacheWriteTokens)}` : `Write ${formatCompactTokens(usage.cacheWriteTokens)}` })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-astra-ctx-tile", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-astra-ctx-tile-label", children: zh ? "\u7F13\u5B58\u547D\u4E2D\u7387" : "Cache Hit" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `dsh-astra-ctx-tile-val${(usage.cacheHitRate ?? 0) >= 50 ? " dsh-astra-ctx-tile-val--good" : ""}`, children: usage.cacheHitRate !== null ? `${usage.cacheHitRate}%` : "\u2014" }),
                usage.cacheHitRate !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-astra-ctx-hitbar", "aria-hidden": true, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "div",
                  {
                    className: "dsh-astra-ctx-hitbar-fill",
                    style: { width: `${Math.min(100, usage.cacheHitRate)}%` }
                  }
                ) })
              ] })
            ] })
          ] }),
          !snap.hasOccupancy && !usage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-astra-ctx-empty", children: zh ? "\u5F00\u59CB\u5BF9\u8BDD\u540E\uFF0C\u8FD9\u91CC\u4F1A\u5B9E\u65F6\u5C55\u793A\u4E0A\u4E0B\u6587\u5360\u7528\u5206\u5E03\u3001\u5269\u4F59\u7A7A\u95F4\u4E0E KV \u7F13\u5B58\u547D\u4E2D\u7387\u3002" : "Send a message to see live context breakdown, remaining headroom, and KV cache hit rate." }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-astra-ctx-footer", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
              "button",
              {
                type: "button",
                className: "dsh-astra-ctx-compact-btn",
                disabled: compacting || !snap.hasOccupancy,
                "data-astra-context-compact": true,
                onClick: () => void handleCompact(),
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { viewBox: "0 0 16 16", width: "12", height: "12", fill: "none", "aria-hidden": true, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "path",
                    {
                      d: "M3 5.5L8 2.5L13 5.5M3 10.5L8 13.5L13 10.5M8 2.5V6.5M8 9.5V13.5",
                      stroke: "currentColor",
                      strokeWidth: "1.4",
                      strokeLinecap: "round",
                      strokeLinejoin: "round"
                    }
                  ) }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: compacting ? zh ? "\u6B63\u5728\u538B\u7F29\u2026" : "Compacting\u2026" : zh ? "\u538B\u7F29\u4E0A\u4E0B\u6587 (/compact)" : "Compact Context" })
                ]
              }
            ),
            compactFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "div",
              {
                className: `dsh-astra-ctx-feedback${compactFeedback.ok ? "" : " dsh-astra-ctx-feedback--err"}`,
                role: "status",
                children: compactFeedback.text
              }
            )
          ] })
        ]
      }
    ),
    document.body
  ) : null;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "button",
      {
        ref: triggerRef,
        type: "button",
        className: `dsh-astra-ctx-ring dsh-astra-ctx-ring--${snap.health}${open ? " dsh-astra-ctx-ring--open" : ""}`,
        "aria-label": tooltipText,
        "aria-haspopup": "dialog",
        "aria-expanded": open,
        title: tooltipText,
        "data-astra-context-trigger": true,
        onClick: () => setOpen((v) => !v),
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { className: "dsh-astra-ctx-svg", viewBox: "0 0 16 16", width: "15", height: "15", "aria-hidden": true, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { className: "dsh-astra-ctx-track", cx: "8", cy: "8", r: RING_RADIUS }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "circle",
              {
                className: `dsh-astra-ctx-arc dsh-astra-ctx-arc--${snap.health}`,
                cx: "8",
                cy: "8",
                r: RING_RADIUS,
                strokeDasharray: strokeDash,
                transform: "rotate(-90 8 8)"
              }
            )
          ] }),
          snap.hasOccupancy && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dsh-astra-ctx-ring-pct", children: [
            snap.percent,
            "%"
          ] })
        ]
      }
    ),
    popoverNode
  ] });
}

// src/client/components/PersistentTogglePill.tsx
var import_react4 = require("react");
var import_react_dom2 = require("react-dom");

// src/shared/duration.ts
var DURATION_PRESETS_MINUTES = [30, 60, 120, 360, 720, 1440];
function formatDurationMs(ms, options = {}) {
  const showSeconds = options.showSeconds ?? true;
  const sep = options.compact ? "" : " ";
  const safeMs = Math.max(0, Math.floor(ms));
  const totalSeconds = Math.floor(safeMs / 1e3);
  if (totalSeconds < 60) {
    return `${totalSeconds}s`;
  }
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor(totalSeconds % 3600 / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return minutes > 0 ? `${hours}h${sep}${minutes}m` : `${hours}h`;
  }
  if (showSeconds && seconds > 0) {
    return `${minutes}m${sep}${seconds}s`;
  }
  return `${minutes}m`;
}
function formatPresetMinutes(minutes) {
  if (minutes >= 60 && minutes % 60 === 0) {
    return `${minutes / 60}h`;
  }
  return `${minutes}m`;
}

// src/client/model-efforts.ts
var ULTRA_STOP_ID = "__ultra__";
function resolveUltraEffortId(efforts, preferredEffort) {
  if (efforts.length === 0) return void 0;
  const byLower = new Map(efforts.map((e) => [e.id.trim().toLowerCase(), e.id]));
  if (preferredEffort && preferredEffort.trim().toLowerCase() !== "auto") {
    const exact = byLower.get(preferredEffort.trim().toLowerCase());
    if (exact) return exact;
  }
  if (byLower.has("xhigh")) return byLower.get("xhigh");
  if (byLower.has("max")) return byLower.get("max");
  if (byLower.has("high")) return byLower.get("high");
  for (let i = efforts.length - 1; i >= 0; i--) {
    const id = efforts[i].id;
    const lower = id.trim().toLowerCase();
    if (lower !== "off" && lower !== "none") return id;
  }
  return efforts[efforts.length - 1]?.id;
}
var MAINSTREAM_FALLBACK_PROFILES = [
  // OpenAI GPT-6.3 / 6.2 / 6.1 / 6 / 5.x / o-series
  { pattern: /\bgpt-6\.3\b/i, efforts: ["low", "medium", "high", "xhigh", "max"], defaultEffort: "medium" },
  { pattern: /\bgpt-6\.[12]\b|\bgpt-6-(?:astra|sol|luna)\b/i, efforts: ["off", "low", "medium", "high", "xhigh", "max"], defaultEffort: "medium" },
  { pattern: /\bgpt-5\.[456]\b|\bo[34](?:-|$)/i, efforts: ["low", "medium", "high", "xhigh"], defaultEffort: "medium" },
  // Anthropic Claude 5.5 / 5 / 4.x
  { pattern: /\bclaude-(?:opus|sonnet|haiku)-5\.5\b|\b(?:fable|mythos)-5\.2\b/i, efforts: ["off", "low", "medium", "high", "xhigh", "max"], defaultEffort: "high" },
  { pattern: /\bclaude-(?:opus|sonnet|haiku)-(?:5|4\.[678])\b/i, efforts: ["off", "low", "medium", "high", "max"], defaultEffort: "high" },
  // DeepSeek V4.1 / V4 / R1 / Reasoner
  { pattern: /\bdeepseek-v4(?:\.1)?\b|\bdeepseek-(?:pro|flash)\b/i, efforts: ["off", "low", "high", "max"], defaultEffort: "high" },
  { pattern: /\bdeepseek-(?:r1|reasoner)\b/i, efforts: ["low", "medium", "high"], defaultEffort: "high" },
  // Google Gemini 4 / 3.x / 2.5
  { pattern: /\bgemini-4-(?:hydrogen|neon)\b/i, efforts: ["low", "medium", "high", "xhigh"], defaultEffort: "high" },
  { pattern: /\bgemini-(?:4-(?:carbon|argon)|3\.[15678]|2\.5)\b/i, efforts: ["minimal", "low", "medium", "high"], defaultEffort: "medium" },
  // Qwen 4 / 3.x
  { pattern: /\bqwen-?4\b/i, efforts: ["off", "low", "high", "xhigh"], defaultEffort: "high" },
  { pattern: /\bqwen-?3(?:\.[578])?\b/i, efforts: ["off", "low", "medium", "high"], defaultEffort: "medium" },
  // Kimi K3 / K2.x
  { pattern: /\bkimi-k3(?:\.1)?\b|\bk3(?:-\d+k)?\b/i, efforts: ["off", "low", "high", "max"], defaultEffort: "high" },
  { pattern: /\bkimi-k2(?:\.[5678])?\b/i, efforts: ["off", "high"], defaultEffort: "high" },
  // Zhipu GLM 5.x
  { pattern: /\bglm-5\.[34]\b/i, efforts: ["low", "high", "max"], defaultEffort: "high" },
  { pattern: /\bglm-5(?:\.[12])?\b/i, efforts: ["off", "high", "max"], defaultEffort: "high" },
  // xAI Grok 4.x
  { pattern: /\bgrok-4\.[67]\b/i, efforts: ["low", "medium", "high", "xhigh"], defaultEffort: "high" },
  { pattern: /\bgrok-4\.[35]\b/i, efforts: ["off", "low", "medium", "high"], defaultEffort: "medium" },
  // MiniMax M4 / M3.1, StepFun Step 5, Ant Ring/Ling, Doubao Seed, Hunyuan, Mistral
  { pattern: /\bminimax-m4\b|\bm3\.1-flash\b/i, efforts: ["low", "medium", "high", "xhigh", "max"], defaultEffort: "high" },
  { pattern: /\bstep-5\b/i, efforts: ["low", "medium", "high", "xhigh", "max"], defaultEffort: "medium" },
  { pattern: /\bring-2\.6\b/i, efforts: ["high", "xhigh"], defaultEffort: "high" },
  { pattern: /\bdoubao-seed-2\.1\b/i, efforts: ["off", "low", "medium", "high"], defaultEffort: "medium" },
  { pattern: /\bhy4\b|\bhunyuan-?4\b/i, efforts: ["off", "high"], defaultEffort: "high" },
  { pattern: /\bmistral-large-4\b/i, efforts: ["low", "medium", "high"], defaultEffort: "medium" }
];
var ENGLISH_EFFORT_LABELS = {
  off: "Off",
  none: "Off",
  minimal: "Minimal",
  low: "Low",
  medium: "Medium",
  high: "High",
  xhigh: "Extra High",
  max: "Max"
};
var COMPACT_EFFORT_LABELS = {
  off: "Off",
  none: "Off",
  minimal: "Min",
  low: "Low",
  medium: "Medium",
  high: "High",
  xhigh: "XHigh",
  max: "Max"
};
function formatEffortLabel(effortId, _locale, rawLabel) {
  const normalized = effortId.trim().toLowerCase();
  const mapped = ENGLISH_EFFORT_LABELS[normalized];
  if (mapped) return mapped;
  if (rawLabel && rawLabel.trim().length > 0) return rawLabel.trim();
  return effortId;
}
function formatCompactEffortLabel(effortId, fallback) {
  const normalized = effortId.trim().toLowerCase();
  return COMPACT_EFFORT_LABELS[normalized] ?? fallback ?? formatEffortLabel(effortId);
}
function inferMainstreamEfforts(modelId, locale) {
  try {
    const rule = modelRule({}, { id: modelId });
    if (rule && rule.efforts && typeof rule.efforts === "object") {
      const levels = levelsFromEfforts(rule.efforts);
      if (levels.length > 0) {
        const defaultEffort = levels.includes("medium") ? "medium" : levels.includes("high") ? "high" : levels[Math.floor(levels.length / 2)];
        return {
          efforts: levels.map((id) => ({
            id,
            label: formatEffortLabel(id, locale)
          })),
          defaultEffort
        };
      }
    }
  } catch {
  }
  const match = MAINSTREAM_FALLBACK_PROFILES.find((profile) => profile.pattern.test(modelId));
  if (!match) return null;
  return {
    efforts: match.efforts.map((id) => ({
      id,
      label: formatEffortLabel(id, locale)
    })),
    defaultEffort: match.defaultEffort
  };
}
function providerRank(id) {
  if (id === "deepseek-account") return 0;
  if (id === "deepseek-official") return 1;
  return 2;
}
var EMPTY_SNAPSHOT = {
  available: false,
  loading: false,
  status: "idle",
  error: null,
  current: null,
  activeChoice: null,
  choices: []
};
function createSessionModelBridge(directory, available, getLocale) {
  if (!directory || !available) {
    return {
      getSnapshot: () => EMPTY_SNAPSHOT,
      subscribe: () => () => {
      },
      load: () => {
      },
      select: async () => false
    };
  }
  let cachedRaw = null;
  let cachedLocale = null;
  let cachedKey = "";
  let cachedSnap = EMPTY_SNAPSHOT;
  const projectSnapshot = () => {
    const raw = directory.store.getSnapshot();
    const locale = getLocale();
    if (raw === cachedRaw && locale === cachedLocale) return cachedSnap;
    const rawGroups = Array.isArray(raw?.groups) ? raw.groups : [];
    const orderedGroups = [...rawGroups].sort((a, b) => providerRank(a.id) - providerRank(b.id));
    const choices = [];
    for (const group of orderedGroups) {
      if (!group || typeof group.id !== "string") continue;
      const providerName = group.id === "deepseek-account" ? locale === "zh" ? "DeepSeek \u8D26\u53F7" : "DeepSeek Account" : typeof group.name === "string" && group.name.trim() ? group.name.trim() : group.id;
      const models = Array.isArray(group.models) ? group.models : [];
      for (const model of models) {
        if (!model || typeof model.id !== "string") continue;
        const modelName = typeof model.name === "string" && model.name.trim() ? model.name.trim() : model.id;
        const rawEfforts = Array.isArray(model.reasoning?.efforts) ? model.reasoning.efforts : [];
        let efforts;
        let defaultEffort = model.reasoning?.defaultEffort;
        const hasLiveReasoning = model.reasoning !== void 0 && model.reasoning !== null;
        if (rawEfforts.length > 0) {
          efforts = rawEfforts.filter((e) => Boolean(e && typeof e.id === "string")).map((e) => ({
            id: e.id,
            label: formatEffortLabel(e.id, locale, e.name ?? e.label)
          }));
        } else if (hasLiveReasoning) {
          efforts = [];
        } else {
          const inferred = inferMainstreamEfforts(model.id, locale);
          efforts = inferred?.efforts ?? [];
          if (!defaultEffort && inferred?.defaultEffort) {
            defaultEffort = inferred.defaultEffort;
          }
        }
        choices.push({
          providerId: group.id,
          providerName,
          modelId: model.id,
          modelName,
          description: typeof model.description === "string" ? model.description : void 0,
          efforts,
          defaultEffort,
          hasLiveReasoning
        });
      }
    }
    const current = raw?.current && typeof raw.current.provider === "string" && typeof raw.current.model === "string" ? {
      provider: raw.current.provider,
      model: raw.current.model,
      reasoningEffort: raw.current.reasoningEffort
    } : null;
    let activeChoice = current ? choices.find((c) => c.providerId === current.provider && c.modelId === current.model) ?? null : null;
    if (!activeChoice && current) {
      const inferred = inferMainstreamEfforts(current.model, locale);
      activeChoice = {
        providerId: current.provider,
        providerName: current.provider,
        modelId: current.model,
        modelName: current.model,
        efforts: inferred?.efforts ?? [],
        defaultEffort: inferred?.defaultEffort,
        hasLiveReasoning: false
      };
    }
    const nextSnap = {
      available: true,
      loading: raw?.status === "loading" || raw?.status === "selecting",
      status: raw?.status ?? "idle",
      error: typeof raw?.error === "string" ? raw.error : null,
      current,
      retainedEffort: typeof raw?.retainedEffort === "string" ? raw.retainedEffort : void 0,
      activeChoice,
      choices
    };
    const nextKey = JSON.stringify([locale, nextSnap]);
    cachedRaw = raw;
    cachedLocale = locale;
    if (nextKey === cachedKey) {
      return cachedSnap;
    }
    cachedKey = nextKey;
    cachedSnap = nextSnap;
    return cachedSnap;
  };
  return {
    getSnapshot: projectSnapshot,
    subscribe: (listener) => directory.store.subscribe(listener),
    load: () => {
      void directory.load().catch(() => {
      });
    },
    select: async (selection) => {
      try {
        const outcome = await directory.select(selection);
        return outcome !== false && !(outcome !== null && typeof outcome === "object" && outcome.ok === false);
      } catch {
        return false;
      }
    }
  };
}

// src/client/components/AstraCosmicSlider.tsx
var import_react3 = require("react");
var import_jsx_runtime2 = require("react/jsx-runtime");
var TOTAL_WIDTH = 228;
var TRACK_WIDTH = 184;
var ROW_HEIGHT = 34;
var STOP_MIN_X = 17;
var STOP_MAX_X = 167;
var ORB_CENTER_X = 211;
var ORB_RADIUS = 15;
var THUMB_RADIUS = 14.2;
var ENGAGE_ZONE_X = 172;
var HOLD_THRESHOLD_X = 191;
var HOLD_DURATION_MS = 550;
function createStarfield(count) {
  const tints = [
    "255, 255, 255",
    "236, 224, 255",
    "210, 228, 255",
    "246, 214, 255"
  ];
  const stars = [];
  let seed = 1513922071;
  const next = () => {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
    return seed / 4294967295;
  };
  for (let i = 0; i < count; i++) {
    stars.push({
      x: next() * TRACK_WIDTH,
      y: 3 + next() * (ROW_HEIGHT - 6),
      r: 0.6 + next() * 1.15,
      speed: 4.5 + next() * 12,
      phase: next() * Math.PI * 2,
      twinkleSpeed: 1.5 + next() * 3.2,
      tint: tints[i % tints.length]
    });
  }
  return stars;
}
function stopXAt(index, count) {
  if (count <= 1) return STOP_MAX_X;
  const clamped = Math.max(0, Math.min(count - 1, index));
  return STOP_MIN_X + clamped / (count - 1) * (STOP_MAX_X - STOP_MIN_X);
}
function nearestStopIndex(x, count) {
  if (count <= 1) return 0;
  const ratio = Math.max(0, Math.min(1, (x - STOP_MIN_X) / (STOP_MAX_X - STOP_MIN_X)));
  return Math.round(ratio * (count - 1));
}
function AstraCosmicSlider({
  stops,
  selectedIndex,
  persistentActive,
  disabled = false,
  orbAriaEnable,
  orbAriaDisable,
  onSelectStop,
  onEngagePersistent,
  onDisengagePersistent,
  onVisualChange
}) {
  const reactId = (0, import_react3.useId)();
  const gooFilterId = (0, import_react3.useMemo)(
    () => `dsh-pm-goo-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`,
    [reactId]
  );
  const safeIndex = Math.max(0, Math.min(Math.max(0, stops.length - 1), selectedIndex));
  const restingX = persistentActive ? ORB_CENTER_X : stopXAt(safeIndex, stops.length);
  const [dragX, setDragX] = (0, import_react3.useState)(null);
  const [holdProgress, setHoldProgress] = (0, import_react3.useState)(0);
  const [justLatched, setJustLatched] = (0, import_react3.useState)(false);
  const rootRef = (0, import_react3.useRef)(null);
  const canvasRef = (0, import_react3.useRef)(null);
  const starsRef = (0, import_react3.useRef)(null);
  const dragMetaRef = (0, import_react3.useRef)(null);
  const holdStartRef = (0, import_react3.useRef)(null);
  const holdRafRef = (0, import_react3.useRef)(null);
  const cancelHoldTimer = (0, import_react3.useCallback)(() => {
    holdStartRef.current = null;
    if (holdRafRef.current !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    setHoldProgress(0);
  }, []);
  (0, import_react3.useEffect)(() => () => cancelHoldTimer(), [cancelHoldTimer]);
  (0, import_react3.useEffect)(() => {
    if (!justLatched) return;
    const t = setTimeout(() => setJustLatched(false), 450);
    return () => clearTimeout(t);
  }, [justLatched]);
  const currentX = dragX !== null ? dragX : restingX;
  const isDragging = dragX !== null;
  const phase = (() => {
    if (persistentActive) {
      if (isDragging && currentX < HOLD_THRESHOLD_X) {
        return currentX >= ENGAGE_ZONE_X ? "detaching" : "normal";
      }
      return "persistent";
    }
    if (isDragging) {
      if (currentX >= HOLD_THRESHOLD_X) return "holding";
      if (currentX >= ENGAGE_ZONE_X) return "approaching";
    }
    return "normal";
  })();
  const previewIndex = (0, import_react3.useMemo)(() => {
    if (!isDragging) return safeIndex;
    return nearestStopIndex(Math.min(currentX, STOP_MAX_X), stops.length);
  }, [isDragging, currentX, safeIndex, stops.length]);
  (0, import_react3.useEffect)(() => {
    onVisualChange?.({ phase, previewIndex, holdProgress });
  }, [phase, previewIndex, holdProgress, onVisualChange]);
  const cosmicStrength = (() => {
    if (phase === "persistent") return 1;
    if (currentX <= STOP_MAX_X - 4) return 0;
    return Math.max(0, Math.min(1, (currentX - (STOP_MAX_X - 4)) / (HOLD_THRESHOLD_X - (STOP_MAX_X - 4))));
  })();
  (0, import_react3.useEffect)(() => {
    if (phase !== "holding" || persistentActive || disabled) {
      if (holdStartRef.current !== null) cancelHoldTimer();
      return;
    }
    if (holdStartRef.current !== null) return;
    const startedAt = typeof performance !== "undefined" ? performance.now() : Date.now();
    holdStartRef.current = startedAt;
    const tick = () => {
      if (holdStartRef.current === null) return;
      const now = typeof performance !== "undefined" ? performance.now() : Date.now();
      const ratio = Math.min(1, (now - holdStartRef.current) / HOLD_DURATION_MS);
      setHoldProgress(ratio);
      if (ratio >= 1) {
        holdStartRef.current = null;
        holdRafRef.current = null;
        if (dragMetaRef.current) {
          dragMetaRef.current.latchedDuringDrag = true;
        }
        setDragX(null);
        setJustLatched(true);
        onEngagePersistent();
        return;
      }
      if (typeof requestAnimationFrame === "function") {
        holdRafRef.current = requestAnimationFrame(tick);
      }
    };
    if (typeof requestAnimationFrame === "function") {
      holdRafRef.current = requestAnimationFrame(tick);
    }
  }, [phase, persistentActive, disabled, cancelHoldTimer, onEngagePersistent]);
  (0, import_react3.useEffect)(() => {
    const canvas = canvasRef.current;
    if (!canvas || cosmicStrength <= 0.01) return;
    if (typeof window === "undefined" || typeof requestAnimationFrame !== "function") return;
    let ctx2d = null;
    try {
      ctx2d = canvas.getContext("2d");
    } catch {
      return;
    }
    if (!ctx2d) return;
    if (!starsRef.current) {
      starsRef.current = createStarfield(42);
    }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(TRACK_WIDTH * dpr);
    canvas.height = Math.round(ROW_HEIGHT * dpr);
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    let rafId = 0;
    let lastTime = performance.now();
    const draw = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1e3);
      lastTime = now;
      const stars = starsRef.current;
      const speedBoost = phase === "holding" ? 2.1 : phase === "approaching" ? 1.55 : 1;
      ctx2d.clearRect(0, 0, TRACK_WIDTH, ROW_HEIGHT);
      for (const s of stars) {
        s.x += s.speed * speedBoost * dt;
        if (s.x > TRACK_WIDTH + 4) {
          s.x = -4;
        }
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(now * 1e-3 * s.twinkleSpeed + s.phase));
        const alpha = twinkle * cosmicStrength * (phase === "persistent" ? 0.92 : 0.98);
        ctx2d.beginPath();
        ctx2d.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx2d.fillStyle = `rgba(${s.tint}, ${alpha.toFixed(3)})`;
        ctx2d.fill();
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [cosmicStrength > 0.01, phase]);
  const clientXToLocalX = (clientX) => {
    const el = rootRef.current;
    if (!el) return restingX;
    const rect = el.getBoundingClientRect();
    const scale = rect.width > 0 ? TOTAL_WIDTH / rect.width : 1;
    const raw = (clientX - rect.left) * scale;
    return Math.max(STOP_MIN_X, Math.min(ORB_CENTER_X, raw));
  };
  const handlePointerDown = (e) => {
    if (disabled || e.button !== 0) return;
    const localX = clientXToLocalX(e.clientX);
    const startedOnOrb = localX >= TRACK_WIDTH;
    dragMetaRef.current = {
      pointerId: e.pointerId,
      startX: localX,
      startClientX: e.clientX,
      startTime: Date.now(),
      startedPersistent: persistentActive,
      startedOnOrb,
      latchedDuringDrag: false
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
    }
    if (startedOnOrb && !persistentActive) {
      return;
    }
    setDragX(localX);
  };
  const handlePointerMove = (e) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId || meta.latchedDuringDrag) return;
    const localX = clientXToLocalX(e.clientX);
    if (meta.startedOnOrb && !meta.startedPersistent && Math.abs(e.clientX - meta.startClientX) < 5) {
      return;
    }
    setDragX(localX);
  };
  const finishDrag = (e) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    dragMetaRef.current = null;
    cancelHoldTimer();
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
    }
    if (meta.latchedDuringDrag) {
      setDragX(null);
      return;
    }
    const endX = clientXToLocalX(e.clientX);
    const movedPx = Math.abs(e.clientX - meta.startClientX);
    const elapsed = Date.now() - meta.startTime;
    const isTap = movedPx < 6 && elapsed < 350;
    setDragX(null);
    if (isTap && meta.startedOnOrb) {
      if (meta.startedPersistent) {
        onDisengagePersistent(safeIndex);
      } else {
        setJustLatched(true);
        onEngagePersistent();
      }
      return;
    }
    if (meta.startedPersistent) {
      if (endX < HOLD_THRESHOLD_X) {
        const targetIdx = nearestStopIndex(Math.min(endX, STOP_MAX_X), stops.length);
        onDisengagePersistent(targetIdx);
      }
      return;
    }
    if (endX >= ENGAGE_ZONE_X) {
      onSelectStop(Math.max(0, stops.length - 1));
      return;
    }
    const nextIdx = nearestStopIndex(endX, stops.length);
    onSelectStop(nextIdx);
  };
  const handleSliderKeyDown = (e) => {
    if (disabled) return;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      if (persistentActive) return;
      if (safeIndex < stops.length - 1) {
        onSelectStop(safeIndex + 1);
      } else {
        setJustLatched(true);
        onEngagePersistent();
      }
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      if (persistentActive) {
        onDisengagePersistent(Math.max(0, stops.length - 1));
      } else if (safeIndex > 0) {
        onSelectStop(safeIndex - 1);
      }
    } else if (e.key === "Home") {
      e.preventDefault();
      if (persistentActive) onDisengagePersistent(0);
      else onSelectStop(0);
    } else if (e.key === "End") {
      e.preventDefault();
      if (!persistentActive) {
        setJustLatched(true);
        onEngagePersistent();
      }
    }
  };
  const handleOrbButtonClick = () => {
    if (disabled) return;
    if (persistentActive) {
      onDisengagePersistent(safeIndex);
    } else {
      setJustLatched(true);
      onEngagePersistent();
    }
  };
  const blueFillWidth = Math.max(ROW_HEIGHT, Math.min(TRACK_WIDTH, currentX + THUMB_RADIUS + 2.5));
  const activeStopId = stops[isDragging ? previewIndex : safeIndex]?.id;
  const isUltraFill = !persistentActive && cosmicStrength < 0.35 && activeStopId === "__ultra__";
  const isOrbViolet = phase === "holding" || phase === "persistent";
  const ringCircumference = 2 * Math.PI * 15;
  const ringOffset = ringCircumference * (1 - holdProgress);
  const bridgeProximity = Math.max(0, Math.min(1, 1 - Math.abs(currentX - 189) / 26));
  const thumbRadius = phase === "persistent" && !isDragging ? ORB_RADIUS - 0.8 : THUMB_RADIUS;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "div",
    {
      ref: rootRef,
      className: `dsh-astra-slider-row${disabled ? " dsh-astra-slider-row--disabled" : ""}${justLatched ? " dsh-astra-slider-row--latched" : ""}`,
      "data-persistent-slider": true,
      "data-phase": phase,
      role: "slider",
      tabIndex: 0,
      "aria-label": "Reasoning & Persistent Mode Slider",
      "aria-valuemin": 0,
      "aria-valuemax": stops.length,
      "aria-valuenow": persistentActive ? stops.length : safeIndex,
      "aria-valuetext": persistentActive ? "Persistent" : stops[safeIndex]?.label ?? "",
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: finishDrag,
      onPointerCancel: finishDrag,
      onKeyDown: handleSliderKeyDown,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dsh-astra-track", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "div",
            {
              className: `dsh-astra-blue-fill${isUltraFill ? " dsh-astra-blue-fill--ultra" : ""}${!isDragging ? " dsh-astra-smooth" : ""}`,
              style: {
                width: `${blueFillWidth / TRACK_WIDTH * 100}%`,
                opacity: Math.max(0, 1 - cosmicStrength * 1.15)
              }
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "div",
            {
              className: `dsh-astra-cosmic-fill${phase === "persistent" ? " dsh-astra-cosmic-fill--latched" : ""}`,
              style: { opacity: cosmicStrength }
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "canvas",
            {
              ref: canvasRef,
              className: "dsh-astra-stars",
              width: TRACK_WIDTH,
              height: ROW_HEIGHT,
              style: { opacity: cosmicStrength },
              "aria-hidden": true
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dsh-astra-dots", style: { opacity: Math.max(0, 1 - cosmicStrength * 1.4) }, children: stops.map((stop, idx) => {
            const cx = stopXAt(idx, stops.length);
            const filled = cx <= currentX + 2;
            return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "span",
              {
                className: `dsh-astra-dot${filled ? " dsh-astra-dot--filled" : ""}`,
                style: { left: `${cx / TRACK_WIDTH * 100}%` },
                title: stop.label,
                "data-stop-id": stop.id
              },
              stop.id
            );
          }) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "div",
          {
            className: `dsh-astra-orb-well${isOrbViolet ? " dsh-astra-orb-well--violet" : ""}`,
            "aria-hidden": true
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
          "svg",
          {
            className: "dsh-astra-goo-svg",
            viewBox: `0 0 ${TOTAL_WIDTH} ${ROW_HEIGHT}`,
            "aria-hidden": true,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("filter", { id: gooFilterId, x: "-20%", y: "-50%", width: "140%", height: "200%", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("feGaussianBlur", { in: "SourceGraphic", stdDeviation: "4.8", result: "blur" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "feColorMatrix",
                  {
                    in: "blur",
                    mode: "matrix",
                    values: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9",
                    result: "goo"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("feComposite", { in: "SourceGraphic", in2: "goo", operator: "atop" })
              ] }) }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("g", { filter: `url(#${gooFilterId})`, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: ORB_CENTER_X, cy: ROW_HEIGHT / 2, r: ORB_RADIUS, fill: "#ffffff" }),
                bridgeProximity > 0.05 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "ellipse",
                  {
                    cx: (currentX + ORB_CENTER_X) / 2,
                    cy: ROW_HEIGHT / 2,
                    rx: 8.5 * bridgeProximity,
                    ry: 7.2 * bridgeProximity,
                    fill: "#ffffff"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "circle",
                  {
                    className: !isDragging ? "dsh-astra-thumb-smooth" : void 0,
                    cx: currentX,
                    cy: ROW_HEIGHT / 2,
                    r: thumbRadius,
                    fill: "#ffffff"
                  }
                )
              ] })
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
          "button",
          {
            type: "button",
            className: `dsh-astra-orb-hit${isOrbViolet ? " dsh-astra-orb-hit--violet" : ""}`,
            "data-persistent-orb": true,
            "aria-pressed": persistentActive,
            "aria-label": persistentActive ? orbAriaDisable : orbAriaEnable,
            title: persistentActive ? orbAriaDisable : orbAriaEnable,
            onClick: (e) => {
              if (e.detail === 0) handleOrbButtonClick();
            },
            children: [
              holdProgress > 0.01 && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { className: "dsh-astra-hold-ring", viewBox: "0 0 34 34", "aria-hidden": true, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "circle",
                {
                  cx: "17",
                  cy: "17",
                  r: "15",
                  fill: "none",
                  stroke: "#8b5cf6",
                  strokeWidth: "2.2",
                  strokeLinecap: "round",
                  strokeDasharray: ringCircumference,
                  strokeDashoffset: ringOffset,
                  transform: "rotate(-90 17 17)"
                }
              ) }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { className: "dsh-astra-orb-icon", viewBox: "0 0 24 24", fill: "none", "aria-hidden": true, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                "path",
                {
                  d: "M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z",
                  stroke: "currentColor",
                  strokeWidth: "2.15",
                  strokeLinecap: "round",
                  strokeLinejoin: "round"
                }
              ) })
            ]
          }
        )
      ]
    }
  );
}

// src/client/components/PersistentTogglePill.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var FALLBACK_MODEL_SNAPSHOT = {
  available: false,
  loading: false,
  status: "idle",
  error: null,
  current: null,
  retainedEffort: void 0,
  activeChoice: null,
  choices: []
};
function PersistentTogglePill({
  sessionId,
  store,
  locale,
  modelBridge,
  variant = "standalone",
  disabled = false,
  open: controlledOpen,
  onOpenChange
}) {
  const state = usePersistentSession(store, sessionId);
  const config = usePersistentConfig(store);
  const isRunning = state.status === "running" || state.status === "recovering";
  const now = useLiveNow(store, isRunning);
  const modelSnap = (0, import_react4.useSyncExternalStore)(
    (0, import_react4.useCallback)(
      (listener) => modelBridge ? modelBridge.subscribe(listener) : () => {
      },
      [modelBridge]
    ),
    () => modelBridge ? modelBridge.getSnapshot() : FALLBACK_MODEL_SNAPSHOT,
    () => modelBridge ? modelBridge.getSnapshot() : FALLBACK_MODEL_SNAPSHOT
  );
  const [uncontrolledOpen, setUncontrolledOpen] = (0, import_react4.useState)(false);
  const open = controlledOpen !== void 0 ? controlledOpen : uncontrolledOpen;
  const setOpen = (0, import_react4.useCallback)((next) => {
    const resolved = typeof next === "function" ? next(open) : next;
    if (controlledOpen === void 0) {
      setUncontrolledOpen(resolved);
    }
    onOpenChange?.(resolved);
  }, [open, controlledOpen, onOpenChange]);
  const [drawerMode, setDrawerMode] = (0, import_react4.useState)("none");
  const [durationMinutes, setDurationMinutes] = (0, import_react4.useState)(config.defaultDurationMinutes);
  const [maxTurns, setMaxTurns] = (0, import_react4.useState)(config.maxTurns);
  const [requireSelfAudit, setRequireSelfAudit] = (0, import_react4.useState)(config.requireSelfAudit);
  const [busy, setBusy] = (0, import_react4.useState)(false);
  const [error, setError] = (0, import_react4.useState)(null);
  const [coords, setCoords] = (0, import_react4.useState)({ bottom: 64, left: 16 });
  const [sliderVisual, setSliderVisual] = (0, import_react4.useState)({
    phase: "normal",
    previewIndex: 1,
    holdProgress: 0
  });
  const triggerRef = (0, import_react4.useRef)(null);
  const popoverRef = (0, import_react4.useRef)(null);
  const t = (0, import_react4.useCallback)(
    (key, params) => translate(locale, key, params),
    [locale]
  );
  (0, import_react4.useEffect)(() => {
    if (!open) {
      setDrawerMode("none");
      return;
    }
    modelBridge?.load();
    if (state.status === "inactive") {
      setDurationMinutes(config.defaultDurationMinutes);
      setMaxTurns(config.maxTurns);
      setRequireSelfAudit(config.requireSelfAudit);
    } else {
      setDurationMinutes(Math.max(1, Math.round(state.budgetMs / 6e4)));
      setMaxTurns(state.maxTurns);
      setRequireSelfAudit(state.requireSelfAudit);
    }
    setError(null);
  }, [open, modelBridge, state.status, state.budgetMs, state.maxTurns, state.requireSelfAudit, config]);
  (0, import_react4.useLayoutEffect)(() => {
    if (!open || !triggerRef.current) return;
    const syncPosition = () => {
      const el = triggerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const popWidth = 252;
      const left = Math.max(12, Math.min(window.innerWidth - popWidth - 12, rect.right - popWidth));
      const bottom = Math.max(12, window.innerHeight - rect.top + 8);
      setCoords((prev) => Math.abs(prev.bottom - bottom) < 0.5 && Math.abs(prev.left - left) < 0.5 ? prev : { bottom, left });
    };
    syncPosition();
    const rafId = typeof requestAnimationFrame === "function" ? requestAnimationFrame(syncPosition) : 0;
    window.addEventListener("resize", syncPosition);
    window.addEventListener("scroll", syncPosition, true);
    return () => {
      if (rafId && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
      window.removeEventListener("resize", syncPosition);
      window.removeEventListener("scroll", syncPosition, true);
    };
  }, [open, drawerMode, state.status]);
  (0, import_react4.useEffect)(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e) => {
      const target = e.target;
      if (!target) return;
      if (triggerRef.current?.contains(target) || popoverRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);
  const active = isActivePersistentStatus(state.status);
  const ultraActive = state.ultraMode === true;
  const effectiveNow = state.pausedAt ?? now;
  const remainingMs = state.deadlineAt !== void 0 ? Math.max(0, state.deadlineAt - effectiveNow) : state.budgetMs;
  const activeChoice = modelSnap.activeChoice;
  const hasModelEfforts = Boolean(modelSnap.available && activeChoice && activeChoice.efforts.length >= 2);
  const customUltraEffort = state.ultraEffort;
  const ultraWireEffort = (0, import_react4.useMemo)(
    () => hasModelEfforts && activeChoice ? resolveUltraEffortId(activeChoice.efforts, customUltraEffort) : void 0,
    [hasModelEfforts, activeChoice, customUltraEffort]
  );
  const ultraSelectableEfforts = (0, import_react4.useMemo)(
    () => hasModelEfforts && activeChoice ? activeChoice.efforts.filter((e) => {
      const lower = e.id.trim().toLowerCase();
      return lower !== "off" && lower !== "none";
    }) : [],
    [hasModelEfforts, activeChoice]
  );
  const budgetPresets = (0, import_react4.useMemo)(
    () => DURATION_PRESETS_MINUTES.filter((m) => m <= config.maxDurationMinutes),
    [config.maxDurationMinutes]
  );
  const sliderStops = (0, import_react4.useMemo)(() => {
    if (hasModelEfforts && activeChoice) {
      return [
        ...activeChoice.efforts.map((e) => ({ id: e.id, label: e.label })),
        { id: ULTRA_STOP_ID, label: "Ultra" }
      ];
    }
    return budgetPresets.map((m) => ({ id: String(m), label: formatPresetMinutes(m) }));
  }, [hasModelEfforts, activeChoice, budgetPresets]);
  const selectedStopIndex = (0, import_react4.useMemo)(() => {
    if (hasModelEfforts && activeChoice) {
      if (ultraActive) {
        return sliderStops.length - 1;
      }
      const currentEffort = modelSnap.current?.reasoningEffort ?? activeChoice.defaultEffort;
      if (currentEffort) {
        const idx = activeChoice.efforts.findIndex((e) => e.id === currentEffort);
        if (idx >= 0) return idx;
      }
      return Math.min(1, Math.max(0, activeChoice.efforts.length - 1));
    }
    let bestIdx = 0;
    let bestDiff = Infinity;
    budgetPresets.forEach((m, idx) => {
      const diff = Math.abs(m - durationMinutes);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }, [hasModelEfforts, activeChoice, ultraActive, sliderStops.length, modelSnap.current?.reasoningEffort, budgetPresets, durationMinutes]);
  const runAction = (0, import_react4.useCallback)(async (fn, closeAfter = false) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      if (closeAfter) setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }, []);
  const handleSelectStop = (0, import_react4.useCallback)((index) => {
    if (hasModelEfforts && activeChoice && modelBridge) {
      const stop = sliderStops[index];
      if (!stop) return;
      if (stop.id === ULTRA_STOP_ID) {
        void runAction(async () => {
          if (ultraWireEffort) {
            await modelBridge.select({
              provider: activeChoice.providerId,
              model: activeChoice.modelId,
              reasoningEffort: ultraWireEffort
            });
          }
          await store.setUltra(sessionId, true);
        });
        return;
      }
      const effort = activeChoice.efforts[index];
      if (!effort) return;
      void runAction(async () => {
        if (ultraActive) {
          await store.setUltra(sessionId, false);
        }
        await modelBridge.select({
          provider: activeChoice.providerId,
          model: activeChoice.modelId,
          reasoningEffort: effort.id
        });
      });
      return;
    }
    const mins = budgetPresets[index];
    if (mins !== void 0) {
      setDurationMinutes(mins);
    }
  }, [hasModelEfforts, activeChoice, modelBridge, sliderStops, ultraWireEffort, ultraActive, store, sessionId, budgetPresets, runAction]);
  const handleEngagePersistent = (0, import_react4.useCallback)(() => {
    void runAction(async () => {
      if (hasModelEfforts && activeChoice && modelBridge) {
        const currentEffort = modelSnap.current?.reasoningEffort;
        if (currentEffort === "off" || currentEffort === "none") {
          const topEffort = activeChoice.efforts[activeChoice.efforts.length - 1];
          if (topEffort && topEffort.id !== currentEffort) {
            await modelBridge.select({
              provider: activeChoice.providerId,
              model: activeChoice.modelId,
              reasoningEffort: topEffort.id
            });
          }
        }
      }
      await store.arm(sessionId, { durationMinutes, maxTurns, requireSelfAudit });
    });
  }, [
    hasModelEfforts,
    activeChoice,
    modelBridge,
    modelSnap.current?.reasoningEffort,
    store,
    sessionId,
    durationMinutes,
    maxTurns,
    requireSelfAudit,
    runAction
  ]);
  const handleDisengagePersistent = (0, import_react4.useCallback)((targetIndex) => {
    void runAction(async () => {
      if (state.status === "armed") {
        await store.dismiss(sessionId);
      } else if (active) {
        await store.stop(sessionId, true);
      }
      if (hasModelEfforts && activeChoice && modelBridge) {
        const stop = sliderStops[targetIndex];
        if (stop?.id === ULTRA_STOP_ID) {
          if (ultraWireEffort) {
            await modelBridge.select({
              provider: activeChoice.providerId,
              model: activeChoice.modelId,
              reasoningEffort: ultraWireEffort
            });
          }
          await store.setUltra(sessionId, true);
          return;
        }
        if (ultraActive) {
          await store.setUltra(sessionId, false);
        }
        const effort = activeChoice.efforts[targetIndex];
        if (effort) {
          await modelBridge.select({
            provider: activeChoice.providerId,
            model: activeChoice.modelId,
            reasoningEffort: effort.id
          });
        }
      } else {
        const mins = budgetPresets[targetIndex];
        if (mins !== void 0) setDurationMinutes(mins);
      }
    });
  }, [
    state.status,
    active,
    store,
    sessionId,
    hasModelEfforts,
    activeChoice,
    modelBridge,
    sliderStops,
    ultraWireEffort,
    ultraActive,
    budgetPresets,
    runAction
  ]);
  const handlePickUltraEffort = (0, import_react4.useCallback)((choice) => {
    if (!hasModelEfforts || !activeChoice || !modelBridge) return;
    const nextWire = resolveUltraEffortId(activeChoice.efforts, choice);
    void runAction(async () => {
      if (nextWire) {
        await modelBridge.select({
          provider: activeChoice.providerId,
          model: activeChoice.modelId,
          reasoningEffort: nextWire
        });
      }
      await store.setUltra(sessionId, true, choice);
    });
  }, [hasModelEfforts, activeChoice, modelBridge, store, sessionId, runAction]);
  const handleResetOrExtend = () => {
    if (active && state.status !== "armed") {
      void runAction(() => store.extend(sessionId, { addMinutes: 30 }));
    } else {
      setDurationMinutes(config.defaultDurationMinutes);
      setMaxTurns(config.maxTurns);
      setRequireSelfAudit(config.requireSelfAudit);
      void runAction(async () => {
        if (ultraActive) {
          await store.setUltra(sessionId, false);
        }
        if (hasModelEfforts && activeChoice && activeChoice.defaultEffort && modelBridge) {
          await modelBridge.select({
            provider: activeChoice.providerId,
            model: activeChoice.modelId,
            reasoningEffort: activeChoice.defaultEffort
          });
        }
      });
    }
  };
  const isPersistentVisual = sliderVisual.phase === "persistent" || sliderVisual.phase === "holding" || sliderVisual.phase === "approaching" || sliderVisual.phase === "detaching";
  const previewStop = sliderStops[sliderVisual.previewIndex] ?? sliderStops[selectedStopIndex];
  const isUltraVisual = !isPersistentVisual && previewStop?.id === ULTRA_STOP_ID;
  const headerTitle = (() => {
    if (isPersistentVisual) {
      return ultraActive ? "Ultra \xB7 Persistent" : t("astra.persistent");
    }
    return previewStop?.label ?? t("brand.name");
  })();
  const headerSubtitle = (() => {
    if (sliderVisual.phase === "holding") {
      return { text: t("astra.holdToEnable"), clickable: false, tone: "hold" };
    }
    if (sliderVisual.phase === "approaching" || sliderVisual.phase === "detaching") {
      return { text: t("astra.quotaWarning"), clickable: false, tone: "warn" };
    }
    if (isUltraVisual && activeChoice) {
      const wireLabel = ultraWireEffort ?? "xhigh";
      return {
        text: `${activeChoice.modelName} \xB7 ${wireLabel} + Subagents`,
        clickable: modelSnap.choices.length > 0,
        tone: "ultra"
      };
    }
    if (activeChoice) {
      const budgetSuffix = active ? isRunning ? ` \xB7 ${formatDurationMs(remainingMs, { showSeconds: remainingMs < 12e4 })}` : ` \xB7 ${formatPresetMinutes(Math.round(state.budgetMs / 6e4))}` : "";
      return {
        text: `${activeChoice.modelName}${budgetSuffix}`,
        clickable: modelSnap.choices.length > 0,
        tone: "default"
      };
    }
    return {
      text: t("astra.budgetSubtitle", {
        budget: formatPresetMinutes(durationMinutes),
        turns: maxTurns
      }),
      clickable: true,
      tone: "default"
    };
  })();
  const activeEffortStop = hasModelEfforts && activeChoice ? sliderStops[selectedStopIndex] : void 0;
  const activeEffortId = ultraActive ? "ultra" : activeEffortStop?.id?.toLowerCase();
  const activeEffortLabel = ultraActive ? "Ultra" : activeEffortStop ? formatCompactEffortLabel(activeEffortStop.id, activeEffortStop.label) : modelSnap.retainedEffort ? formatCompactEffortLabel(modelSnap.retainedEffort, modelSnap.retainedEffort) : void 0;
  const isEffortPill = variant === "effort-pill";
  const pillClass = isEffortPill ? [
    "dsh-astra-effort-pill",
    state.status === "paused_need_input" || state.phase === "wrapping_up" ? "dsh-astra-effort-pill--warn" : state.status === "stopped_circuit_breaker" ? "dsh-astra-effort-pill--error" : active ? "dsh-astra-effort-pill--active" : !activeEffortLabel ? "dsh-astra-effort-pill--neutral" : ""
  ].filter(Boolean).join(" ") : [
    "dsh-pm-pill",
    state.status === "paused_need_input" || state.phase === "wrapping_up" ? "dsh-pm-pill--warn" : state.status === "stopped_circuit_breaker" ? "dsh-pm-pill--error" : active ? "dsh-pm-pill--active" : ""
  ].filter(Boolean).join(" ");
  const pillLabel = (() => {
    const ultraPrefix = ultraActive ? "Ultra \xB7 " : "";
    if (state.status === "armed") {
      return `${ultraPrefix}${t("pill.armed")} \xB7 ${formatPresetMinutes(Math.round(state.budgetMs / 6e4))}`;
    }
    if (state.status === "running" || state.status === "recovering") {
      return `${ultraPrefix}${formatDurationMs(remainingMs, { showSeconds: remainingMs < 12e4 })}`;
    }
    if (state.status === "paused_user" || state.status === "paused_need_input") {
      return `${ultraPrefix}${t(`status.${state.status}`)}`;
    }
    return "";
  })();
  const groupedChoices = (0, import_react4.useMemo)(() => {
    const map = /* @__PURE__ */ new Map();
    for (const c of modelSnap.choices) {
      const bucket = map.get(c.providerId) ?? { providerName: c.providerName, items: [] };
      bucket.items.push(c);
      map.set(c.providerId, bucket);
    }
    return [...map.entries()];
  }, [modelSnap.choices]);
  const popoverNode = open && typeof document !== "undefined" ? (0, import_react_dom2.createPortal)(
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
      "div",
      {
        ref: popoverRef,
        className: `dsh-astra-card${isPersistentVisual ? " dsh-astra-card--cosmic" : isUltraVisual ? " dsh-astra-card--ultra" : ""}`,
        style: { bottom: coords.bottom, left: coords.left },
        role: "dialog",
        "aria-label": t("popover.title"),
        "data-persistent-popover": true,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dsh-astra-header", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                className: `dsh-astra-icon-btn${drawerMode === "tune" ? " dsh-astra-icon-btn--active" : ""}`,
                title: t("astra.tuneTooltip"),
                "aria-label": t("astra.tuneTooltip"),
                "aria-expanded": drawerMode === "tune",
                "data-persistent-tune-btn": true,
                onClick: () => setDrawerMode((m) => m === "tune" ? "none" : "tune"),
                children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("svg", { viewBox: "0 0 24 24", width: "14", height: "14", fill: "none", "aria-hidden": true, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "path",
                  {
                    d: "M13 2.5L4.5 13.5h6.5l-1 8L19.5 10.5H13l0-8Z",
                    stroke: "currentColor",
                    strokeWidth: "1.75",
                    strokeLinecap: "round",
                    strokeLinejoin: "round"
                  }
                ) })
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dsh-astra-title-stack", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "div",
                {
                  className: `dsh-astra-title${isPersistentVisual ? " dsh-astra-title--violet" : isUltraVisual ? " dsh-astra-title--ultra" : ""}`,
                  "data-persistent-header-title": true,
                  children: headerTitle
                }
              ),
              headerSubtitle.clickable ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                "button",
                {
                  type: "button",
                  className: "dsh-astra-subtitle dsh-astra-subtitle--btn",
                  "data-persistent-subtitle": true,
                  onClick: () => setDrawerMode(
                    (m) => activeChoice && modelSnap.choices.length > 0 ? m === "models" ? "none" : "models" : m === "tune" ? "none" : "tune"
                  ),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: headerSubtitle.text }),
                    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-astra-chevron", "aria-hidden": true, children: "\u203A" })
                  ]
                }
              ) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "div",
                {
                  className: `dsh-astra-subtitle${headerSubtitle.tone === "hold" ? " dsh-astra-subtitle--hold" : ""}${headerSubtitle.tone === "warn" ? " dsh-astra-subtitle--warn" : ""}`,
                  "data-persistent-subtitle": true,
                  children: headerSubtitle.text
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-astra-icon-btn",
                title: active && state.status !== "armed" ? t("astra.extendTooltip") : t("astra.resetTooltip"),
                "aria-label": active && state.status !== "armed" ? t("astra.extendTooltip") : t("astra.resetTooltip"),
                disabled: busy,
                onClick: handleResetOrExtend,
                children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("svg", { viewBox: "0 0 24 24", width: "14", height: "14", fill: "none", "aria-hidden": true, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "path",
                  {
                    d: "M20 12a8 8 0 1 1-2.34-5.66L20 8.5M20 4v4.5h-4.5",
                    stroke: "currentColor",
                    strokeWidth: "1.75",
                    strokeLinecap: "round",
                    strokeLinejoin: "round"
                  }
                ) })
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dsh-astra-slider-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
            AstraCosmicSlider,
            {
              stops: sliderStops,
              selectedIndex: selectedStopIndex,
              persistentActive: active,
              disabled: busy,
              orbAriaEnable: t("astra.orbAriaEnable"),
              orbAriaDisable: t("astra.orbAriaDisable"),
              onSelectStop: handleSelectStop,
              onEngagePersistent: handleEngagePersistent,
              onDisengagePersistent: handleDisengagePersistent,
              onVisualChange: setSliderVisual
            }
          ) }),
          ultraActive && ultraSelectableEfforts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dsh-astra-ultra-bar", "data-ultra-effort-picker": true, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-astra-ultra-label", children: locale === "zh" ? "\u63A8\u7406\u6863\u4F4D" : "Effort" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dsh-astra-ultra-chips", role: "radiogroup", "aria-label": locale === "zh" ? "Ultra \u63A8\u7406\u6863\u4F4D" : "Ultra reasoning effort", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "button",
                {
                  type: "button",
                  role: "radio",
                  "aria-checked": !customUltraEffort,
                  className: `dsh-astra-ultra-chip${!customUltraEffort ? " dsh-astra-ultra-chip--selected" : ""}`,
                  title: locale === "zh" ? "\u81EA\u52A8\uFF1A\u4F18\u5148 xhigh\uFF0C\u65E0\u5219\u4F7F\u7528\u6A21\u578B\u6700\u9AD8\u6863\u4F4D" : "Auto: uses xhigh when available, otherwise max reasoning tier",
                  disabled: busy,
                  onClick: () => handlePickUltraEffort("auto"),
                  children: locale === "zh" ? "\u81EA\u52A8" : "Auto"
                }
              ),
              ultraSelectableEfforts.map((effort) => {
                const isSelected = customUltraEffort?.toLowerCase() === effort.id.toLowerCase();
                return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "button",
                  {
                    type: "button",
                    role: "radio",
                    "aria-checked": isSelected,
                    className: `dsh-astra-ultra-chip${isSelected ? " dsh-astra-ultra-chip--selected" : ""}`,
                    disabled: busy,
                    onClick: () => handlePickUltraEffort(effort.id),
                    children: formatCompactEffortLabel(effort.id, effort.label)
                  },
                  effort.id
                );
              })
            ] })
          ] }),
          active && state.status !== "armed" && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dsh-astra-active-bar", children: [
            state.status === "running" || state.status === "recovering" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-astra-chip-btn",
                disabled: busy,
                onClick: () => void runAction(() => store.pause(sessionId, false)),
                children: t("popover.pauseBtn")
              }
            ) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-astra-chip-btn dsh-astra-chip-btn--violet",
                disabled: busy,
                onClick: () => void runAction(() => store.resume(sessionId, true), true),
                children: t("popover.resumeBtn")
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-astra-chip-btn",
                disabled: busy,
                onClick: () => void runAction(() => store.extend(sessionId, { addMinutes: 30 })),
                children: t("popover.extend30")
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-astra-chip-btn",
                disabled: busy,
                onClick: () => void runAction(() => store.extend(sessionId, { addMinutes: 60 })),
                children: t("popover.extend60")
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                className: "dsh-astra-chip-btn dsh-astra-chip-btn--danger",
                disabled: busy,
                onClick: () => void runAction(() => store.stop(sessionId, true), true),
                children: t("popover.stopBtn")
              }
            )
          ] }),
          drawerMode === "models" && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dsh-astra-drawer", "data-persistent-model-drawer": true, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dsh-astra-drawer-title", children: t("astra.selectModel") }),
            groupedChoices.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dsh-astra-empty", children: t("astra.noModels") }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dsh-astra-model-list", children: groupedChoices.map(([providerId, group]) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dsh-astra-model-group", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dsh-astra-model-provider", children: group.providerName }),
              group.items.map((item) => {
                const isSelected = activeChoice?.providerId === item.providerId && activeChoice?.modelId === item.modelId;
                return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                  "button",
                  {
                    type: "button",
                    className: `dsh-astra-model-item${isSelected ? " dsh-astra-model-item--selected" : ""}`,
                    disabled: busy,
                    onClick: () => {
                      if (!modelBridge) return;
                      void runAction(async () => {
                        await modelBridge.select({
                          provider: item.providerId,
                          model: item.modelId,
                          reasoningEffort: item.defaultEffort ?? item.efforts[item.efforts.length - 1]?.id
                        });
                        setDrawerMode("none");
                      });
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-astra-model-name", children: item.modelName }),
                      item.efforts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "dsh-astra-model-tiers", children: [
                        item.efforts.length,
                        " ",
                        locale === "zh" ? "\u6863" : "tiers"
                      ] })
                    ]
                  },
                  `${item.providerId}:${item.modelId}`
                );
              })
            ] }, providerId)) })
          ] }),
          drawerMode === "tune" && /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dsh-astra-drawer", "data-persistent-tune-drawer": true, children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-astra-drawer-label", children: t("popover.duration") }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "dsh-astra-presets", children: budgetPresets.map((minutes) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "button",
              {
                type: "button",
                className: `dsh-astra-preset-btn${durationMinutes === minutes ? " dsh-astra-preset-btn--selected" : ""}`,
                onClick: () => setDurationMinutes(minutes),
                children: formatPresetMinutes(minutes)
              },
              minutes
            )) }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dsh-astra-grid-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-astra-drawer-label", children: t("popover.customMinutes") }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "input",
                  {
                    className: "dsh-astra-input",
                    type: "number",
                    min: 1,
                    max: config.maxDurationMinutes,
                    value: durationMinutes,
                    onChange: (e) => setDurationMinutes(Math.max(1, Number(e.target.value) || 1))
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-astra-drawer-label", children: t("popover.maxTurns") }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "input",
                  {
                    className: "dsh-astra-input",
                    type: "number",
                    min: 1,
                    max: 500,
                    value: maxTurns,
                    onChange: (e) => setMaxTurns(Math.max(1, Number(e.target.value) || 1))
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "dsh-astra-check", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "input",
                {
                  type: "checkbox",
                  checked: requireSelfAudit,
                  onChange: (e) => setRequireSelfAudit(e.target.checked)
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { children: [
                t("popover.selfAudit"),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-astra-check-hint", children: t("popover.selfAuditHint") })
              ] })
            ] }),
            !active ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
              "button",
              {
                type: "button",
                className: "dsh-astra-cta",
                disabled: busy,
                onClick: () => void runAction(
                  () => store.arm(sessionId, { durationMinutes, maxTurns, requireSelfAudit }),
                  false
                ),
                children: [
                  "\u221E ",
                  t("popover.armBtn")
                ]
              }
            ) : state.status === "armed" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "dsh-astra-active-bar", style: { marginTop: 4 }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "button",
                {
                  type: "button",
                  className: "dsh-astra-chip-btn dsh-astra-chip-btn--violet",
                  style: { flex: 1 },
                  disabled: busy,
                  onClick: () => void runAction(
                    () => store.arm(sessionId, { durationMinutes, maxTurns, requireSelfAudit })
                  ),
                  children: t("settings.save")
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                "button",
                {
                  type: "button",
                  className: "dsh-astra-chip-btn dsh-astra-chip-btn--danger",
                  disabled: busy,
                  onClick: () => void runAction(() => store.dismiss(sessionId), true),
                  children: t("popover.disarmBtn")
                }
              )
            ] }) : null
          ] }),
          error && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "dsh-pm-error", role: "alert", children: error })
        ]
      }
    ),
    document.body
  ) : null;
  const triggerTitle = active ? t("pill.activeTitle") : isEffortPill && activeEffortLabel ? t("astra.effortPillAria", { label: activeEffortLabel }) : t("pill.enableTitle");
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
      "button",
      {
        ref: triggerRef,
        type: "button",
        className: pillClass,
        disabled,
        "aria-pressed": active,
        "aria-expanded": open,
        "aria-label": triggerTitle,
        title: triggerTitle,
        "data-persistent-toggle": true,
        "data-astra-effort-trigger": isEffortPill ? "" : void 0,
        "data-effort-tier": isEffortPill && !active ? activeEffortId ?? "none" : void 0,
        onClick: () => setOpen((v) => !v),
        children: [
          isRunning && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-pm-dot dsh-pm-dot--pulse", "aria-hidden": true }),
          (!isEffortPill || active || !activeEffortLabel) && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-pm-infinity", "aria-hidden": true, children: "\u221E" }),
          active && pillLabel ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-pm-mono", children: pillLabel }) : isEffortPill && activeEffortLabel ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: activeEffortLabel }) : pillLabel ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh-pm-mono", children: pillLabel }) : null
        ]
      }
    ),
    popoverNode
  ] });
}

// src/client/components/AstraModelEffortSeat.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
var EMPTY_MODEL_SNAP = {
  available: false,
  loading: false,
  status: "idle",
  error: null,
  current: null,
  retainedEffort: void 0,
  activeChoice: null,
  choices: []
};
function AstraModelEffortSeat({
  sessionId,
  locked = false,
  store,
  locale,
  modelBridge,
  contextBridge
}) {
  const modelSnap = (0, import_react5.useSyncExternalStore)(
    (0, import_react5.useCallback)(
      (listener) => modelBridge ? modelBridge.subscribe(listener) : () => {
      },
      [modelBridge]
    ),
    () => modelBridge ? modelBridge.getSnapshot() : EMPTY_MODEL_SNAP,
    () => modelBridge ? modelBridge.getSnapshot() : EMPTY_MODEL_SNAP
  );
  const [modelMenuOpen, setModelMenuOpen] = (0, import_react5.useState)(false);
  const [effortOpen, setEffortOpen] = (0, import_react5.useState)(false);
  const [contextOpen, setContextOpen] = (0, import_react5.useState)(false);
  const [query, setQuery] = (0, import_react5.useState)("");
  const [selecting, setSelecting] = (0, import_react5.useState)(false);
  const [menuCoords, setMenuCoords] = (0, import_react5.useState)({ bottom: 64, left: 16 });
  const modelBtnRef = (0, import_react5.useRef)(null);
  const modelMenuRef = (0, import_react5.useRef)(null);
  const searchInputRef = (0, import_react5.useRef)(null);
  const t = (0, import_react5.useCallback)(
    (key, params) => translate(locale, key, params),
    [locale]
  );
  (0, import_react5.useEffect)(() => {
    if (!modelBridge) return;
    modelBridge.load();
  }, [modelBridge]);
  (0, import_react5.useEffect)(() => {
    if (modelMenuOpen) {
      modelBridge?.load();
      setQuery("");
      queueMicrotask(() => searchInputRef.current?.focus());
    }
  }, [modelMenuOpen, modelBridge]);
  (0, import_react5.useLayoutEffect)(() => {
    if (!modelMenuOpen || !modelBtnRef.current) return;
    const rect = modelBtnRef.current.getBoundingClientRect();
    const width = Math.min(268, window.innerWidth - 24);
    const left = Math.max(12, Math.min(window.innerWidth - width - 12, rect.right - width));
    const bottom = Math.max(12, window.innerHeight - rect.top + 8);
    setMenuCoords({ bottom, left });
  }, [modelMenuOpen, modelSnap.choices.length]);
  (0, import_react5.useEffect)(() => {
    if (!modelMenuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setModelMenuOpen(false);
        modelBtnRef.current?.focus();
      }
    };
    const onPointerDown = (e) => {
      const target = e.target;
      if (!target) return;
      if (modelBtnRef.current?.contains(target) || modelMenuRef.current?.contains(target)) return;
      setModelMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [modelMenuOpen]);
  const showSearch = modelSnap.choices.length > 4;
  const activeChoice = modelSnap.activeChoice;
  const groupedChoices = (0, import_react5.useMemo)(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const map = /* @__PURE__ */ new Map();
    for (const c of modelSnap.choices) {
      if (terms.length > 0) {
        const haystack = `${c.modelName} ${c.modelId} ${c.providerName} ${c.description ?? ""}`.toLowerCase();
        if (!terms.every((term) => haystack.includes(term))) continue;
      }
      const bucket = map.get(c.providerId) ?? { providerName: c.providerName, items: [] };
      bucket.items.push(c);
      map.set(c.providerId, bucket);
    }
    return [...map.entries()];
  }, [modelSnap.choices, query]);
  const modelLabel = activeChoice ? activeChoice.modelName : modelSnap.loading ? t("astra.loadingModels") : t("astra.chooseModel");
  const handleSelectModel = async (item) => {
    if (!modelBridge || selecting) return;
    setSelecting(true);
    try {
      await modelBridge.select({
        provider: item.providerId,
        model: item.modelId,
        ...item.defaultEffort ? { reasoningEffort: item.defaultEffort } : {}
      });
      setModelMenuOpen(false);
    } finally {
      setSelecting(false);
    }
  };
  const showModelTrigger = Boolean(modelBridge && modelSnap.available);
  const modelMenuPortal = modelMenuOpen && typeof document !== "undefined" ? (0, import_react_dom3.createPortal)(
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
      "div",
      {
        ref: modelMenuRef,
        className: "dsh-astra-model-menu",
        style: { bottom: menuCoords.bottom, left: menuCoords.left },
        role: "menu",
        "aria-label": t("astra.selectModel"),
        "data-astra-model-menu": true,
        children: [
          showSearch && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
            "input",
            {
              ref: searchInputRef,
              type: "search",
              className: "dsh-astra-model-search",
              placeholder: t("astra.searchModels"),
              "aria-label": t("astra.searchModels"),
              value: query,
              onChange: (e) => setQuery(e.target.value)
            }
          ),
          modelSnap.loading && modelSnap.choices.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "dsh-astra-empty", children: t("astra.loadingModels") }) : groupedChoices.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "dsh-astra-empty", children: query.trim() ? t("astra.noMatchingModels") : t("astra.noModels") }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "dsh-astra-model-list", children: groupedChoices.map(([providerId, group]) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "dsh-astra-model-group", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "dsh-astra-model-provider", children: group.providerName }),
            group.items.map((item) => {
              const isSelected = activeChoice?.providerId === item.providerId && activeChoice?.modelId === item.modelId;
              return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
                "button",
                {
                  type: "button",
                  role: "menuitemradio",
                  "aria-checked": isSelected,
                  className: `dsh-astra-model-item${isSelected ? " dsh-astra-model-item--selected" : ""}`,
                  disabled: selecting || locked,
                  onClick: () => void handleSelectModel(item),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "dsh-astra-model-name", title: item.modelName, children: item.modelName }),
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "dsh-astra-model-meta", children: [
                      item.efforts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "dsh-astra-model-tiers", children: [
                        item.efforts.length,
                        " ",
                        locale === "zh" ? "\u6863" : "tiers"
                      ] }),
                      isSelected && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("svg", { viewBox: "0 0 14 14", width: "13", height: "13", fill: "none", "aria-hidden": true, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                        "path",
                        {
                          d: "M2.5 7.2L5.5 10.2L11.5 3.8",
                          stroke: "currentColor",
                          strokeWidth: "1.7",
                          strokeLinecap: "round",
                          strokeLinejoin: "round"
                        }
                      ) })
                    ] })
                  ]
                },
                `${item.providerId}:${item.modelId}`
              );
            })
          ] }, providerId)) })
        ]
      }
    ),
    document.body
  ) : null;
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "dsh-astra-seat", "data-astra-model-seat": true, children: [
    showModelTrigger && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
        "button",
        {
          ref: modelBtnRef,
          type: "button",
          className: "dsh-astra-model-btn",
          disabled: locked,
          "aria-haspopup": "menu",
          "aria-expanded": modelMenuOpen,
          "aria-label": t("astra.modelTriggerAria", { model: modelLabel }),
          title: modelLabel,
          "data-astra-model-trigger": true,
          onClick: () => {
            setEffortOpen(false);
            setContextOpen(false);
            setModelMenuOpen((v) => !v);
          },
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
              "svg",
              {
                className: "dsh-astra-model-icon",
                viewBox: "0 0 16 16",
                width: "15",
                height: "15",
                fill: "none",
                strokeWidth: "1.2",
                "aria-hidden": true,
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ellipse", { cx: "7.5", cy: "4", rx: "5.2", ry: "2", stroke: "currentColor" }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M2.3 4v8c0 1.1 2.3 2 5.2 2s5.2-.9 5.2-2V4", stroke: "currentColor" }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M2.3 8c0 1.1 2.3 2 5.2 2s5.2-.9 5.2-2", stroke: "currentColor" })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "dsh-astra-model-text", children: modelLabel })
          ]
        }
      ),
      modelMenuPortal
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
      PersistentTogglePill,
      {
        sessionId,
        store,
        locale,
        modelBridge,
        variant: "effort-pill",
        disabled: locked,
        open: effortOpen,
        onOpenChange: (next) => {
          if (next) {
            setModelMenuOpen(false);
            setContextOpen(false);
          }
          setEffortOpen(next);
        }
      }
    ),
    contextBridge && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
      AstraContextRing,
      {
        sessionId,
        store,
        locale,
        contextBridge,
        modelName: activeChoice?.modelName,
        open: contextOpen,
        onOpenChange: (next) => {
          if (next) {
            setModelMenuOpen(false);
            setEffortOpen(false);
          }
          setContextOpen(next);
        }
      }
    )
  ] });
}

// src/client/components/PersistentSettingsSection.tsx
var import_react6 = require("react");
var import_jsx_runtime5 = require("react/jsx-runtime");
function PersistentSettingsSection({ store, locale }) {
  const remoteConfig = usePersistentConfig(store);
  const activeSessions = useActivePersistentSessions(store);
  const [draft, setDraft] = (0, import_react6.useState)(remoteConfig);
  const [saving, setSaving] = (0, import_react6.useState)(false);
  const [savedNotice, setSavedNotice] = (0, import_react6.useState)(false);
  const [error, setError] = (0, import_react6.useState)(null);
  (0, import_react6.useEffect)(() => {
    setDraft(remoteConfig);
  }, [remoteConfig]);
  const t = (key, params) => translate(locale, key, params);
  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSavedNotice(false);
    try {
      await store.saveConfig(draft);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };
  const handleReset = async () => {
    setSaving(true);
    setError(null);
    try {
      await store.saveConfig({ reset: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "dsh-pm-settings", "data-persistent-settings": true, children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("h2", { style: { margin: "0 0 4px", fontSize: 18 }, children: [
        "\u221E ",
        t("settings.title")
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { style: { margin: 0, opacity: 0.72, fontSize: 13 }, children: t("settings.subtitle") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "dsh-pm-settings-card", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "dsh-pm-settings-grid", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "dsh-pm-label", children: t("settings.defaultDuration") }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
            "input",
            {
              className: "dsh-pm-input",
              type: "number",
              min: 1,
              max: 1440,
              value: draft.defaultDurationMinutes,
              onChange: (e) => setDraft((d) => ({ ...d, defaultDurationMinutes: Number(e.target.value) || 60 }))
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "dsh-pm-label", children: t("settings.maxDuration") }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
            "input",
            {
              className: "dsh-pm-input",
              type: "number",
              min: 1,
              max: 1440,
              value: draft.maxDurationMinutes,
              onChange: (e) => setDraft((d) => ({ ...d, maxDurationMinutes: Number(e.target.value) || 1440 }))
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "dsh-pm-label", children: t("settings.maxTurns") }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
            "input",
            {
              className: "dsh-pm-input",
              type: "number",
              min: 1,
              max: 500,
              value: draft.maxTurns,
              onChange: (e) => setDraft((d) => ({ ...d, maxTurns: Number(e.target.value) || 40 }))
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "dsh-pm-label", children: t("settings.wrapUpLeadMinutes") }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
            "input",
            {
              className: "dsh-pm-input",
              type: "number",
              min: 1,
              max: 180,
              value: draft.wrapUpLeadMinutes,
              onChange: (e) => setDraft((d) => ({ ...d, wrapUpLeadMinutes: Number(e.target.value) || 10 }))
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "dsh-pm-label", children: t("settings.cooldownMs") }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
            "input",
            {
              className: "dsh-pm-input",
              type: "number",
              min: 250,
              max: 6e4,
              step: 250,
              value: draft.cooldownMs,
              onChange: (e) => setDraft((d) => ({ ...d, cooldownMs: Number(e.target.value) || 3e3 }))
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "dsh-pm-label", children: t("settings.maxConsecutiveErrors") }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
            "input",
            {
              className: "dsh-pm-input",
              type: "number",
              min: 1,
              max: 20,
              value: draft.maxConsecutiveErrors,
              onChange: (e) => setDraft((d) => ({ ...d, maxConsecutiveErrors: Number(e.target.value) || 5 }))
            }
          )
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "dsh-pm-label", children: t("settings.maxStagnantTurns") }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
            "input",
            {
              className: "dsh-pm-input",
              type: "number",
              min: 2,
              max: 20,
              value: draft.maxStagnantTurns,
              onChange: (e) => setDraft((d) => ({ ...d, maxStagnantTurns: Number(e.target.value) || 3 }))
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "dsh-pm-checkbox-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "input",
          {
            type: "checkbox",
            checked: draft.requireSelfAudit,
            onChange: (e) => setDraft((d) => ({ ...d, requireSelfAudit: e.target.checked }))
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: t("settings.requireSelfAudit") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "dsh-pm-checkbox-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "input",
          {
            type: "checkbox",
            checked: draft.resumeOnStartup,
            onChange: (e) => setDraft((d) => ({ ...d, resumeOnStartup: e.target.checked }))
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: t("settings.resumeOnStartup") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "dsh-pm-checkbox-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "input",
          {
            type: "checkbox",
            checked: draft.enableBrowserNotifications,
            onChange: (e) => {
              const checked = e.target.checked;
              setDraft((d) => ({ ...d, enableBrowserNotifications: checked }));
              if (checked && typeof Notification !== "undefined" && Notification.permission === "default") {
                void Notification.requestPermission();
              }
            }
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: t("settings.notifications") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "dsh-pm-btn-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "button",
          {
            type: "button",
            className: "dsh-pm-btn dsh-pm-btn--primary",
            style: { flex: "0 0 auto" },
            disabled: saving,
            onClick: () => void handleSave(),
            children: savedNotice ? t("settings.saved") : t("settings.save")
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "button",
          {
            type: "button",
            className: "dsh-pm-btn",
            disabled: saving,
            onClick: () => void handleReset(),
            children: t("settings.reset")
          }
        )
      ] }),
      error && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "dsh-pm-error", role: "alert", children: error })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "dsh-pm-settings-card", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("strong", { children: [
        t("settings.activeSessions"),
        " (",
        activeSessions.length,
        ")"
      ] }),
      activeSessions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { opacity: 0.7 }, children: t("settings.noActiveSessions") }) : activeSessions.map((session) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "dsh-pm-session-item", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: { minWidth: 0, flex: 1 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { style: { fontWeight: 600 }, children: session.goal || session.sessionId }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { style: { fontSize: 12, opacity: 0.75 }, className: "dsh-pm-mono", children: [
            t(`status.${session.status}`),
            " \xB7 ",
            t("dock.turn"),
            " ",
            session.turnCount,
            "/",
            session.maxTurns,
            " \xB7 ",
            formatDurationMs(session.budgetMs, { showSeconds: false })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
          "button",
          {
            type: "button",
            className: "dsh-pm-btn dsh-pm-btn--sm dsh-pm-btn--danger",
            onClick: () => void store.stop(session.sessionId, true),
            children: t("popover.stopBtn")
          }
        )
      ] }, session.sessionId))
    ] })
  ] });
}

// src/client/components/PersistentStatusDock.tsx
var import_react7 = require("react");
var import_jsx_runtime6 = require("react/jsx-runtime");
function PersistentStatusDock({
  sessionId,
  store,
  locale,
  onSelectOption
}) {
  const state = usePersistentSession(store, sessionId);
  const isTicking = state.status === "running" || state.status === "recovering";
  const now = useLiveNow(store, isTicking);
  const [expanded, setExpanded] = (0, import_react7.useState)(false);
  const [busy, setBusy] = (0, import_react7.useState)(false);
  const [error, setError] = (0, import_react7.useState)(null);
  if (state.status === "inactive") return null;
  const t = (key, params) => translate(locale, key, params);
  const effectiveNow = state.pausedAt ?? now;
  const remainingMs = state.deadlineAt !== void 0 ? Math.max(0, state.deadlineAt - effectiveNow) : state.budgetMs;
  const elapsedMs = state.startedAt !== void 0 ? Math.max(0, effectiveNow - state.startedAt - state.totalPausedMs) : 0;
  const progressPct = state.budgetMs > 0 ? Math.min(100, Math.max(0, Math.round((state.budgetMs - remainingMs) / state.budgetMs * 100))) : 0;
  const isTerminal = isTerminalPersistentStatus(state.status);
  const isWarn = state.status === "paused_need_input" || state.status === "recovering" || state.status === "stopped_budget" || state.status === "running" && state.phase === "wrapping_up";
  const isDone = state.status === "completed";
  const isError = state.status === "stopped_circuit_breaker";
  const dockClass = [
    "dsh-pm-dock",
    isError ? "dsh-pm-dock--error" : isDone ? "dsh-pm-dock--done" : isWarn ? "dsh-pm-dock--warn" : ""
  ].filter(Boolean).join(" ");
  const badgeClass = [
    "dsh-pm-badge",
    isError ? "dsh-pm-badge--error" : isDone ? "dsh-pm-badge--done" : isWarn ? "dsh-pm-badge--warn" : ""
  ].filter(Boolean).join(" ");
  const latestCheckpoint = state.checkpoints.at(-1);
  const runAction = async (fn) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };
  const handleOptionClick = (option) => {
    if (onSelectOption) {
      onSelectOption(option);
    } else {
      void runAction(() => store.steer(sessionId, option));
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: dockClass, "data-persistent-dock": true, "data-status": state.status, children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "dsh-pm-dock-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: badgeClass, children: [
        isTicking && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "dsh-pm-dot dsh-pm-dot--pulse", "aria-hidden": true }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { "aria-hidden": true, children: "\u221E" }),
        t(`status.${state.status}`)
      ] }),
      state.status !== "armed" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "dsh-pm-phase-chip", children: t(`phase.${state.phase}`) }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "dsh-pm-dock-meta dsh-pm-mono", children: [
        state.status !== "armed" && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
            t("dock.remaining"),
            ": ",
            formatDurationMs(remainingMs)
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "\xB7" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
            t("dock.turn"),
            " ",
            state.turnCount,
            "/",
            state.maxTurns
          ] })
        ] }),
        state.status === "armed" && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
          formatDurationMs(state.budgetMs, { showSeconds: false }),
          " \xB7 ",
          state.maxTurns,
          " turns"
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "dsh-pm-dock-summary", title: latestCheckpoint?.summary ?? state.goal, children: latestCheckpoint ? latestCheckpoint.summary : state.finalReport?.summary ?? state.stopReason ?? (state.goal || t("dock.noGoalYet")) }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "dsh-pm-dock-actions", children: [
        state.status === "armed" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "button",
          {
            type: "button",
            className: "dsh-pm-btn dsh-pm-btn--sm dsh-pm-btn--danger",
            disabled: busy,
            onClick: () => void runAction(() => store.dismiss(sessionId)),
            children: t("popover.disarmBtn")
          }
        ),
        (state.status === "running" || state.status === "recovering") && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "dsh-pm-btn dsh-pm-btn--sm",
              disabled: busy,
              onClick: () => void runAction(() => store.pause(sessionId, false)),
              children: t("popover.pauseBtn")
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "dsh-pm-btn dsh-pm-btn--sm",
              disabled: busy,
              onClick: () => void runAction(() => store.extend(sessionId, { addMinutes: 30 })),
              children: t("popover.extend30")
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "dsh-pm-btn dsh-pm-btn--sm dsh-pm-btn--danger",
              disabled: busy,
              onClick: () => void runAction(() => store.stop(sessionId, true)),
              children: t("popover.stopBtn")
            }
          )
        ] }),
        (state.status === "paused_user" || state.status === "paused_need_input") && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "dsh-pm-btn dsh-pm-btn--sm dsh-pm-btn--primary",
              disabled: busy,
              onClick: () => void runAction(() => store.resume(sessionId, true)),
              children: t("popover.resumeBtn")
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "dsh-pm-btn dsh-pm-btn--sm",
              disabled: busy,
              onClick: () => void runAction(() => store.extend(sessionId, { addMinutes: 30 })),
              children: t("popover.extend30")
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "dsh-pm-btn dsh-pm-btn--sm dsh-pm-btn--danger",
              disabled: busy,
              onClick: () => void runAction(() => store.stop(sessionId, false)),
              children: t("popover.stopBtn")
            }
          )
        ] }),
        state.status === "stopped_budget" && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
          "button",
          {
            type: "button",
            className: "dsh-pm-btn dsh-pm-btn--sm",
            disabled: busy,
            onClick: () => void runAction(async () => {
              await store.extend(sessionId, { addMinutes: 30, addTurns: 10 });
              await store.resume(sessionId, true);
            }),
            children: [
              t("popover.extend30"),
              " & ",
              t("popover.resumeBtn")
            ]
          }
        ),
        state.status === "stopped_circuit_breaker" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "button",
          {
            type: "button",
            className: "dsh-pm-btn dsh-pm-btn--sm",
            disabled: busy,
            onClick: () => void runAction(() => store.resume(sessionId, true)),
            children: t("popover.resumeBtn")
          }
        ),
        state.status !== "armed" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "button",
          {
            type: "button",
            className: "dsh-pm-btn dsh-pm-btn--sm",
            onClick: () => setExpanded((v) => !v),
            children: expanded ? t("dock.collapse") : t("dock.details")
          }
        ),
        isTerminal && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "button",
          {
            type: "button",
            className: "dsh-pm-btn dsh-pm-btn--sm",
            disabled: busy,
            onClick: () => void runAction(() => store.dismiss(sessionId)),
            children: t("dock.dismiss")
          }
        )
      ] })
    ] }),
    state.status !== "armed" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "dsh-pm-progress", "aria-hidden": true, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "dsh-pm-progress-fill", style: { width: `${progressPct}%` } }) }),
    state.restartedOnHostBoot && state.status === "paused_user" && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "dsh-pm-callout", role: "status", children: t("dock.restartedNotice") }),
    state.status === "recovering" && state.recovery && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "dsh-pm-callout", role: "status", children: t("dock.recoveringMsg", {
      reason: state.recovery.reason,
      delay: formatDurationMs(Math.max(0, state.recovery.nextRetryAt - now)),
      attempt: state.recovery.attempt,
      max: state.recovery.maxAttempts
    }) }),
    state.status === "paused_need_input" && state.pendingInput && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "dsh-pm-callout", role: "alert", "data-persistent-need-input": true, children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "dsh-pm-callout-title", children: t("dock.needInputTitle") }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { children: state.pendingInput.question }),
      state.pendingInput.context && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { style: { opacity: 0.8, marginTop: 4 }, children: state.pendingInput.context }),
      state.pendingInput.options && state.pendingInput.options.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "dsh-pm-options", children: state.pendingInput.options.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "button",
        {
          type: "button",
          className: "dsh-pm-option-chip",
          onClick: () => handleOptionClick(opt),
          children: opt
        },
        opt
      )) })
    ] }),
    error && /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "dsh-pm-error", role: "alert", children: error }),
    expanded && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "dsh-pm-drawer", "data-persistent-drawer": true, children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("strong", { children: [
          t("dock.goalLabel"),
          ":"
        ] }),
        " ",
        state.goal || t("dock.noGoalYet"),
        state.startedAt !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "dsh-pm-mono", style: { marginLeft: 8, opacity: 0.75 }, children: [
          "(",
          t("dock.elapsed"),
          ": ",
          formatDurationMs(elapsedMs),
          ")"
        ] })
      ] }),
      state.steeringHistory.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("strong", { children: [
          t("dock.steeringTitle"),
          " (",
          state.steeringHistory.length,
          "):"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("ul", { className: "dsh-pm-drawer-list", children: state.steeringHistory.map((item) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("li", { children: item.text }, item.id)) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("strong", { children: [
          t("dock.checkpointsTitle"),
          " (",
          state.checkpoints.length,
          "):"
        ] }),
        state.checkpoints.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { style: { marginLeft: 6, opacity: 0.7 }, children: t("dock.noCheckpoints") }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("ul", { className: "dsh-pm-drawer-list", children: state.checkpoints.map((cp) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("strong", { children: [
            "[Turn ",
            cp.turn,
            " \xB7 ",
            cp.verificationStatus,
            "]"
          ] }),
          " ",
          cp.summary
        ] }, cp.id)) })
      ] }),
      state.finalReport && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("strong", { children: [
          t("dock.verifiedTitle"),
          " (",
          state.finalReport.verifiedCriteria.length,
          "):"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("ul", { className: "dsh-pm-drawer-list", children: state.finalReport.verifiedCriteria.map((vc, idx) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("strong", { children: [
            vc.criterion,
            ":"
          ] }),
          " ",
          vc.evidence
        ] }, idx)) }),
        state.finalReport.remainingCaveats.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { marginTop: 6 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("strong", { children: [
            t("dock.caveatsTitle"),
            ":"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("ul", { className: "dsh-pm-drawer-list", children: state.finalReport.remainingCaveats.map((c, idx) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("li", { children: c }, idx)) })
        ] })
      ] })
    ] })
  ] });
}

// src/client/styles.ts
var STYLE_ELEMENT_ID = "dsh-persistent-mode-styles";
var PERSISTENT_MODE_CSS = `
.dsh-pm-pill {
  --pm-accent: #8b5cf6;
  --pm-accent-strong: #7c3aed;
  --pm-accent-bg: rgba(139, 92, 246, 0.14);
  --pm-accent-border: rgba(139, 92, 246, 0.42);
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 9px;
  border-radius: var(--dsw-radius-sm, 8px);
  border: 1px solid transparent;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  user-select: none;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
  white-space: nowrap;
}

.dsh-pm-pill:hover {
  background: var(--dsw-alias-card-fill-hover, rgba(128, 128, 128, 0.1));
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-pm-pill--active {
  background: linear-gradient(135deg, rgba(124, 58, 237, 0.2), rgba(168, 85, 247, 0.14));
  border-color: rgba(167, 139, 250, 0.5);
  color: #a78bfa;
  box-shadow: 0 0 12px rgba(139, 92, 246, 0.22), inset 0 0 0 1px rgba(196, 181, 253, 0.12);
}

.dsh-pm-pill--active:hover {
  background: linear-gradient(135deg, rgba(124, 58, 237, 0.28), rgba(168, 85, 247, 0.22));
  color: #c4b5fd;
}

.dsh-pm-pill--warn {
  background: rgba(245, 158, 11, 0.14);
  border-color: rgba(245, 158, 11, 0.45);
  color: #d97706;
}

.dsh-pm-pill--error {
  background: rgba(239, 68, 68, 0.12);
  border-color: rgba(239, 68, 68, 0.4);
  color: #dc2626;
}

.dsh-pm-infinity {
  font-size: 16px;
  line-height: 1;
  font-weight: 700;
}

.dsh-pm-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: currentColor;
  flex: none;
}

.dsh-pm-dot--pulse {
  animation: dsh-pm-pulse 1.6s ease-in-out infinite;
}

@keyframes dsh-pm-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.35; transform: scale(0.8); }
}

.dsh-pm-mono {
  font-variant-numeric: tabular-nums;
}

/* =========================================================================
 * Embedded Composer Model + Effort/Persistent Seat (conversation.input.model)
 * ========================================================================= */
.dsh-astra-seat {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  min-width: 0;
  position: relative;
}

.dsh-astra-model-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  max-width: 240px;
  height: 26px;
  padding: 0 7px;
  border: none;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-secondary, #525866);
  font-size: 13px;
  font-weight: 450;
  line-height: 20px;
  letter-spacing: -0.01em;
  font-family: inherit;
  cursor: pointer;
  outline: none;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.dsh-astra-model-btn:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(15, 23, 42, 0.06));
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-astra-model-btn:focus-visible {
  box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4f7cff));
}

.dsh-astra-model-btn:disabled {
  color: var(--dsw-alias-label-dimmed, #9ca3af);
  cursor: default;
}

.dsh-astra-model-icon {
  display: var(--dsh-composer-model-icon-display, none);
  flex: none;
}

.dsh-astra-model-text {
  display: var(--dsh-composer-model-text-display, block);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-astra-model-chevron {
  flex: none;
  color: var(--dsw-alias-label-caption, var(--dsw-alias-label-tertiary, #8e929b));
  transition: transform 0.14s ease;
}

.dsh-astra-model-chevron--open {
  transform: rotate(180deg);
}

/* Inline Effort + Persistent Pill right beside the model name */
.dsh-astra-effort-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 8px;
  border-radius: var(--dsw-radius-sm, 6px);
  border: 1px solid transparent;
  background: rgba(77, 107, 254, 0.09);
  color: var(--dsw-alias-state-business-primary, #4d6bfe);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1;
  font-family: inherit;
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
  flex: none;
  outline: none;
  transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease, box-shadow 0.16s ease;
}

.dsh-astra-effort-pill:hover:not(:disabled) {
  background: rgba(77, 107, 254, 0.15);
}

.dsh-astra-effort-pill[data-effort-tier="off"],
.dsh-astra-effort-pill[data-effort-tier="none"] {
  background: transparent;
  color: var(--dsw-alias-label-tertiary, #8e929b);
}

.dsh-astra-effort-pill[data-effort-tier="off"]:hover:not(:disabled),
.dsh-astra-effort-pill[data-effort-tier="none"]:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.1));
  color: var(--dsw-alias-label-secondary, #525866);
}

.dsh-astra-effort-pill[data-effort-tier="minimal"],
.dsh-astra-effort-pill[data-effort-tier="low"] {
  background: rgba(91, 124, 250, 0.08);
  color: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4d6bfe) 78%, var(--dsw-alias-label-secondary, #64748b));
}

.dsh-astra-effort-pill[data-effort-tier="medium"] {
  background: rgba(77, 107, 254, 0.1);
  color: var(--dsw-alias-state-business-primary, #4d6bfe);
}

.dsh-astra-effort-pill[data-effort-tier="high"] {
  background: rgba(67, 97, 238, 0.12);
  color: var(--dsw-alias-state-business-primary, #4361ee);
}

.dsh-astra-effort-pill[data-effort-tier="xhigh"],
.dsh-astra-effort-pill[data-effort-tier="max"] {
  background: rgba(99, 102, 241, 0.14);
  color: color-mix(in srgb, #6366f1 84%, var(--dsw-alias-label-primary, #111827));
}

.dsh-astra-effort-pill[data-effort-tier="ultra"] {
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.16), rgba(234, 88, 12, 0.12));
  border-color: rgba(245, 158, 11, 0.36);
  color: color-mix(in srgb, #d97706 84%, var(--dsw-alias-label-primary, #111827));
  font-weight: 600;
}

.dsh-astra-effort-pill[data-effort-tier="ultra"]:hover:not(:disabled) {
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.24), rgba(234, 88, 12, 0.18));
}

.dsh-astra-effort-pill:focus-visible {
  box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4d6bfe));
}

.dsh-astra-effort-pill:disabled {
  opacity: 0.55;
  cursor: default;
}

.dsh-astra-effort-pill--neutral {
  background: transparent;
  color: var(--dsw-alias-label-secondary, #525866);
}

.dsh-astra-effort-pill--neutral:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.1));
}

.dsh-astra-effort-pill--active {
  background: linear-gradient(135deg, rgba(139, 92, 246, 0.18), rgba(168, 85, 247, 0.14));
  border-color: rgba(139, 92, 246, 0.45);
  color: color-mix(in srgb, #8b5cf6 78%, var(--dsw-alias-label-primary, #111827));
  box-shadow: 0 0 10px rgba(139, 92, 246, 0.18);
}

.dsh-astra-effort-pill--warn {
  background: rgba(245, 158, 11, 0.15);
  border-color: rgba(245, 158, 11, 0.45);
  color: var(--dsw-alias-state-warn-label, #d97706);
}

.dsh-astra-effort-pill--error {
  background: rgba(239, 68, 68, 0.14);
  border-color: rgba(239, 68, 68, 0.42);
  color: var(--dsw-alias-state-error-primary, #dc2626);
}

/* Theme-following Model Picker Popover */
.dsh-astra-model-menu {
  position: fixed;
  z-index: 9999;
  width: min(268px, calc(100vw - 24px));
  max-height: min(360px, calc(100vh - 96px));
  border-radius: var(--dsw-radius-lg, 12px);
  border: 1px solid var(--dsw-alias-border-inverted, var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.1)));
  background: linear-gradient(var(--dsw-specific-menu, var(--dsw-alias-bg-base, #ffffff)), var(--dsw-specific-menu, var(--dsw-alias-bg-base, #ffffff))), var(--dsw-alias-bg-base, #ffffff);
  color: var(--dsw-alias-label-primary, #111827);
  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);
  box-shadow: var(--dsw-elevation-prominent, var(--dsw-shadow-lv3, 0 12px 32px rgba(15, 23, 42, 0.14)));
  padding: 5px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow: hidden;
  font-family: inherit;
  animation: dsh-astra-pop 0.14s cubic-bezier(0.2, 0.9, 0.2, 1);
}

.dsh-astra-model-search {
  width: 100%;
  box-sizing: border-box;
  height: 30px;
  padding: 0 9px;
  border-radius: var(--dsw-radius-md, 8px);
  border: 1px solid var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.12));
  background: var(--dsw-alias-bg-module-platform, rgba(15, 23, 42, 0.04));
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 12.5px;
  font-family: inherit;
  outline: none;
}

.dsh-astra-model-search:focus {
  border-color: var(--dsw-alias-state-business-primary, #4d6bfe);
}

.dsh-astra-model-search::placeholder {
  color: var(--dsw-alias-label-tertiary, #9ca3af);
}

/* =========================================================================
 * GPT-6.3 Astra Cosmic Metaball Popover Card (100% Theme-Following, Compact)
 * ========================================================================= */
.dsh-astra-card {
  position: fixed;
  z-index: 9999;
  width: 252px;
  max-width: calc(100vw - 24px);
  border-radius: 14px;
  border: 1px solid var(--dsw-alias-border-inverted, var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.1)));
  background: linear-gradient(var(--dsw-specific-menu, var(--dsw-alias-bg-base, #ffffff)), var(--dsw-specific-menu, var(--dsw-alias-bg-base, #ffffff))), var(--dsw-alias-bg-base, #ffffff);
  backdrop-filter: var(--dsw-menu-backdrop-filter, blur(18px));
  -webkit-backdrop-filter: var(--dsw-menu-backdrop-filter, blur(18px));
  color: var(--dsw-alias-label-primary, #111827);
  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);
  box-shadow: var(--dsw-elevation-prominent, var(--dsw-shadow-lv3, 0 12px 28px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.08)));
  padding: 10px 12px 11px;
  box-sizing: border-box;
  font-family: inherit;
  animation: dsh-astra-pop 0.16s cubic-bezier(0.2, 0.9, 0.2, 1);
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
}

.dsh-astra-card--cosmic {
  border-color: rgba(124, 58, 237, 0.36);
  box-shadow:
    var(--dsw-elevation-prominent, 0 12px 28px rgba(15, 23, 42, 0.16)),
    0 0 20px rgba(124, 58, 237, 0.16);
}

.dsh-astra-card--ultra {
  border-color: rgba(245, 158, 11, 0.38);
  box-shadow:
    var(--dsw-elevation-prominent, 0 12px 28px rgba(15, 23, 42, 0.16)),
    0 0 18px rgba(245, 158, 11, 0.14);
}

.dark .dsh-astra-card--cosmic {
  border-color: rgba(167, 139, 250, 0.38);
  box-shadow:
    0 14px 34px rgba(0, 0, 0, 0.48),
    0 0 22px rgba(139, 92, 246, 0.22),
    inset 0 1px 0 rgba(216, 180, 254, 0.14);
}

@keyframes dsh-astra-pop {
  from {
    opacity: 0;
    transform: translateY(6px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.dsh-astra-header {
  display: grid;
  grid-template-columns: 24px 1fr 24px;
  align-items: start;
  gap: 4px;
  margin-bottom: 8px;
}

.dsh-astra-icon-btn {
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.dsh-astra-icon-btn:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(15, 23, 42, 0.06));
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-astra-icon-btn--active {
  background: rgba(124, 58, 237, 0.14);
  color: #7c3aed;
}

.dark .dsh-astra-icon-btn--active {
  background: rgba(139, 92, 246, 0.24);
  color: #c4b5fd;
}

.dsh-astra-icon-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

.dsh-astra-title-stack {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 32px;
  text-align: center;
  min-width: 0;
}

.dsh-astra-title {
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.01em;
  color: var(--dsw-alias-state-business-primary, #3b82f6);
  transition: color 0.2s ease;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.dark .dsh-astra-title {
  color: #6bb6ff;
}

.dsh-astra-title--violet {
  color: color-mix(in srgb, #8b5cf6 82%, var(--dsw-alias-label-primary, #111827));
}

.dsh-astra-title--ultra {
  color: color-mix(in srgb, #d97706 84%, var(--dsw-alias-label-primary, #111827));
}

.dsh-astra-subtitle {
  margin-top: 1px;
  font-size: 11px;
  line-height: 1.25;
  color: var(--dsw-alias-label-secondary, #6b7280);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
  transition: color 0.18s ease;
}

.dsh-astra-subtitle--btn {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  max-width: 100%;
  border: none;
  background: transparent;
  padding: 1px 6px;
  border-radius: 6px;
  cursor: pointer;
  font-family: inherit;
}

.dsh-astra-subtitle--btn > span:first-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.dsh-astra-subtitle--btn:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(15, 23, 42, 0.06));
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-astra-subtitle--warn {
  color: var(--dsw-alias-label-primary, #334155);
}

.dsh-astra-subtitle--hold {
  color: color-mix(in srgb, #8b5cf6 80%, var(--dsw-alias-label-primary, #111827));
  font-weight: 500;
}

.dsh-astra-chevron {
  font-size: 13px;
  opacity: 0.7;
  line-height: 1;
}

/* Slider Container */
.dsh-astra-slider-wrap {
  display: flex;
  justify-content: center;
  padding: 1px 0;
}

.dsh-astra-slider-row {
  position: relative;
  width: 228px;
  height: 34px;
  user-select: none;
  touch-action: none;
  cursor: grab;
  outline: none;
}

.dsh-astra-slider-row:active {
  cursor: grabbing;
}

.dsh-astra-slider-row:focus-visible .dsh-astra-track {
  box-shadow: 0 0 0 2px rgba(124, 58, 237, 0.55);
}

.dsh-astra-slider-row--disabled {
  opacity: 0.6;
  pointer-events: none;
}

.dsh-astra-slider-row--latched .dsh-astra-orb-hit {
  animation: dsh-astra-latch-pop 0.36s cubic-bezier(0.22, 1.3, 0.36, 1);
}

@keyframes dsh-astra-latch-pop {
  0% { transform: scale(0.92); }
  55% { transform: scale(1.09); }
  100% { transform: scale(1); }
}

.dsh-astra-track {
  position: absolute;
  left: 0;
  top: 0;
  width: 184px;
  height: 34px;
  corner-shape: round;
  border-radius: 999px;
  background: var(--dsw-alias-bg-module-platform, #e6e8ee);
  overflow: hidden;
  box-shadow:
    inset 0 1px 2px rgba(15, 23, 42, 0.08),
    inset 0 0 0 1px var(--dsw-alias-border-l1, rgba(15, 23, 42, 0.07));
}

.dark .dsh-astra-track {
  background: #2e3038;
  box-shadow:
    inset 0 1px 3px rgba(0, 0, 0, 0.48),
    inset 0 0 0 1px rgba(255, 255, 255, 0.06);
}

/* Circular socket behind \u221E orb so the white orb reads crisply on Light Mode cards */
.dsh-astra-orb-well {
  position: absolute;
  left: 194px;
  top: 0;
  width: 34px;
  height: 34px;
  corner-shape: round;
  border-radius: 999px;
  background: var(--dsw-alias-bg-module-platform, #e6e8ee);
  box-shadow:
    inset 0 1px 2px rgba(15, 23, 42, 0.08),
    inset 0 0 0 1px var(--dsw-alias-border-l1, rgba(15, 23, 42, 0.07));
  pointer-events: none;
  transition: box-shadow 0.2s ease, background-color 0.2s ease;
}

.dark .dsh-astra-orb-well {
  background: #2e3038;
  box-shadow:
    inset 0 1px 3px rgba(0, 0, 0, 0.48),
    inset 0 0 0 1px rgba(255, 255, 255, 0.06);
}

.dsh-astra-orb-well--violet {
  box-shadow:
    0 0 10px rgba(124, 58, 237, 0.28),
    inset 0 0 0 1.5px rgba(139, 92, 246, 0.42);
}

.dsh-astra-blue-fill {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  corner-shape: round;
  border-radius: 999px;
  background: linear-gradient(90deg, #4b7cf8 0%, #5c8dff 58%, #74a4ff 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.26);
  transition: background 0.25s ease;
}

.dark .dsh-astra-blue-fill {
  background: linear-gradient(90deg, #0d7dff 0%, #2494ff 65%, #3ea5ff 100%);
}

.dsh-astra-blue-fill--ultra,
.dark .dsh-astra-blue-fill--ultra {
  background: linear-gradient(90deg, #4b7cf8 0%, #6366f1 48%, #f59e0b 100%);
}

.dsh-astra-smooth {
  transition: width 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease;
}

.dsh-astra-cosmic-fill {
  position: absolute;
  inset: 0;
  corner-shape: round;
  border-radius: 999px;
  background: linear-gradient(90deg, #3c7cff 0%, #6b54ff 42%, #9a54ff 76%, #bf6bff 100%);
  transition: opacity 0.22s ease, background 0.35s ease;
  pointer-events: none;
}

.dsh-astra-cosmic-fill--latched {
  background: linear-gradient(90deg, #3b1e73 0%, #5731a6 50%, #44227d 100%);
  box-shadow:
    inset 0 0 14px rgba(167, 139, 250, 0.32),
    inset 0 0 0 1px rgba(196, 181, 253, 0.24);
}

.dsh-astra-stars {
  position: absolute;
  left: 0;
  top: 0;
  width: 184px;
  height: 34px;
  pointer-events: none;
  transition: opacity 0.22s ease;
}

.dsh-astra-dots {
  position: absolute;
  inset: 0;
  pointer-events: none;
  transition: opacity 0.18s ease;
}

.dsh-astra-dot {
  position: absolute;
  top: 50%;
  width: 4px;
  height: 4px;
  corner-shape: round;
  border-radius: 999px;
  transform: translate(-50%, -50%);
  background: var(--dsw-alias-label-tertiary, rgba(128, 128, 128, 0.45));
  opacity: 0.55;
  transition: background-color 0.16s ease, opacity 0.16s ease;
}

.dsh-astra-dot--filled {
  background: rgba(255, 255, 255, 0.78);
  opacity: 1;
}

/* Liquid Gooey Metaball Layer */
.dsh-astra-goo-svg {
  position: absolute;
  left: 0;
  top: 0;
  width: 228px;
  height: 34px;
  pointer-events: none;
  overflow: visible;
  filter: drop-shadow(0 1.5px 3.5px rgba(15, 23, 42, 0.18)) drop-shadow(0 0 1px rgba(15, 23, 42, 0.16));
}

.dark .dsh-astra-goo-svg {
  filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.36));
}

.dsh-astra-thumb-smooth {
  transition: cx 0.22s cubic-bezier(0.22, 1, 0.36, 1), r 0.2s ease;
}

/* Crisp Unfiltered \u221E Orb Foreground */
.dsh-astra-orb-hit {
  position: absolute;
  left: 194px;
  top: 0;
  width: 34px;
  height: 34px;
  padding: 0;
  border: none;
  corner-shape: round;
  border-radius: 999px;
  background: transparent;
  color: #334155;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: color 0.2s ease;
}

.dsh-astra-orb-hit--violet {
  color: #7c4dff;
}

.dsh-astra-orb-icon {
  width: 16px;
  height: 16px;
  display: block;
}

.dsh-astra-hold-ring {
  position: absolute;
  inset: 0;
  width: 34px;
  height: 34px;
  pointer-events: none;
}

/* Compact Ultra Effort Override Row */
.dsh-astra-ultra-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--dsw-alias-border-l1, rgba(15, 23, 42, 0.08));
}

.dsh-astra-ultra-label {
  flex: none;
  font-size: 10.5px;
  font-weight: 600;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  letter-spacing: 0.01em;
}

.dsh-astra-ultra-chips {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 3px;
  min-width: 0;
}

.dsh-astra-ultra-chip {
  height: 20px;
  padding: 0 6px;
  border-radius: 5px;
  border: 1px solid transparent;
  background: var(--dsw-alias-bg-module-platform, rgba(128, 128, 128, 0.08));
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: 10.5px;
  font-weight: 500;
  font-family: inherit;
  line-height: 1;
  cursor: pointer;
  transition: background-color 0.12s ease, color 0.12s ease, border-color 0.12s ease;
}

.dsh-astra-ultra-chip:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.14));
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-astra-ultra-chip--selected {
  background: rgba(245, 158, 11, 0.16);
  border-color: rgba(245, 158, 11, 0.42);
  color: color-mix(in srgb, #d97706 84%, var(--dsw-alias-label-primary, #111827));
  font-weight: 600;
}

/* Compact Active Controls Bar */
.dsh-astra-active-bar {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 9px;
  flex-wrap: wrap;
}

.dsh-astra-chip-btn {
  height: 23px;
  padding: 0 8px;
  border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.12));
  background: var(--dsw-alias-bg-module-platform, rgba(15, 23, 42, 0.04));
  color: var(--dsw-alias-label-primary, #1f2937);
  font-size: 11px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

.dsh-astra-chip-btn:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(15, 23, 42, 0.08));
}

.dsh-astra-chip-btn--violet {
  background: rgba(124, 58, 237, 0.14);
  border-color: rgba(124, 58, 237, 0.36);
  color: #6d28d9;
}

.dark .dsh-astra-chip-btn--violet {
  background: rgba(139, 92, 246, 0.26);
  border-color: rgba(167, 139, 250, 0.45);
  color: #ede9fe;
}

.dsh-astra-chip-btn--danger {
  border-color: rgba(239, 68, 68, 0.36);
  color: var(--dsw-alias-state-error-primary, #dc2626);
}

.dsh-astra-chip-btn--danger:hover:not(:disabled) {
  background: rgba(239, 68, 68, 0.12);
}

/* Collapsible Model & Budget Drawers inside Astra Card */
.dsh-astra-drawer {
  margin-top: 9px;
  padding-top: 9px;
  border-top: 1px solid var(--dsw-alias-border-l1, rgba(15, 23, 42, 0.09));
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.dsh-astra-drawer-title {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary, #6b7280);
}

.dsh-astra-drawer-label {
  display: block;
  font-size: 11px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary, #6b7280);
  margin-bottom: 5px;
}

.dsh-astra-model-list {
  max-height: 230px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-right: 2px;
}

.dsh-astra-model-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dsh-astra-model-provider {
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  padding: 4px 7px 2px;
}

.dsh-astra-model-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 6px 8px;
  border: none;
  border-radius: var(--dsw-radius-md, 8px);
  background: transparent;
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 12.5px;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.12s ease;
}

.dsh-astra-model-item:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(15, 23, 42, 0.06));
}

.dsh-astra-model-item--selected {
  background: rgba(77, 107, 254, 0.1);
  color: var(--dsw-alias-state-business-primary, #3b66f5);
  font-weight: 600;
}

.dark .dsh-astra-model-item--selected {
  background: rgba(139, 92, 246, 0.22);
  color: #ddd6fe;
}

.dsh-astra-model-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.dsh-astra-model-meta {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex: none;
}

.dsh-astra-model-tiers {
  flex: none;
  font-size: 10.5px;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-module-platform, rgba(15, 23, 42, 0.05));
}

.dsh-astra-empty {
  font-size: 12px;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  padding: 8px 6px;
}

.dsh-astra-presets {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 4px;
}

.dsh-astra-preset-btn {
  height: 24px;
  border-radius: 6px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.12));
  background: var(--dsw-alias-bg-module-platform, rgba(15, 23, 42, 0.04));
  color: var(--dsw-alias-label-primary, #1f2937);
  font-size: 11px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.12s ease;
}

.dsh-astra-preset-btn:hover {
  border-color: rgba(124, 58, 237, 0.55);
  color: #7c3aed;
}

.dark .dsh-astra-preset-btn:hover {
  color: #ddd6fe;
}

.dsh-astra-preset-btn--selected {
  background: rgba(124, 58, 237, 0.16);
  border-color: #8b5cf6;
  color: #6d28d9;
  font-weight: 600;
}

.dark .dsh-astra-preset-btn--selected {
  background: rgba(139, 92, 246, 0.28);
  border-color: #a78bfa;
  color: #f5f3ff;
}

.dsh-astra-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.dsh-astra-input {
  width: 100%;
  box-sizing: border-box;
  height: 26px;
  padding: 0 7px;
  border-radius: 6px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.14));
  background: var(--dsw-alias-bg-module-platform, rgba(15, 23, 42, 0.04));
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 11.5px;
  font-family: inherit;
}

.dsh-astra-check {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  font-size: 11px;
  color: var(--dsw-alias-label-primary, #374151);
  cursor: pointer;
}

.dsh-astra-check-hint {
  display: block;
  font-size: 10px;
  color: var(--dsw-alias-label-tertiary, #6b7280);
  margin-top: 2px;
}

.dsh-astra-cta {
  width: 100%;
  height: 28px;
  border: none;
  border-radius: 8px;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 52%, #a855f7 100%);
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  box-shadow: 0 3px 12px rgba(139, 92, 246, 0.32);
  transition: opacity 0.14s ease, transform 0.12s ease;
}

.dsh-astra-cta:hover:not(:disabled) {
  opacity: 0.94;
}

.dsh-astra-cta:disabled {
  opacity: 0.55;
  cursor: default;
}

.dsh-pm-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 30px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28));
  background: var(--dsw-alias-button-floating-fill, transparent);
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.12s ease, background-color 0.12s ease;
}

.dsh-pm-btn:disabled {
  opacity: 0.55;
  cursor: default;
}

.dsh-pm-btn--primary {
  flex: 1;
  background: linear-gradient(135deg, #8b5cf6, #7c3aed);
  border-color: transparent;
  color: #ffffff;
}

.dsh-pm-btn--primary:hover:not(:disabled) {
  opacity: 0.92;
}

.dsh-pm-btn--danger {
  border-color: rgba(239, 68, 68, 0.4);
  color: #ef4444;
}

.dsh-pm-btn--sm {
  height: 24px;
  padding: 0 8px;
  font-size: 11.5px;
  border-radius: 6px;
}

.dsh-pm-cost-note {
  margin: 10px 0 0;
  font-size: 11px;
  color: var(--dsw-alias-label-tertiary, #9ca3af);
  line-height: 1.4;
}

.dsh-pm-error {
  margin: 6px 0 0;
  font-size: 11.5px;
  color: #ef4444;
}

/* Status Dock (above composer) */
.dsh-pm-dock {
  box-sizing: border-box;
  width: 100%;
  border-radius: var(--dsw-radius-lg, 10px);
  border: 1px solid rgba(139, 92, 246, 0.34);
  background: var(--dsw-alias-card-fill, rgba(139, 92, 246, 0.06));
  color: var(--dsw-alias-label-primary, #111827);
  padding: 8px 11px;
  margin-bottom: 6px;
  font-size: 12.5px;
}

.dsh-pm-dock--warn {
  border-color: rgba(245, 158, 11, 0.55);
  background: rgba(245, 158, 11, 0.08);
}

.dsh-pm-dock--done {
  border-color: rgba(16, 185, 129, 0.45);
  background: rgba(16, 185, 129, 0.07);
}

.dsh-pm-dock--error {
  border-color: rgba(239, 68, 68, 0.45);
  background: rgba(239, 68, 68, 0.07);
}

.dsh-pm-dock-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.dsh-pm-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  background: rgba(139, 92, 246, 0.16);
  color: #8b5cf6;
  white-space: nowrap;
}

.dsh-pm-badge--warn {
  background: rgba(245, 158, 11, 0.18);
  color: #d97706;
}

.dsh-pm-badge--done {
  background: rgba(16, 185, 129, 0.18);
  color: #059669;
}

.dsh-pm-badge--error {
  background: rgba(239, 68, 68, 0.16);
  color: #dc2626;
}

.dsh-pm-phase-chip {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 5px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.25));
  color: var(--dsw-alias-label-secondary, #6b7280);
  white-space: nowrap;
}

.dsh-pm-dock-meta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, #6b7280);
  white-space: nowrap;
}

.dsh-pm-dock-summary {
  flex: 1;
  min-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: 12px;
}

.dsh-pm-dock-actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
}

.dsh-pm-progress {
  width: 100%;
  height: 3px;
  border-radius: 999px;
  background: rgba(139, 92, 246, 0.14);
  overflow: hidden;
  margin-top: 7px;
}

.dsh-pm-progress-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #8b5cf6, #a855f7);
  transition: width 0.5s ease;
}

.dsh-pm-callout {
  margin-top: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(245, 158, 11, 0.12);
  border: 1px solid rgba(245, 158, 11, 0.35);
}

.dsh-pm-callout-title {
  font-weight: 600;
  font-size: 12px;
  color: #b45309;
  margin-bottom: 4px;
}

.dsh-pm-options {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.dsh-pm-option-chip {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid rgba(217, 119, 6, 0.45);
  background: var(--dsw-alias-card-fill, #ffffff);
  color: inherit;
  font-size: 12px;
  cursor: pointer;
}

.dsh-pm-option-chip:hover {
  background: rgba(245, 158, 11, 0.18);
}

.dsh-pm-drawer {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.18));
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12px;
}

.dsh-pm-drawer-list {
  margin: 4px 0 0;
  padding-left: 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* Shared form controls (used by Settings page & controls) */
.dsh-pm-label {
  display: block;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary, #6b7280);
  margin-bottom: 6px;
}

.dsh-pm-input {
  width: 100%;
  box-sizing: border-box;
  height: 30px;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28));
  background: var(--dsw-alias-bg-input, transparent);
  color: inherit;
  font-size: 12.5px;
  font-family: inherit;
}

.dsh-pm-checkbox-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 12px;
  margin-bottom: 10px;
  cursor: pointer;
}

.dsh-pm-checkbox-hint {
  display: block;
  font-size: 11px;
  color: var(--dsw-alias-label-tertiary, #9ca3af);
  margin-top: 2px;
}

.dsh-pm-btn-row {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

/* Settings Page */
.dsh-pm-settings {
  max-width: 680px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  font-size: 13px;
}

.dsh-pm-settings-card {
  border: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.22));
  border-radius: var(--dsw-radius-lg, 12px);
  background: var(--dsw-alias-card-fill, transparent);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dsh-pm-settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
}

.dsh-pm-session-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.18));
}

/* =========================================================================
 * Enriched Context & Token Telemetry Ring (AstraContextRing)
 * ========================================================================= */
/* Hide duplicate bare native context ring when AstraContextRing is present */
[data-composer-card]:has(.dsh-astra-ctx-ring) ~ [data-composer-dock] > span:has(> button[aria-haspopup="dialog"] svg circle[stroke-dasharray]),
[data-composer-card]:has(.dsh-astra-ctx-ring) [data-dsh-claude-context-meter] {
  display: none !important;
}

.dsh-astra-ctx-ring {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 5px;
  border: none;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  font-size: 11px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  font-family: inherit;
  line-height: 1;
  cursor: pointer;
  user-select: none;
  flex: none;
  outline: none;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.dsh-astra-ctx-ring:hover,
.dsh-astra-ctx-ring--open {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.1));
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-astra-ctx-ring:focus-visible {
  box-shadow: 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4d6bfe));
}

.dsh-astra-ctx-ring--high {
  color: #ea580c;
}

.dsh-astra-ctx-ring--critical {
  color: #ef4444;
}

.dsh-astra-ctx-svg {
  display: block;
  flex: none;
}

.dsh-astra-ctx-track {
  fill: none;
  stroke: var(--dsw-alias-border-l3, rgba(128, 128, 128, 0.3));
  stroke-width: 2;
}

.dsh-astra-ctx-arc {
  fill: none;
  stroke: var(--dsw-alias-state-business-primary, #4d6bfe);
  stroke-width: 2.1;
  stroke-linecap: round;
  transition: stroke-dasharray 0.35s ease, stroke 0.25s ease;
}

.dsh-astra-ctx-arc--healthy { stroke: #10b981; }
.dsh-astra-ctx-arc--moderate { stroke: #4b7cf8; }
.dsh-astra-ctx-arc--high { stroke: #f59e0b; }
.dsh-astra-ctx-arc--critical { stroke: #ef4444; }

.dsh-astra-ctx-ring-pct {
  letter-spacing: -0.02em;
}

/* Enriched Theme-Following Context Popover */
.dsh-astra-ctx-card {
  position: fixed;
  z-index: 9999;
  width: 276px;
  max-width: calc(100vw - 24px);
  border-radius: 14px;
  border: 1px solid var(--dsw-alias-border-inverted, var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.1)));
  background: linear-gradient(var(--dsw-specific-menu, var(--dsw-alias-bg-base, #ffffff)), var(--dsw-specific-menu, var(--dsw-alias-bg-base, #ffffff))), var(--dsw-alias-bg-base, #ffffff);
  backdrop-filter: var(--dsw-menu-backdrop-filter, blur(18px));
  -webkit-backdrop-filter: var(--dsw-menu-backdrop-filter, blur(18px));
  color: var(--dsw-alias-label-primary, #111827);
  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);
  box-shadow: var(--dsw-elevation-prominent, var(--dsw-shadow-lv3, 0 12px 28px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.08)));
  padding: 11px 13px;
  box-sizing: border-box;
  font-family: inherit;
  animation: dsh-astra-pop 0.15s cubic-bezier(0.2, 0.9, 0.2, 1);
}

.dsh-astra-ctx-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.dsh-astra-ctx-head-left {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
}

.dsh-astra-ctx-pct {
  font-size: 16px;
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-astra-ctx-pct--high { color: #d97706; }
.dsh-astra-ctx-pct--critical { color: #ef4444; }

.dsh-astra-ctx-badge {
  font-size: 10px;
  font-weight: 600;
  padding: 1.5px 6px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-module-platform, rgba(128, 128, 128, 0.12));
  color: var(--dsw-alias-label-secondary, #6b7280);
}

.dsh-astra-ctx-badge--healthy {
  background: rgba(16, 185, 129, 0.14);
  color: #059669;
}

.dsh-astra-ctx-badge--moderate {
  background: rgba(75, 124, 248, 0.14);
  color: var(--dsw-alias-state-business-primary, #3b66f5);
}

.dsh-astra-ctx-badge--high {
  background: rgba(245, 158, 11, 0.16);
  color: #d97706;
}

.dsh-astra-ctx-badge--critical {
  background: rgba(239, 68, 68, 0.15);
  color: #dc2626;
}

.dsh-astra-ctx-mode {
  font-size: 9.5px;
  font-weight: 600;
  padding: 1.5px 5px;
  border-radius: 999px;
}

.dsh-astra-ctx-mode--ultra {
  background: rgba(245, 158, 11, 0.16);
  color: #d97706;
}

.dsh-astra-ctx-mode--persistent {
  background: rgba(139, 92, 246, 0.16);
  color: #8b5cf6;
}

.dsh-astra-ctx-head-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  text-align: right;
  min-width: 0;
}

.dsh-astra-ctx-figures {
  font-size: 11.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary, #111827);
  white-space: nowrap;
}

.dsh-astra-ctx-sub {
  font-size: 10.5px;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

/* Stacked Context Bar */
.dsh-astra-ctx-bar {
  display: flex;
  gap: 1.5px;
  height: 6px;
  margin: 9px 0 10px;
  corner-shape: round;
  border-radius: 999px;
  background: var(--dsw-alias-bg-module-platform, rgba(128, 128, 128, 0.14));
  overflow: hidden;
}

.dsh-astra-ctx-seg {
  height: 100%;
  min-width: 2px;
  border-radius: 1px;
  transition: width 0.3s ease;
}

.dsh-astra-ctx-seg--system { background: #4b7cf8; }
.dsh-astra-ctx-seg--tools { background: #8b5cf6; }
.dsh-astra-ctx-seg--messages { background: #14b8a6; }
.dsh-astra-ctx-seg--healthy { background: #10b981; }
.dsh-astra-ctx-seg--moderate { background: #4b7cf8; }
.dsh-astra-ctx-seg--high { background: #f59e0b; }
.dsh-astra-ctx-seg--critical { background: #ef4444; }

/* Composition Breakdown Rows */
.dsh-astra-ctx-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dsh-astra-ctx-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11.5px;
  line-height: 1.35;
}

.dsh-astra-ctx-row-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--dsw-alias-label-secondary, #6b7280);
}

.dsh-astra-ctx-dot {
  width: 7px;
  height: 7px;
  corner-shape: round;
  border-radius: 2px;
  flex: none;
}

.dsh-astra-ctx-dot--system { background: #4b7cf8; }
.dsh-astra-ctx-dot--tools { background: #8b5cf6; }
.dsh-astra-ctx-dot--messages { background: #14b8a6; }
.dsh-astra-ctx-dot--free { background: var(--dsw-alias-border-l3, rgba(128, 128, 128, 0.32)); }

.dsh-astra-ctx-row-val {
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-astra-ctx-row-pct {
  font-size: 10px;
  font-weight: 400;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  min-width: 30px;
  text-align: right;
}

/* Cumulative Token & KV Cache Card */
.dsh-astra-ctx-usage {
  margin-top: 9px;
  padding-top: 9px;
  border-top: 1px solid var(--dsw-alias-border-l1, rgba(15, 23, 42, 0.08));
}

.dsh-astra-ctx-usage-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 10.5px;
  font-weight: 600;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  margin-bottom: 6px;
}

.dsh-astra-ctx-usage-total {
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary, #111827);
}

.dsh-astra-ctx-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5px;
}

.dsh-astra-ctx-tile {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 6px 8px;
  border-radius: 8px;
  background: var(--dsw-alias-bg-module-platform, rgba(128, 128, 128, 0.06));
}

.dsh-astra-ctx-tile-label {
  font-size: 10px;
  color: var(--dsw-alias-label-tertiary, #8e929b);
}

.dsh-astra-ctx-tile-val {
  font-size: 12.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary, #111827);
  line-height: 1.2;
}

.dsh-astra-ctx-tile-val--good {
  color: #10b981;
}

.dsh-astra-ctx-tile-sub {
  font-size: 9.5px;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  font-variant-numeric: tabular-nums;
}

.dsh-astra-ctx-hitbar {
  height: 3px;
  border-radius: 999px;
  background: var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.2));
  overflow: hidden;
  margin-top: 2px;
}

.dsh-astra-ctx-hitbar-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #10b981, #34d399);
  transition: width 0.3s ease;
}

.dsh-astra-ctx-empty {
  font-size: 11px;
  line-height: 1.45;
  color: var(--dsw-alias-label-tertiary, #8e929b);
  padding: 2px 0 4px;
}

/* Footer Compact Action */
.dsh-astra-ctx-footer {
  margin-top: 9px;
  padding-top: 8px;
  border-top: 1px solid var(--dsw-alias-border-l1, rgba(15, 23, 42, 0.08));
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.dsh-astra-ctx-compact-btn {
  width: 100%;
  height: 26px;
  padding: 0 10px;
  border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(15, 23, 42, 0.12));
  background: var(--dsw-alias-bg-module-platform, rgba(128, 128, 128, 0.06));
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 11px;
  font-weight: 500;
  font-family: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

.dsh-astra-ctx-compact-btn:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.14));
}

.dsh-astra-ctx-compact-btn:disabled {
  opacity: 0.48;
  cursor: default;
}

.dsh-astra-ctx-feedback {
  font-size: 10.5px;
  line-height: 1.35;
  color: #10b981;
  text-align: center;
}

.dsh-astra-ctx-feedback--err {
  color: var(--dsw-alias-state-error-primary, #ef4444);
}
`;
var styleMountCount = 0;
function mountPersistentStyles() {
  if (typeof document === "undefined") return () => {
  };
  styleMountCount += 1;
  if (!document.getElementById(STYLE_ELEMENT_ID)) {
    const el = document.createElement("style");
    el.id = STYLE_ELEMENT_ID;
    el.textContent = PERSISTENT_MODE_CSS;
    document.head.appendChild(el);
  }
  return () => {
    styleMountCount = Math.max(0, styleMountCount - 1);
    if (styleMountCount === 0) {
      document.getElementById(STYLE_ELEMENT_ID)?.remove();
    }
  };
}

// src/client/index.tsx
var import_jsx_runtime7 = require("react/jsx-runtime");
var inject = ["slots"];
function ModelSeatSlotAdapter({
  sessionId,
  locked,
  store,
  getLocale,
  modelBridge,
  contextBridge
}) {
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
    AstraModelEffortSeat,
    {
      sessionId,
      locked,
      store,
      locale: getLocale(),
      modelBridge,
      contextBridge
    }
  );
}
function DockSlotAdapter({ sessionId, store, getLocale, inputActions }) {
  const onSelectOption = typeof inputActions?.setDraft === "function" ? (optionText) => {
    inputActions.setDraft(optionText);
  } : void 0;
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
    PersistentStatusDock,
    {
      sessionId,
      store,
      locale: getLocale(),
      onSelectOption
    }
  );
}
function SettingsSlotAdapter({ store, getLocale }) {
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
    PersistentSettingsSection,
    {
      store,
      locale: getLocale()
    }
  );
}
function SettingsIconAdapter({ size }) {
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
    "span",
    {
      "aria-hidden": true,
      style: {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        fontSize: Math.max(14, size),
        fontWeight: 700,
        lineHeight: 1
      },
      children: "\u221E"
    }
  );
}
function resolveClientLocale(ctx) {
  try {
    const localeService = ctx.get?.("locale");
    const active = typeof localeService?.getLocale === "function" ? localeService.getLocale() : localeService?.current;
    return detectBrowserLocale(active);
  } catch {
    return detectBrowserLocale();
  }
}
var DIRECTORY_OPTIONAL_SERVICES = ["remote", "remote.session", "remote.models", "remote.subagents"];
function resolveUiPrimitives() {
  try {
    const mod = require("@deepseek-ai/dsh-client-ui-primitives");
    if (mod && typeof mod.Button !== "undefined" && typeof mod.Switch !== "undefined" && typeof mod.Menu !== "undefined") {
      return mod;
    }
  } catch {
  }
  try {
    const mod = require("@deepseek-ai/dsh-client-ui-primitives/client");
    if (mod && typeof mod.Button !== "undefined") return mod;
  } catch {
  }
  return null;
}
function apply(ctx) {
  const getLocale = () => resolveClientLocale(ctx);
  const store = new PersistentClientStore({ getLocale });
  const disposeStyles = mountPersistentStyles();
  ctx.effect(() => () => {
    store.dispose();
    disposeStyles();
  }, "persistent-mode-client: store and styles");
  const registerModelSeat = (scope) => {
    const getter = scope.get;
    const models = getter?.call(scope, "modelDirectories");
    const sessions = getter?.call(scope, "sessions");
    const supportsSubagentModel = typeof getter?.call(scope, "remote.subagents")?.selectModelByUser === "function";
    const bridgeCache = /* @__PURE__ */ new WeakMap();
    const contextCache = /* @__PURE__ */ new WeakMap();
    scope.slots.inject("conversation.input.model", () => scope.slots.register({
      name: "conversation.input.model",
      priority: -100,
      inject: (sessionId) => {
        let modelBridge;
        let contextBridge;
        if (models && typeof models.directoryFor === "function") {
          try {
            const address = sessions?.subagentAddress?.(sessionId);
            const available = address === void 0 || address?.mode === "continuable" && supportsSubagentModel;
            const directory = models.directoryFor(sessionId);
            const cached = bridgeCache.get(directory);
            if (cached) {
              modelBridge = cached;
            } else {
              modelBridge = createSessionModelBridge(directory, available, getLocale);
              bridgeCache.set(directory, modelBridge);
            }
          } catch {
            modelBridge = void 0;
          }
        }
        if (sessions && typeof sessions.binding === "function") {
          try {
            const binding = sessions.binding(sessionId);
            const projections = binding?.session?.projections;
            if (projections) {
              const cachedCtx = contextCache.get(projections);
              if (cachedCtx) {
                contextBridge = cachedCtx;
              } else {
                contextBridge = createSessionContextBridge(projections);
                contextCache.set(projections, contextBridge);
              }
            }
          } catch {
            contextBridge = void 0;
          }
        }
        return {
          sessionId,
          store,
          getLocale,
          modelBridge,
          contextBridge
        };
      }
    }, ModelSeatSlotAdapter));
  };
  if (typeof ctx.inject === "function") {
    try {
      ctx.inject(["slots", "modelDirectories", "sessions"], (scope) => {
        const getter = scope.get;
        const extra = typeof getter === "function" ? DIRECTORY_OPTIONAL_SERVICES.filter((s) => getter.call(scope, s) !== void 0) : [];
        if (extra.length === 0) {
          registerModelSeat(scope);
          return;
        }
        scope.inject(extra, registerModelSeat);
      });
    } catch {
    }
    try {
      ctx.inject(["slots", "configForms", "remote", "remote.settings"], (arScope) => {
        const ui = resolveUiPrimitives();
        if (!ui) return;
        const plugin = createClientPlugin(React, policy_exports, ui);
        plugin.apply(arScope);
      });
    } catch {
    }
  }
  ctx.slots.inject("conversation.input.dock", () => ctx.slots.register({
    name: "conversation.input.dock",
    id: "persistent-mode",
    order: 20,
    inject: (sessionId) => ({
      sessionId,
      store,
      getLocale
    })
  }, DockSlotAdapter));
  ctx.slots.inject("settings.section", () => ctx.slots.register({
    name: "settings.section",
    id: "persistent-mode",
    order: 85,
    label: () => translate(getLocale(), "settings.title"),
    inject: () => ({
      store,
      getLocale
    })
  }, SettingsSlotAdapter));
  ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
    name: "settings.section.icon",
    id: "persistent-mode"
  }, SettingsIconAdapter));
}
return module.exports;},meta:function(){return {};}});
//# sourceMappingURL=index.js.map