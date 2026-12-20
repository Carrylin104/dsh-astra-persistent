/** DSH settings page using the Host's public controls. Build with node build.mjs. */
export function createClientPlugin(React, policy, ui) {
  const { LEVELS, LABELS, levelsFromEfforts, commonLevels, compatiblePresets, identifyPreset, modelPresets, identifyModelPreset, presetOps, automaticModel, automaticOps, automaticPresetOps, strengthSelection, strengthOps, upstreamOps, upstreamRemoteContribution } = policy;
  const { Button, Switch, Menu, IconChevronDownOutlineRegular } = ui;
  const h = React.createElement;
  // Keep the page on DSH's native palette in both light and dark mode.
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
    const [open, setOpen] = React.useState(false);
    const trigger = React.useRef(null);
    const restoreFocus = React.useRef(false);
    React.useEffect(() => { if (disabled) setOpen(false); }, [disabled]);
    React.useEffect(() => {
      if (!disabled && restoreFocus.current) {
        restoreFocus.current = false;
        if (document.activeElement === document.body || document.activeElement === trigger.current) trigger.current?.focus({ preventScroll: true });
      }
    }, [disabled, open]);
    const selected = options.findIndex(option => option.value === value);
    const current = options[selected]?.label ?? placeholder ?? value;
    return h(Menu, {
      open: open && !disabled,
      onClose: () => setOpen(false),
      items: options.map((option, index) => ({ id: String(index), label: option.label })),
      selectedId: selected < 0 ? undefined : String(selected),
      onSelect: id => { const option = options[Number(id)]; if (option && !disabled) { restoreFocus.current = true; setOpen(false); onChange(option.value); } },
      // Anchor to the actual control for the CSS-positioned menus in DSH 0.2.2.
      // The public ref also keeps older portal menus aligned with the trigger.
      align: 'end', portal: true, anchorRef: trigger, minWidthFromAnchor: true, autoFocus: true,
      anchor: h(Button, {
        ref: trigger, type: 'button', variant: 'ghost', className: 'dar-selector', disabled,
        'aria-label': label + '：' + current, 'aria-haspopup': 'menu', 'aria-expanded': open && !disabled,
        onClick: () => setOpen(previous => !previous)
      }, h('span', { className: 'dar-selector-label' }, current), h(IconChevronDownOutlineRegular, { className: 'dar-chevron' }))
    });
  }

  function SettingRow({ title, description, children }) {
    return h('div', { className: 'dar-row' },
      h('div', { className: 'dar-row-copy' }, h('div', { className: 'dar-row-title' }, title), description ? h('p', { className: 'dar-description' }, description) : null),
      children
    );
  }

  function LevelPills({ levels, label }) {
    return h('span', { className: 'dar-levels', role: 'group', 'aria-label': label + '：' + levels.map(level => LABELS[level] || level).join('、') },
      ...levels.map(level => h('span', { key: level, className: 'dar-level' }, LABELS[level] || level)));
  }

  function TemplatePreview({ preset }) {
    return h('div', { className: 'dar-preview', role: 'status' },
      h(LevelPills, { levels: levelsFromEfforts(preset.efforts), label: '模板档位' }),
      h('p', { className: 'dar-meta' }, preset.description)
    );
  }

  function CapabilitySources({ panes }) {
    const prefix = React.useId();
    const [active, setActive] = React.useState(0);
    function navigate(event, index) {
      const end = panes.length - 1;
      const next = { ArrowLeft: index === 0 ? end : index - 1, ArrowRight: index === end ? 0 : index + 1, Home: 0, End: end }[event.key];
      if (typeof next !== 'number') return;
      event.preventDefault();
      setActive(next);
      event.currentTarget.parentElement.children[next]?.focus();
    }
    return h('div', { className: 'dar-sources' },
      h('div', { className: 'dar-tabs', role: 'tablist', 'aria-label': '推理能力来源' }, ...panes.map(({ label }, index) =>
        h('button', { key: label, type: 'button', className: 'dar-tab', role: 'tab',
          id: prefix + '-tab-' + index, 'aria-controls': prefix + '-panel-' + index,
          'aria-selected': active === index, tabIndex: active === index ? 0 : -1,
          onClick: () => setActive(index), onKeyDown: event => navigate(event, index)
        }, label))),
      // Keep drafts and in-flight discovery mounted when the user switches sources.
      ...panes.map(({ label, render }, index) => h('div', {
        key: label, className: 'dar-panel', role: 'tabpanel', id: prefix + '-panel-' + index,
        'aria-labelledby': prefix + '-tab-' + index, hidden: active !== index
      }, render(active !== index)))
    );
  }

  const searchKey = value => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

  function ModelTemplatePicker({ modelId, protocolKey, entries, active, disabled, onApply }) {
    const recommended = entries.find(([, preset]) => preset.recommended);
    const [brand, setBrand] = React.useState('');
    const [query, setQuery] = React.useState('');
    const [selectedId, setSelectedId] = React.useState(active || recommended?.[0] || '');
    React.useEffect(() => {
      setBrand('');
      setQuery('');
      setSelectedId(active || recommended?.[0] || '');
    }, [modelId, protocolKey]);
    const brands = [...new Set(entries.map(([, preset]) => preset.brand))];
    const keywords = query.trim().split(/\s+/).map(searchKey).filter(Boolean);
    const visible = entries.filter(([, preset]) => {
      if (brand && preset.brand !== brand) return false;
      if (!keywords.length) return true;
      const fields = [preset.label, preset.modelId, preset.brand, ...preset.aliases].map(searchKey);
      return keywords.every(keyword => fields.some(field => field.includes(keyword)));
    });
    const selected = visible.find(([id]) => id === selectedId)?.[1];
    return h('fieldset', { className: 'dar-template', disabled },
      h('legend', { className: 'dar-visually-hidden' }, '主流模型模板'),
      h('div', { className: 'dar-filters' },
        h('input', { className: 'dar-template-search', type: 'search', value: query, disabled, placeholder: '搜索名称、型号或别名', 'aria-label': modelId + ' 搜索主流模型模板', onChange: event => setQuery(event.target.value) }),
        h(ChoiceMenu, { label: modelId + ' 模板品牌', value: brand, options: [{ value: '', label: '全部品牌' }, ...brands.map(value => ({ value, label: value }))], disabled, onChange: setBrand })),
      h(SettingRow, { title: '模型模板', description: visible.length + ' 个模板' },
        h(ChoiceMenu, { label: modelId + ' 主流模型模板', value: selected ? selectedId : '', placeholder: '选择模型模板', options: visible.map(([value, preset]) => ({ value, label: preset.label + (preset.recommended ? '（匹配当前模型）' : '') })), disabled: disabled || !visible.length, onChange: setSelectedId })),
      !visible.length ? h('p', { className: 'dar-meta', role: 'status' }, entries.length ? '没有匹配的模板，请清空搜索或选择其他品牌。' : '当前接口没有可用的主流模型模板。') : null,
      selected ? h(TemplatePreview, { preset: selected }) : null,
      h('div', { className: 'dar-template-footer' },
        h(Button, { type: 'button', variant: 'primary', size: 'sm', disabled: disabled || !selected, onClick: () => onApply(selectedId, selected) }, '应用模型模板'),
        active && selectedId === active && selected ? h('span', { className: 'dar-meta' }, '当前已应用') : null)
    );
  }

  function ProtocolTemplatePicker({ modelId, protocolKey, entries, active, recognition, disabled, onApply }) {
    const [selectedId, setSelectedId] = React.useState(active);
    React.useEffect(() => setSelectedId(active), [modelId, protocolKey, active]);
    const options = recognition ? [['auto', { ...recognition, label: '按模型自动匹配', description: recognition.label }], ...entries] : entries;
    const selected = options.find(([id]) => id === selectedId)?.[1];
    return h('fieldset', { className: 'dar-template', disabled },
      h('legend', { className: 'dar-visually-hidden' }, '接口通用模板'),
      h(SettingRow, { title: '能力模板' },
        h(ChoiceMenu, { label: modelId + ' 能力模板', value: selectedId, placeholder: '选择模板', options: options.map(([value, preset]) => ({ value, label: preset.label })), disabled, onChange: setSelectedId })),
      selected ? h(TemplatePreview, { preset: selected }) : h('p', { className: 'dar-meta' }, '按服务商实际支持的协议和档位选择。'),
      h('div', { className: 'dar-actions' }, h(Button, { type: 'button', variant: 'primary', size: 'sm', disabled: disabled || !selected, onClick: () => onApply(selectedId, selected) }, '应用能力模板'))
    );
  }

  function StrengthPicker({ modelId, selection, disabled, recommended, note, onSave, onRestore }) {
    const signature = JSON.stringify(selection.selected);
    const [selected, setSelected] = React.useState(selection.selected);
    React.useEffect(() => { setSelected(JSON.parse(signature)); }, [signature]);
    const dirty = Boolean(selection.automatic) || JSON.stringify(selected) !== signature;
    return h('fieldset', { className: 'dar-strengths', disabled },
      h('legend', null, '自选可用强度'),
      note ? h('p', { className: 'dar-meta dar-strength-note' }, note) : null,
      selection.available.length ? h('div', { className: 'dar-checks', role: 'group', 'aria-label': modelId + ' 可用强度多选' }, ...selection.available.map(level =>
        h('label', { className: 'dar-check', key: level },
          h('input', { type: 'checkbox', checked: selected.includes(level), disabled, 'aria-label': modelId + ' ' + LABELS[level],
            onChange: event => { const checked = event.target.checked; setSelected(previous => LEVELS.filter(value => value === level ? checked : previous.includes(value))); } }),
          LABELS[level]))) : null,
      h('p', { className: 'dar-meta' }, !selection.available.length ? '应用模板或同步上游后可选档位。' : !selected.length ? '请至少勾选一个档位。' : selection.automatic ? '当前是模型推荐档位，保存后生效。' : '勾选要在对话中显示的档位。'),
      h('div', { className: 'dar-actions' },
        selection.available.length ? h(Button, { type: 'button', variant: 'primary', size: 'sm', disabled: disabled || !selected.length || !dirty, onClick: () => onSave(selected) }, '保存所选强度') : null,
        selection.available.length ? h(Button, { type: 'button', variant: 'outline', size: 'sm', disabled: disabled || selected.length === selection.available.length, onClick: () => setSelected([...selection.available]) }, '全选') : null,
        recommended ? h(Button, { type: 'button', variant: 'ghost', size: 'sm', disabled, onClick: async () => { if (await onRestore()) setSelected([...recommended]); } }, '恢复模型推荐') : null)
    );
  }

  function UpstreamPicker({ modelId, current, disabled, read, onApply }) {
    const [pending, setPending] = React.useState(false);
    const [result, setResult] = React.useState(null);
    const [selected, setSelected] = React.useState([]);
    const [mode, setMode] = React.useState('keep');
    const active = React.useRef(true);
    React.useEffect(() => { active.current = true; return () => { active.current = false; }; }, []);
    const available = result?.status === 'ready' ? levelsFromEfforts(result.efforts) : [];
    const retained = available.filter(level => current.includes(level));
    async function load() {
      if (pending || disabled || !read) return;
      setPending(true); setResult(null); setSelected([]);
      try {
        const value = await read();
        if (!active.current) return;
        setResult(value);
        const offered = value.status === 'ready' ? levelsFromEfforts(value.efforts) : [];
        const kept = offered.filter(level => current.includes(level));
        setMode(kept.length ? 'keep' : 'all');
        setSelected(kept.length ? kept : offered);
      } catch {
        if (active.current) setResult({ status: 'unavailable', message: '读取失败，请检查 DSH 连接并确认插件已更新；当前配置已保留。' });
      } finally { if (active.current) setPending(false); }
    }
    return h('fieldset', { className: 'dar-template', disabled: disabled || pending },
      h('legend', { className: 'dar-visually-hidden' }, '同步上游可用推理档位'),
      h('p', { className: 'dar-meta' }, '查看接入服务公布的档位，勾选后同步。'),
      h('div', { className: 'dar-actions' }, h(Button, { type: 'button', variant: 'outline', size: 'sm', disabled: disabled || pending || !read, onClick: load }, pending ? '正在读取上游…' : result ? '重新读取上游档位' : '读取上游档位')),
      result?.status === 'unavailable' ? h('p', { className: 'dar-meta', role: 'status' }, result.message) : null,
      available.length ? h(React.Fragment, null,
        h('p', { className: 'dar-description', role: 'status' }, result.efforts === false ? '上游明确声明此模型不提供推理，只可选择关闭。' : '上游可用档位：' + available.map(level => LABELS[level]).join('、')),
        h(SettingRow, { title: '同步方式' }, h(ChoiceMenu, { label: modelId + ' 上游档位同步方式', value: mode, options: [{ value: 'keep', label: '保留当前勾选' }, { value: 'all', label: '采用全部上游档位' }, { value: 'custom', label: '自选上游档位' }], disabled: disabled || pending, onChange: value => { setMode(value); if (value !== 'custom') setSelected(value === 'all' ? [...available] : retained); } })),
        h('div', { className: 'dar-checks', role: 'group', 'aria-label': modelId + ' 上游可用档位' }, ...available.map(level => h('label', { className: 'dar-check', key: level },
          h('input', { type: 'checkbox', checked: selected.includes(level), disabled: disabled || pending, 'aria-label': modelId + ' 上游 ' + LABELS[level], onChange: event => { const checked = event.target.checked; setMode('custom'); setSelected(previous => available.filter(value => value === level ? checked : previous.includes(value))); } }), LABELS[level]))),
        h('p', { className: 'dar-meta' }, selected.length ? '点击同步后替换当前模型的可用档位；其他模型和连接设置会保留。' : '当前没有勾选可用档位，请至少选择一个。'),
        h('div', { className: 'dar-actions' }, h(Button, { type: 'button', variant: 'primary', size: 'sm', disabled: disabled || pending || !selected.length, onClick: () => onApply(result, selected) }, '同步所选档位'))
      ) : null
    );
  }

  function Page({ mirror, write, reload, readUpstream }) {
    const store = React.useMemo(() => ({ subscribe: listener => mirror.subscribe(listener), getSnapshot: () => mirror.getSnapshot() }), [mirror]);
    const snapshot = React.useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
    const [pending, setPending] = React.useState(false);
    const saving = React.useRef(false);
    const [notice, setNotice] = React.useState('');
    const [error, setError] = React.useState('');
    React.useEffect(() => { let active = true; Promise.resolve().then(() => mirror.ensure()).catch(failure => { if (active) setError(failure?.message || '配置读取失败，请点击刷新重试。'); }); return () => { active = false; }; }, [mirror]);
    const namespaces = snapshot.view?.namespaces ?? [];
    const own = namespaces.find(row => row.ns === 'auto-reasoning') ?? namespaces.find(row => {
      const schema = JSON.stringify(row.schema ?? {});
      return schema.includes('"defaultEffort"') && schema.includes('"followProvider"');
    });
    const enabled = own?.value?.enabled ?? true;
    // Shape check instead of a hard-coded namespace: profile entry ids are user-owned.
    const adapters = namespaces.filter(row => row.value?.providers && JSON.stringify(row.schema ?? {}).includes('"reasoningEfforts"'));
    const editable = snapshot.view?.writable === true && !pending;
    const levelOptions = levels => levels.map(level => ({ value: level, label: LABELS[level] || level }));
    const providerOption = { value: '', label: '跟随服务商默认' };

    async function saveMany(edits, success = '已保存') {
      if (saving.current) return false;
      saving.current = true;
      setPending(true); setError(''); setNotice('');
      try {
        for (const { row, ops } of edits) {
          // These operations were computed from this exact view. A newer revision
          // must conflict instead of overwriting a concurrent model or host edit.
          await write(row.ns, ops, row.revision);
        }
        setNotice(success);
        return true;
      } catch (failure) { setError(failure?.message || '保存失败，请刷新后重试。'); return false; }
      finally { saving.current = false; setPending(false); }
    }
    function save(row, ops) { return saveMany([{ row, ops }]); }

    function configureAutomatically() {
      const edits = adapters.flatMap(row => {
        const ops = Object.entries(row.value.providers).flatMap(([route, profile]) => {
          const follow = own?.value?.followProvider?.includes(JSON.stringify([row.ns, route]));
          return automaticOps(route, profile, follow ? 'provider' : own?.value?.defaultEffort ?? 'medium');
        });
        return ops.length ? [{ row, ops }] : [];
      });
      if (edits.length) void saveMany(edits, '已按模型自动配置；已有能力配置已保留。');
      else { setError(''); setNotice('已识别的模型已有配置；未匹配的模型可手动选择能力模板。'); }
    }

    function providerCard(row, route, profile) {
      if (!profile || typeof profile !== 'object') return null;
      const models = Array.isArray(profile.models) ? profile.models : [];
      const common = commonLevels([], route, profile);
      const current = profile.reasoning ?? '';
      const routeName = profile.displayName || route;
      const protocol = profile.api;
      const protocolKey = JSON.stringify([protocol, profile.baseURL]);
      const templates = compatiblePresets(protocol);
      const preferenceKey = JSON.stringify([row.ns, route]);
      const followsProvider = own?.value?.followProvider?.includes(preferenceKey);
      const preferred = followsProvider ? 'provider' : own?.value?.defaultEffort ?? 'medium';
      return h('section', { className: 'dar-card', key: row.ns + ':' + route },
        h('div', { className: 'dar-provider-head' },
          h('div', { className: 'dar-provider-identity' },
            h('h4', { className: 'dar-provider-name' }, routeName),
            routeName !== route ? h('span', { className: 'dar-meta dar-provider-id' }, route) : null),
          models.length ? h('div', { className: 'dar-provider-default' },
            h('span', { className: 'dar-meta' }, '默认强度'),
            h(ChoiceMenu, { label: routeName + ' 默认强度', value: current, placeholder: current ? '当前档位不可用，请重新选择' : undefined, options: [providerOption, ...levelOptions(common)], disabled: !editable,
            onChange: value => {
              const ops = [value ? { op: 'set', path: ['providers', route, 'reasoning'], value } : { op: 'unset', path: ['providers', route, 'reasoning'] }];
              if (own) {
                const previous = own.value.followProvider ?? [];
                const keys = value ? previous.filter(item => item !== preferenceKey) : [...new Set([...previous, preferenceKey])];
                const preference = { row: own, ops: [{ op: 'set', path: ['followProvider'], value: keys }] };
                // Pin provider-default before removing reasoning, so the host cannot
                // fill it back in between writes. Explicit choices go to the route first.
                void saveMany(!value ? [preference, { row, ops }] : [{ row, ops }, preference]);
              } else void save(row, ops);
            }
          })) : null),
        !models.length ? h('p', { className: 'dar-meta dar-provider-note' }, '使用内置模型目录，可在对话中选择推理强度。') : null,
        models.length > 0 && common.length === 0 ? h('p', { className: 'dar-meta dar-provider-note' }, '当前没有共同档位，可在对话中为各模型分别选择。') : null,
        models.length ? h('div', { className: 'dar-models' }, ...models.map((entry, index) => {
          const model = typeof entry === 'string' ? { id: entry } : entry;
          if (!model || typeof model !== 'object') return null;
          const offered = levelsFromEfforts(model.reasoningEfforts);
          const name = model.name || model.id;
          const named = modelPresets(profile, model);
          const selectedPreset = identifyPreset(profile, model);
          const recognition = automaticModel([], route, profile, { id: model.id });
          const note = model.reasoningEfforts === false ? '已关闭推理，自动配置会保留' : !offered.length ? recognition?.label ?? '未匹配模型规则' : '';
          return h('details', { className: 'dar-model', key: model.id + ':' + index },
            h('summary', { className: 'dar-model-summary' },
              h('span', null, h('span', { className: 'dar-model-name' }, name),
                name !== model.id ? h('span', { className: 'dar-meta dar-model-id' }, model.id) : null),
              offered.length ? h(LevelPills, { levels: offered, label: '可用强度' })
                : h('span', { className: 'dar-meta dar-model-state' }, recognition ? '待自动配置推理能力' : '尚未识别推理能力'),
              h('span', { className: 'dar-model-disclosure' }, '调整模型能力', h(IconChevronDownOutlineRegular, { 'aria-hidden': true }))),
            h('div', { className: 'dar-editor' },
              h(StrengthPicker, { modelId: model.id, selection: strengthSelection(profile, model), disabled: !editable, note, recommended: recognition ? levelsFromEfforts(recognition.efforts) : undefined,
                onSave: selected => {
                  try {
                    const ops = strengthOps(route, profile, index, selected, preferred);
                    void saveMany([{ row, ops }], '已保存所选强度；自动配置会保留你的选择。');
                  } catch (failure) { setError(failure?.message || '强度无法保存，请刷新后重试。'); }
                },
                onRestore: () => {
                  try {
                    return saveMany([{ row, ops: automaticPresetOps(route, profile, index, preferred) }], '已恢复模型推荐强度。');
                  } catch (failure) { setError(failure?.message || '推荐强度无法恢复，请刷新后重试。'); return false; }
                }
              }),
              h(CapabilitySources, { panes: [
                { label: '主流模型模板', render: inactive => h(ModelTemplatePicker, {
                  modelId: model.id, protocolKey, entries: named, active: identifyModelPreset(profile, model), disabled: !editable || inactive,
                  onApply: (id, preset) => {
                    try {
                      const ops = presetOps(route, profile, index, id, preferred);
                      void saveMany([{ row, ops }], '已应用 ' + preset.label + ' 模板；可继续勾选需要的强度。');
                    } catch (failure) { setError(failure?.message || '模型模板无法应用，请刷新后重试。'); }
                  }
                }) },
                { label: '接口通用模板', render: inactive => h(ProtocolTemplatePicker, {
                  modelId: model.id, protocolKey, entries: templates, active: selectedPreset, recognition, disabled: !editable || inactive,
                  onApply: (id, preset) => {
                    try {
                      const ops = id === 'auto' ? automaticPresetOps(route, profile, index, preferred) : presetOps(route, profile, index, id, preferred);
                      void saveMany([{ row, ops }], '已应用 ' + preset.label + '；可继续勾选需要的强度。');
                    } catch (failure) { setError(failure?.message || '模板无法应用，请刷新后重试。'); }
                  }
                }) },
                { label: '同步上游', render: inactive => h(UpstreamPicker, {
                  key: JSON.stringify([row.ns, route, model.id, row.revision]), modelId: model.id, current: offered, disabled: !editable || inactive,
                  read: readUpstream ? () => readUpstream(row.ns, route, model.id, row.revision) : undefined,
                  onApply: (advertised, selected) => {
                    try {
                      const ops = upstreamOps(route, profile, index, advertised, selected, preferred);
                      void saveMany([{ row, ops }], '已同步上游所选档位；自动配置会保留你的选择。');
                    } catch (failure) { setError(failure?.message || '上游档位无法保存，请重新读取后重试。'); }
                  }
                }) }
              ] }),
              !protocol ? h('p', { className: 'dar-meta dar-editor-note' }, '应用模板时会一并设置供应商的接口协议。') : null
            ));
        })) : null
      );
    }

    const failure = error || snapshot.error;
    const loading = snapshot.status === 'loading' || snapshot.status === 'idle';
    return h('div', { className: 'dar' },
      h('div', null,
        h('h2', { className: 'dar-title' }, '推理强度'),
        h('p', { className: 'dar-intro' }, '设置默认强度，以及每个模型在对话中可选的档位。')),
      own ? h('div', { className: 'dar-settings' },
        h(SettingRow, { title: '自动配置推理能力', description: '接入模型或修改连接后，按模型目录、系列和接口协议补齐能力；保留已有配置。' },
          h(Switch, { checked: enabled, disabled: !editable, label: '自动配置推理能力', onChange: checked => { void save(own, [{ op: 'set', path: ['enabled'], value: checked }]); } })),
        h(SettingRow, { title: '新接入模型的默认强度', description: '所选档位不可用时，使用最接近的可用档位。' },
          h(ChoiceMenu, { label: '新接入模型的默认强度', value: own.value.defaultEffort ?? 'medium', options: [{ value: 'provider', label: '跟随服务商默认' }, ...levelOptions(LEVELS)], disabled: !editable,
            onChange: value => { void save(own, [{ op: 'set', path: ['defaultEffort'], value }]); }
          }))
      ) : null,
      h('section', { className: 'dar-section' },
        h('div', { className: 'dar-section-head' }, h('h3', { className: 'dar-section-title' }, '已连接的模型'),
          h('div', { className: 'dar-actions' },
            h(Button, { type: 'button', variant: 'outline', size: 'sm', disabled: !editable || !adapters.length, onClick: configureAutomatically }, '按模型自动配置'),
            h(Button, { type: 'button', variant: 'ghost', size: 'sm', disabled: pending, onClick: async () => { setError(''); try { await reload(); setNotice('已刷新'); } catch { setError('刷新失败，请检查与本机 DSH 的连接。'); } } }, '刷新'))),
        failure || notice || loading ? h('p', { className: failure ? 'dar-status dar-error' : loading ? 'dar-meta' : 'dar-status', role: failure ? 'alert' : 'status', 'aria-live': 'polite' }, failure || notice || '正在读取配置…') : null,
        h('div', { className: 'dar-providers' }, ...adapters.flatMap(row => Object.entries(row.value.providers).map(([route, profile]) => providerCard(row, route, profile)))),
        snapshot.status === 'ready' && adapters.every(row => !Object.keys(row.value.providers).length) ? h('div', { className: 'dar-empty' }, h('div', { className: 'dar-row-title' }, '先连接一个模型'), h('p', { className: 'dar-meta' }, '在“模型”设置中连接接口并保存模型后，这里会显示可调整的推理选项。')) : null)
    );
  }

  return {
    name: 'auto-reasoning-settings',
    inject: ['slots', 'configForms', 'remote', 'remote.settings'],
    apply(ctx) {
      const mirror = ctx.configForms.describe();
      // The ordinary settings controls remain usable if an older Client lacks $mount.
      const upstreamReady = Promise.resolve().then(() => typeof ctx.remote.$mount === 'function' ? ctx.remote.$mount(upstreamRemoteContribution()).then(() => true) : false).catch(() => false);
      const readUpstream = async (ns, route, modelId, revision) => {
        if (!await upstreamReady) return { status: 'unavailable', message: '当前 DSH 客户端暂不支持上游同步接口，请更新 DSH 后重试；当前配置已保留。' };
        const response = await ctx.remote.autoReasoningUpstream.read(ns, route, modelId, revision);
        if (!response.ok) return { status: 'unavailable', message: '读取上游档位失败，请刷新设置或重启 DSH 后重试；当前配置已保留。' };
        return response.value;
      };
      const write = async (ns, ops, revision) => {
        const response = await ctx.remote.settings.mutate(ns, ops, revision);
        if (!response.ok) {
          if (response.error?.code === 'settings/conflict') {
            try { await reload(); } catch { /* Keep the actionable conflict message. */ }
            throw new Error('配置刚刚发生变化，已尝试刷新，请重新选择。');
          }
          throw new Error(response.error?.message || '保存失败');
        }
        mirror.acceptView(response.value);
      };
      const reload = async () => {
        const response = await ctx.remote.settings.describe();
        if (!response.ok) throw new Error('读取失败');
        for (const row of response.value.namespaces) mirror.acceptView(row);
      };
      ctx.effect(() => {
        const style = document.createElement('style'); style.dataset.plugin = 'dsh-auto-reasoning'; style.textContent = css; document.head.append(style);
        return () => style.remove();
      });
      ctx.slots.inject('settings.section', () => ctx.slots.register({ name: 'settings.section', id: 'reasoning', order: 15, label: () => '推理强度', inject: () => ({ mirror, write, reload, readUpstream }) }, Page));
    },
    Page
  };
}
