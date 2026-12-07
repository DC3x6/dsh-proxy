// dsh-proxy — 浏览器 client-plugin（./client）
// 网络代理设置页：直连 dsh 同源路由 /_dsh/dsh-proxy；控件自绘、只引用宿主主题 token，
// 不 require @deepseek-ai/dsh-client-ui-primitives（避免其随宿主升级变动导致 slot 崩溃）。
window.__ModuleLoader__.load({
	id: "@dc3x6/dsh-proxy",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;

		var React = require("react");
		var react_jsx_runtime = require("react/jsx-runtime");

		// 自绘 Button/Input：props 原样透传，用法（variant/disabled/onClick/value/onChange/
		// type/aria-*）与原控件一致；样式见下方 .npx-btn / .npx-input。
		function Button(props) {
			var p = props || {};
			var rest = Object.assign({}, p);
			delete rest.variant;
			delete rest.children;
			delete rest.className;
			var className = "npx-btn npx-btn-" + (p.variant || "default");
			if (p.className) className += " " + p.className;
			return react_jsx_runtime.jsx("button", Object.assign({ type: "button", className: className }, rest, { children: p.children }));
		}
		function Input(props) {
			var p = props || {};
			var rest = Object.assign({}, p);
			delete rest.className;
			var className = "npx-input";
			if (p.className) className += " " + p.className;
			return react_jsx_runtime.jsx("input", Object.assign({ className: className }, rest));
		}

		var css =
			[".npx-root{}",
			".npx-header{padding:2px 0 4px}",
			".npx-kicker{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--dsw-alias-brand-primary,#4f8cff);font-weight:600}",
			".npx-title{font-size:18px;font-weight:650;margin:2px 0 4px;color:var(--dsw-alias-label-primary)}",
			".npx-intro{font-size:12.5px;color:var(--dsw-alias-label-tertiary);margin:0 0 14px;line-height:1.6}",
			".npx-panel{display:flex;flex-direction:column;gap:14px;border:1px solid var(--dsw-alias-border-l2,#2a2f3a);border-radius:12px;padding:16px;background:var(--dsw-alias-bg-layer-2,#1a1e26)}",
			".npx-panel-head{display:flex;align-items:center;justify-content:space-between;gap:10px}",
			".npx-panel-head h3{font-size:13px;font-weight:600;margin:0;color:var(--dsw-alias-label-primary)}",
			".npx-badge{white-space:nowrap;border-radius:999px;padding:2px 10px;font-size:11px;font-weight:500;background:var(--dsw-alias-bg-module-platform,#232733);color:var(--dsw-alias-label-secondary)}",
			".npx-badge.ok{color:var(--dsw-alias-label-success,#2ecc71)}",
			".npx-badge.warn{color:var(--dsw-alias-label-warning,#f1c40f)}",
			".npx-switch{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--dsw-alias-label-primary)}",
			".npx-switch input{accent-color:var(--dsw-alias-brand-primary,#4f8cff);width:16px;height:16px;cursor:pointer}",
			".npx-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}",
			".npx-field{display:flex;flex-direction:column;gap:6px}",
			".npx-field:has(> textarea){grid-column:1/-1}",
			".npx-field-label{font-size:12px;color:var(--dsw-alias-label-secondary);font-weight:500}",
			".npx-field-hint{font-size:11px;color:var(--dsw-alias-label-tertiary);line-height:1.5}",
			".npx-input{height:32px;box-sizing:border-box;width:100%;background:var(--dsw-alias-bg-layer-1,#12151b);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2,#2a2f3a);border-radius:8px;padding:0 10px;font:inherit;font-size:13px;outline:none}",
			".npx-input:focus{border-color:var(--dsw-alias-brand-primary,#4f8cff)}",
			".npx-btn{appearance:none;cursor:pointer;font:inherit;font-size:13px;font-weight:500;height:32px;padding:0 14px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2,#2a2f3a);background:var(--dsw-alias-bg-layer-1,#12151b);color:var(--dsw-alias-label-primary);transition:border-color .14s,background .14s}",
			".npx-btn:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary,#4f8cff)}",
			".npx-btn:disabled{opacity:.5;cursor:not-allowed}",
			".npx-btn-primary{background:var(--dsw-alias-brand-primary,#4f8cff);border-color:var(--dsw-alias-brand-primary,#4f8cff);color:#fff}",
			".npx-btn-outline{background:none}",
			".npx-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4f8cff);outline-offset:2px}",
			".npx-input:focus-visible,.npx-select:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4f8cff);outline-offset:1px}",
			".npx-input[aria-invalid=\"true\"]{border-color:var(--dsw-alias-label-danger,#e74c3c)}",
			".npx-select{height:32px;box-sizing:border-box;background:var(--dsw-alias-bg-layer-1,#12151b);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2,#2a2f3a);border-radius:8px;padding:0 8px;font:inherit;font-size:13px}",
			".npx-tab:focus-visible,.npx-log-item:focus-visible,.npx-log-detail-btn:focus-visible,.jcollapse:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4f8cff);outline-offset:1px}",
			".npx-providers{margin-top:6px;border-top:1px solid var(--dsw-alias-border-l2,#2a2f3a);padding-top:12px;display:flex;flex-direction:column;gap:8px}",
			".npx-providers-head{display:flex;align-items:baseline;gap:8px}",
			".npx-providers-head h3{font-size:13px;font-weight:600;margin:0;color:var(--dsw-alias-label-primary)}",
			".npx-providers-hint{font-size:11px;color:var(--dsw-alias-label-tertiary);line-height:1.5}",
			".npx-provider-row{display:grid;grid-template-columns:minmax(80px,0.9fr) 120px minmax(160px,1.6fr) auto auto;gap:8px;align-items:center}",
			".npx-provider-id{font-size:12px;font-family:var(--ds-font-family-code,monospace);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
			".npx-provider-row select,.npx-provider-row input.npx-provider-hosts{height:30px;box-sizing:border-box;background:var(--dsw-alias-bg-layer-1,#12151b);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2,#2a2f3a);border-radius:8px;padding:0 8px;font:inherit;font-size:12px;min-width:0}",
			".npx-provider-tls{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--dsw-alias-label-secondary);white-space:nowrap}",
			".npx-provider-del{height:28px;width:28px;border:1px solid var(--dsw-alias-border-l2,#2a2f3a);border-radius:8px;background:none;color:var(--dsw-alias-label-tertiary);cursor:pointer;line-height:1}",
			".npx-provider-add{display:flex;gap:8px;align-items:center;margin-top:2px}",
			".npx-provider-add input{height:30px;box-sizing:border-box;flex:1;background:var(--dsw-alias-bg-layer-1,#12151b);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2,#2a2f3a);border-radius:8px;padding:0 8px;font:inherit;font-size:12px;min-width:0}",
			".npx-full{grid-column:1/-1}",
			".npx-alert{border-radius:8px;padding:8px 12px;font-size:12px;line-height:1.5}",
			".npx-alert.ok{background:rgba(46,204,113,.12);color:var(--dsw-alias-label-success)}",
			".npx-alert.err{background:rgba(231,76,60,.12);color:var(--dsw-alias-label-danger,#e74c3c)}",
			".npx-save{display:flex;gap:8px;align-items:center;margin-top:4px}",
			".npx-probe{display:flex;flex-direction:column;gap:10px;border-top:1px solid var(--dsw-alias-border-l2,#2a2f3a);padding-top:12px}",
			".npx-probe-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;font-size:12px}",
			".npx-probe-stat{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-radius:8px;background:var(--dsw-alias-bg-layer-1,#12151b)}",
			".npx-probe-stat b{font-weight:600;font-size:13px;color:var(--dsw-alias-label-primary)}",
			".npx-probe-stat span{font-size:11px;color:var(--dsw-alias-label-tertiary)}",
			".npx-tabs{display:flex;gap:2px;border-bottom:1px solid var(--dsw-alias-border-l2,#2a2f3a);margin-bottom:14px}",
			".npx-tab{appearance:none;border:none;background:none;cursor:pointer;font:inherit;font-size:13px;padding:8px 14px;color:var(--dsw-alias-label-tertiary);border-bottom:2px solid transparent;margin-bottom:-1px}",
			".npx-tab.on{color:var(--dsw-alias-label-primary);font-weight:600;border-bottom-color:var(--dsw-alias-brand-primary,#4f8cff)}",
			".npx-log-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;font-size:12px}",
			".npx-log-stat{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-radius:8px;background:var(--dsw-alias-bg-layer-1,#12151b)}",
			".npx-log-stat b{font-weight:600;font-size:14px;color:var(--dsw-alias-label-primary)}",
			".npx-log-stat span{font-size:11px;color:var(--dsw-alias-label-tertiary)}",
			".npx-log-head{display:flex;align-items:center;justify-content:space-between;gap:10px}",
			".npx-log-hint{font-size:11px;color:var(--dsw-alias-label-tertiary);line-height:1.5}",
			".npx-log-list{display:flex;flex-direction:column;gap:4px}",
			".npx-log-more{display:flex;justify-content:center;padding:2px 0 4px}",
			// ── 日志列表（v0.7.9）：配色全部回归宿主主题变量，结构只留层次 ──
			".npx-log-item{position:relative;border:1px solid var(--dsw-alias-border-l2,#2a2f3a);border-radius:9px;padding:7px 12px 7px 14px;background:var(--dsw-alias-bg-layer-1,#12151b);cursor:pointer;transition:border-color .14s,background .14s;overflow:hidden}",
			".npx-log-item::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--edge,var(--dsw-alias-border-l2,#3a4354));transition:width .14s}",
			".npx-log-item:hover{border-color:var(--dsw-alias-brand-primary,#4f8cff);background:var(--dsw-alias-bg-layer-2,#161a23)}",
			".npx-log-item:hover::before{width:5px}",
			".npx-log-item.sel{border-color:var(--dsw-alias-brand-primary,#4f8cff);background:var(--dsw-alias-bg-layer-2,#161a23)}",
			".npx-log-item.ok{--edge:var(--dsw-alias-label-success,#2ecc71)}.npx-log-item.err{--edge:var(--dsw-alias-label-danger,#e74c3c)}.npx-log-item.live{--edge:var(--dsw-alias-label-tertiary,#8b93a3)}",
			".npx-log-line{display:flex;gap:9px;align-items:center;font-size:12px;flex-wrap:nowrap;min-width:0}",
			".npx-log-m{flex:none;font-size:10.5px;font-weight:700;letter-spacing:.5px;color:var(--dsw-alias-label-secondary,#9fb0c8);background:var(--dsw-alias-bg-layer-2,#1a1e26);border:1px solid var(--dsw-alias-border-l2,#2a2f3a);border-radius:5px;padding:1px 7px;white-space:nowrap}",
			".npx-log-u{color:var(--dsw-alias-label-primary,#e2eaf5);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1;min-width:0;font-size:12.5px}",
			".npx-log-b{color:var(--dsw-alias-label-tertiary,#7d8aa0);white-space:nowrap;font-size:11px;font-variant-numeric:tabular-nums}",
			".npx-log-s{flex:none;min-width:34px;text-align:right;font-weight:700;font-size:12px;font-variant-numeric:tabular-nums}",
			".npx-log-s.ok{color:var(--dsw-alias-label-success,#2ecc71)}.npx-log-s.err{color:var(--dsw-alias-label-danger,#e74c3c)}",
			// 一次点击的轻量展开：关键元信息一行，不用弹窗
			".npx-log-quick{display:flex;gap:14px;align-items:center;flex-wrap:wrap;padding:7px 2px 2px;margin-top:6px;border-top:1px dashed var(--dsw-alias-border-l2,#2a2f3a);font-size:11px;color:var(--dsw-alias-label-tertiary,#93a2ba)}",
			".npx-log-quick b{color:var(--dsw-alias-label-primary,#c4d1e4);font-weight:600}",
			".npx-log-detail-btn{margin-left:auto;appearance:none;border:1px solid var(--dsw-alias-border-l2,#2a2f3a);background:transparent;color:var(--dsw-alias-brand-primary,#4f8cff);border-radius:7px;padding:3px 12px;font-size:11px;cursor:pointer;transition:background .14s,border-color .14s;white-space:nowrap;font:inherit;font-size:11px}",
			".npx-log-detail-btn:hover{border-color:var(--dsw-alias-brand-primary,#4f8cff);background:var(--dsw-alias-bg-layer-2,#1a1e26)}",
			".npx-log-e{color:var(--dsw-alias-label-danger,#e74c3c);font-size:11px;margin-top:4px;word-break:break-all}",
			// ── 日志详情弹窗（v0.7.9）：配色回归主题变量，结构只留层次 ──
			".npx-modal-mask{position:fixed;inset:0;background:rgba(8,10,14,.62);backdrop-filter:blur(3px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:24px;animation:npxFadeIn .16s ease}",
			"@keyframes npxFadeIn{from{opacity:0}to{opacity:1}}",
			"@keyframes npxSlideUp{from{transform:translateY(12px) scale(.985);opacity:.5}to{transform:translateY(0) scale(1);opacity:1}}",
			".npx-modal{position:relative;width:min(880px,96vw);max-height:88vh;display:flex;flex-direction:column;border:1px solid var(--dsw-alias-border-l1,#39414f);border-radius:14px;background:var(--dsw-alias-bg-layer-1,#141821);box-shadow:0 18px 60px rgba(0,0,0,.5);animation:npxSlideUp .2s cubic-bezier(.22,1,.36,1);overflow:hidden}",
			".npx-modal-head{display:flex;align-items:center;gap:12px;padding:14px 20px 12px;border-bottom:1px solid var(--dsw-alias-border-l2,#2a2f3a);flex:none}",
			".npx-modal-title{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary,#e8eef7);flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:ui-monospace,'Cascadia Code',Consolas,monospace}",
			".npx-modal-close{flex:none;appearance:none;border:1px solid var(--dsw-alias-border-l2,#2a2f3a);background:transparent;color:var(--dsw-alias-label-secondary,#93a2ba);border-radius:8px;width:28px;height:28px;cursor:pointer;font-size:13px;line-height:1;transition:all .14s}",
			".npx-modal-close:hover{border-color:var(--dsw-alias-label-danger,#e74c3c);color:var(--dsw-alias-label-danger,#e74c3c)}",
			".npx-modal-meta{display:flex;gap:7px;flex-wrap:wrap;padding:12px 20px 0;flex:none}",
			".npx-modal-meta .npx-chip{font-size:11px;padding:3px 10px;border-radius:99px;border:1px solid var(--dsw-alias-border-l2,#2a2f3a);color:var(--dsw-alias-label-secondary,#aab6c9);background:var(--dsw-alias-bg-layer-2,#1a1e26);white-space:nowrap;font-variant-numeric:tabular-nums}",
			".npx-modal-meta .npx-chip.ok{color:var(--dsw-alias-label-success,#2ecc71);border-color:var(--dsw-alias-label-success,#2ecc71);font-weight:600}",
			".npx-modal-meta .npx-chip.err{color:var(--dsw-alias-label-danger,#e74c3c);border-color:var(--dsw-alias-label-danger,#e74c3c);font-weight:600}",
			".npx-modal-body{flex:1;overflow-y:auto;padding:14px 20px 20px;display:flex;flex-direction:column;gap:16px;min-height:0}",
			".npx-modal-body::-webkit-scrollbar{width:8px}.npx-modal-body::-webkit-scrollbar-thumb{background:var(--dsw-alias-border-l1,#39414f);border-radius:4px}",
			".npx-modal-sec-h{display:flex;align-items:center;gap:9px;font-size:11.5px;font-weight:700;letter-spacing:.6px;margin:2px 0 7px;text-transform:uppercase}",
			".npx-modal-sec-h::before{content:'';width:3px;height:13px;border-radius:2px}",
			".npx-modal-sec-h::after{content:'';flex:1;height:1px;background:var(--dsw-alias-border-l2,#2a2f3a)}",
			".npx-modal-sec-h.req{color:var(--dsw-alias-brand-primary,#4f8cff)}.npx-modal-sec-h.req::before{background:var(--dsw-alias-brand-primary,#4f8cff)}",
			".npx-modal-sec-h.res{color:var(--dsw-alias-label-success,#2ecc71)}.npx-modal-sec-h.res::before{background:var(--dsw-alias-label-success,#2ecc71)}",
			".npx-json-pre{margin:8px 0 0;padding:8px;border-radius:6px;background:var(--dsw-alias-bg-layer-2,#1a1e26);border:1px solid var(--dsw-alias-border-l2,#2a2f3a);font-family:ui-monospace,'Cascadia Code',Consolas,monospace;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-primary,#dbe2ee);white-space:pre-wrap;word-break:break-all}",
			".npx-log-filter{display:flex;gap:8px;align-items:center}",
			".npx-log-filter input{flex:1;height:30px;background:var(--dsw-alias-bg-layer-1,#12151b);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2,#2a2f3a);border-radius:8px;padding:0 10px;font:inherit;font-size:12px}",
			".npx-log-filter input:focus{outline:none;border-color:var(--dsw-alias-brand-primary,#4f8cff)}",
			".npx-bodywrap{display:flex;flex-direction:column;gap:6px;min-width:0}",
			".npx-json{font-family:ui-monospace,'Cascadia Code',Consolas,monospace;font-size:12px;line-height:1.7;color:var(--dsw-alias-label-primary,#dbe2ee);padding:10px 12px;border-radius:8px;background:var(--dsw-alias-bg-layer-2,#1a1e26);border:1px solid var(--dsw-alias-border-l2,#2a2f3a);user-select:text}",
			".npx-json .jkey{color:var(--dsw-alias-brand-primary,#4f8cff);font-weight:600}",
			".npx-json .jstr{color:var(--dsw-alias-label-success,#2ecc71)}",
			".npx-json .jstr-long{display:inline-block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:bottom}",
			".npx-json .jnum{color:var(--dsw-alias-label-warning,#f1c40f)}",
			".npx-json .jbool,.npx-json .jnull{color:var(--dsw-alias-label-secondary,#aab2c0);font-weight:600}",
			".npx-json .jdim{color:var(--dsw-alias-label-tertiary,#8b93a3)}",
			".npx-json .jbracket{color:var(--dsw-alias-label-tertiary,#8b93a3)}",
			".npx-json-row{display:flex;align-items:flex-start;min-width:0}",
			".npx-json-row:hover{background:rgba(255,255,255,.03);border-radius:4px}",
			".npx-json-indent{flex:none;display:inline-block;white-space:pre}",
			".npx-json-key{flex:none;padding-right:2px;white-space:nowrap}",
			".npx-json-key .jcollapse{display:inline-block;width:14px;text-align:center;cursor:pointer;user-select:none}",
			".npx-json-key .jcollapse:hover{color:var(--dsw-alias-label-primary)}",
			".npx-json-val{min-width:0;flex:1 1 auto;word-break:break-all}",
			".npx-json-val .jstr-long{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer}",
			".npx-json-val .jstr-long:hover{color:var(--dsw-alias-label-primary)}",
			".npx-json-kids{margin-left:2px}",
			".npx-json .jcollapse{font-size:10px}",
			".npx-log-empty{padding:24px;text-align:center;font-size:12px;color:var(--dsw-alias-label-tertiary)}",
			".npx-chart-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}",
			".npx-chart-card{position:relative;border:1px solid var(--dsw-alias-border-l2,#2a2f3a);border-radius:12px;padding:11px 12px 10px;background:linear-gradient(180deg,var(--dsw-alias-bg-layer-1,#141821) 0%,var(--dsw-alias-bg-layer-2,#1a1e26) 100%);min-width:0;overflow:hidden;transition:border-color .18s,box-shadow .18s}",
			".npx-chart-card:hover{border-color:var(--dsw-alias-brand-primary,#4f8cff);box-shadow:0 0 0 1px rgba(79,140,255,.25),0 6px 18px rgba(0,0,0,.25)}",
			".npx-chart-card::before{content:'';position:absolute;inset:0 0 auto 0;height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.14),transparent);pointer-events:none}",
			".npx-chart-card.wide{grid-column:1/-1}",
			".npx-chart-title{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary);margin:0 0 10px}",
			".npx-chart-title::before{content:'';width:3px;height:12px;border-radius:2px;background:linear-gradient(180deg,var(--dsw-alias-brand-primary,#4f8cff),rgba(79,140,255,.25))}",
			".npx-chart-sub{font-size:11px;color:var(--dsw-alias-label-tertiary);font-weight:400;margin-left:auto;font-variant-numeric:tabular-nums}",
			".npx-svg{width:100%;height:auto;display:block}",
			".npx-svg rect.bar{transition:filter .15s}",
			".npx-svg rect.bar:hover{filter:brightness(1.3)}",
			".npx-stat-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}",
			".npx-stat{position:relative;display:flex;flex-direction:column;gap:2px;padding:10px 12px 9px;border:1px solid var(--dsw-alias-border-l2,#2a2f3a);border-radius:12px;background:linear-gradient(180deg,var(--dsw-alias-bg-layer-1,#141821) 0%,var(--dsw-alias-bg-layer-2,#1a1e26) 100%);overflow:hidden}",
			".npx-stat::after{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--sc,#4f8cff);opacity:.9}",
			".npx-stat-label{font-size:11px;color:var(--dsw-alias-label-tertiary);letter-spacing:.04em}",
			".npx-stat-value{font-size:18px;font-weight:650;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums;line-height:1.15}",
			".npx-stat-value.err{color:var(--dsw-alias-label-danger,#e74c3c)}",
			".npx-stat-value.ok{color:var(--dsw-alias-label-success,#2ecc71)}",
			".npx-hbar-row{display:grid;grid-template-columns:minmax(90px,160px) 1fr auto;gap:10px;align-items:center;font-size:11.5px;padding:3px 6px;border-radius:7px;transition:background .15s}",
			".npx-hbar-row:hover{background:rgba(255,255,255,.04)}",
			".npx-hbar-name{color:var(--dsw-alias-label-primary);min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.3;font-family:var(--dsw-font-mono,ui-monospace,monospace);font-size:11px}",
			".npx-hbar-track{height:9px;border-radius:5px;background:var(--dsw-alias-bg-layer-2,#1a1e26);box-shadow:inset 0 1px 3px rgba(0,0,0,.45);overflow:hidden;display:block}",
			".npx-hbar-fill{height:100%;border-radius:5px;display:block;position:relative;transition:width .5s cubic-bezier(.22,1,.36,1)}",
			".npx-hbar-fill::after{content:'';position:absolute;inset:0 0 auto 0;height:45%;border-radius:5px 5px 40% 40%;background:linear-gradient(180deg,rgba(255,255,255,.35),transparent);pointer-events:none}",
			".npx-hbar-val{color:var(--dsw-alias-label-tertiary);white-space:nowrap;font-variant-numeric:tabular-nums;font-size:11px}",
			".npx-stack{display:flex;gap:2px;height:18px;border-radius:6px;overflow:hidden;box-shadow:inset 0 1px 3px rgba(0,0,0,.45)}",
			".npx-stack-seg{height:100%;min-width:3px;position:relative;transition:filter .15s}",
			".npx-stack-seg:hover{filter:brightness(1.3)}",
			".npx-stack-seg::after{content:'';position:absolute;inset:0 0 auto 0;height:46%;background:linear-gradient(180deg,rgba(255,255,255,.28),transparent)}",
			".npx-legend{display:flex;flex-wrap:wrap;gap:5px 16px;margin-top:10px;font-size:11px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums}",
			".npx-legend .npx-dot{box-shadow:0 0 6px currentColor}",
			".npx-dot{display:inline-block;width:8px;height:8px;border-radius:4px;margin-right:5px}",
			".npx-chart-empty{border:1px dashed var(--dsw-alias-border-l2,#2a2f3a);border-radius:10px;padding:22px;text-align:center;font-size:11.5px;color:var(--dsw-alias-label-tertiary)}"].join("");

		var NS = "dsh-proxy";
		var zh = {
			kicker: "DSH 插件",
			nav: "网络代理",
			subtitle: "让 agent 的网络请求（web 搜索 / web_fetch / 外部 API）走本机代理。改动即时生效，无需重启。",
			globalTitle: "全局代理",
			globalHint: "开启后，模型请求、联网搜索、网页抓取等所有出站请求默认走此代理；未单独设置「模型代理」的提供商也走这里。",
			proxyMode: "代理方式",
			modeOff: "关闭",
			modeSystem: "系统代理（自动检测）",
			modeManual: "手动代理",
			detected: "检测到系统代理：",
			notDetected: "未检测到系统代理，将沿用手填地址。",
			refresh: "重新检测",
			advanced: "高级设置",
			saving: "正在保存…",
			discard: "放弃修改",
			unsaved: "有未保存的修改",
			accent: "强调色",
			accentOrange: "陶土橙",
			accentBlue: "蓝色",
			accentBlack: "黑色",
			invalid: "无效",
			status: "当前状态",
			statusOn: "代理已启用",
			statusOff: "代理已关闭（直连）",
			statusLoading: "正在读取配置…",
			statusUnavailable: "无法连接管理服务",
			enable: "启用代理",
			follow: "跟随系统代理",
			followHintShort: "开启后自动跟随系统代理的端口变化（3 秒内生效）；系统关闭时按下方手填地址转发。",
			sysOk: "系统代理已启用",
			sysOff: "系统代理未开启，按下方手填地址转发",
			sysPac: "系统为 PAC 模式，暂不支持跟随（沿用手动配置）",
			sysUnavailable: "无法读取系统代理设置（沿用手动配置）",
			followManualNote: "下方地址/端口仅作兜底，跟随中不会自动改变。",
			followEffective: "（跟随系统）：",
			followInactive: "（跟随系统）：",
			harnessUnverified: "web_fetch 未经代理（harness 层路由自检未通过）",
			harnessSocks: "web_fetch 未经代理（SOCKS5 不适用 harness 层，改用 HTTP 协议可覆盖）",
			harnessUnavailable: "web_fetch 未经代理（harness 代理层不可用）",
			harnessError: "web_fetch 未经代理（安装失败）",
			protocol: "协议",
			alpn: "TLS ALPN",
			alpnHint: "默认只声明 HTTP/1.1。部分代理见到 h2 会重置连接，此时保持默认。",
			alpnH1: "仅 HTTP/1.1（默认）",
			alpnH2: "优先 HTTP/2",
			alpnOff: "不声明 ALPN",
			h2Fallback: "h2 失败时降级重试",
			h2FallbackHint: "仅在「优先 HTTP/2」时生效；请求尚未发出前被重置才会重试。",
			host: "代理地址",
			port: "端口",
			timeout: "代理请求超时（秒）",
			timeoutInvalid: "请输入 0.001–2147483.647 秒，最多 3 位小数；0 不表示无限等待。",
			username: "用户名（可选）",
			password: "密码（可选）",
			noProxy: "NO_PROXY",
			noProxyHint: "逗号分隔的 host；命中则直连，不经代理。默认排除本地回环。",
			save: "保存设置",
			saved: "已保存，已生效",
			saveFailed: "保存失败，请检查输入与连接",
			switchFailed: "开关应用失败，已还原",
			reload: "重新读取",
			http: "HTTP (CONNECT 隧道)",
			socks5: "SOCKS5",
			placeholderHost: "如 127.0.0.1",
			placeholderPort: "如 7890",
			test: "测试连接",
			testing: "测试中…",
			testOk: "代理连通正常",
			testFail: "代理不可用",
			rttProxy: "代理 TCP",
			rttTotal: "总延迟(经代理)",
			httpStatus: "目标状态",
			statMs: "ms",
			tabProxy: "代理设置",
			tabLog: "请求日志",
			logTitle: "请求日志",
			logHint: "内存记录，永不落盘；记录经本插件代理的所有请求（agent fetch 与 web_fetch 的 CONNECT 隧道）。TLS 隧道内容加密，仅记录目标与流量字节数。最多保留 500 条。",
			logTotal: "总请求",
			logUp: "上行流量",
			logDown: "下行流量",
			logErrors: "错误",
			logClear: "清空日志",
			logMore: "显示更早日志",
			logFilterPh: "过滤：输入 URL / 主机 / 方法关键词",
			logFilterNone: "没有匹配的记录",
			logSideReq: "请求",
			logSideRes: "响应",
			logDetailTitle: "日志详情",
			logDetailClose: "关闭",
			logDetailBtn: "详情",
			hostShort: "主机",
			channelShort: "通道",
			msShort: "耗时",
			logFullReq: "查看全部请求内容",
			logFullRes: "查看全部响应内容",
			logFullLoading: "加载中…",
			logFullTooLarge: "内容超过 256KB，未保留完整内容",
			logFullBinary: "二进制内容，未保留",
			logFullEvicted: "完整内容已因总池上限被挤出",
			logFullGone: "该条日志已被淘汰，完整内容不再可用",
			logFullNone: "未保留完整内容",
			logEmpty: "暂无记录。启用代理后，经插件转发的请求会出现在这里。",
			logRelay: "本地中继",
			logRelayOff: "未运行（停用时无 web_fetch 记录）",
			tabCharts: "流量图表",
			chartTitle: "流量图表",
			chartHint: "基于内存日志实时聚合，每 5 秒刷新；仅统计环形缓冲内的记录（最多 500 条），清空日志后图表归零。",
			chartEmpty: "暂无数据。启用代理后，经过插件的请求会在这里生成图表。",
			chartTimeline: "请求时间线",
			chartBucket: "每桶",
			chartStatus: "状态分布",
			chartLatency: "耗时分布",
			chartChannel: "通道分布",
			chartTopHosts: "目标主机 TOP 10",
			chartLatencySub: "仅统计已完成请求",
			ch2: "2xx 成功",
			ch3: "3xx 重定向",
			ch4: "4xx 客户端错误",
			ch5: "5xx 服务端错误",
			chErr: "连接错误",
			chLive: "进行中",
			chOther: "无状态",
			chFetch: "agent fetch",
			chTunnel: "CONNECT 隧道",
			chPlain: "relay 明文 HTTP",
			chartAvg: "平均",
			chartP50: "中位",
			providersTitle: "模型代理",
			providersHint: "按模型服务商单独设置代理，优先级高于全局代理；hosts 留空时自动从 DSH 提供商配置（baseURL）推导。",
			providersEmpty: "还没有单独配置模型代理。",
			providersModeDefault: "跟随全局",
			providersModeProxy: "使用代理",
			providersModeDirect: "直连",
			providersHostsPh: "目标主机，如 api.example.com（留空自动推导）",
			providersTls: "忽略证书校验",
			providersAddPh: "输入 provider id，如 my-provider",
			providersAdd: "添加",
			providersDelete: "删除",
			jsonItems: " 项",
			jsonKeys: " 键",
		};
		var en = {
			kicker: "DSH plugin",
			nav: "Network Proxy",
			subtitle: "Route the agent's network requests (web search / web_fetch / external APIs) through a local proxy. Changes apply immediately.",
			globalTitle: "Global proxy",
			globalHint: "When on, model requests, web search, web fetch and other outbound requests use this proxy by default; providers without their own model-proxy override also use it.",
			proxyMode: "Proxy mode",
			modeOff: "Off",
			modeSystem: "System proxy (auto-detect)",
			modeManual: "Manual proxy",
			detected: "Detected system proxy: ",
			notDetected: "No system proxy detected; the manual address is used.",
			refresh: "Detect again",
			advanced: "Advanced",
			saving: "Saving…",
			discard: "Discard changes",
			unsaved: "Unsaved changes",
			accent: "Accent colour",
			accentOrange: "Terracotta",
			accentBlue: "Blue",
			accentBlack: "Black",
			invalid: "invalid",
			status: "Current state",
			statusOn: "Proxy enabled",
			statusOff: "Proxy off (direct)",
			statusLoading: "Loading config…",
			statusUnavailable: "Management service unreachable",
			enable: "Enable proxy",
			follow: "Follow system proxy",
			followHintShort: "Automatically follows the system proxy's port changes (within 3s); when off, forwards via the manual address below.",
			sysOk: "System proxy is on",
			sysOff: "System proxy is off, forwarding via the manual address below",
			sysPac: "System uses PAC; following unavailable (manual config kept)",
			sysUnavailable: "Cannot read system proxy settings (manual config kept)",
			followManualNote: "Address/port below are fallback only and won't change while following.",
			followEffective: "(following system): ",
			followInactive: "(following system): ",
			harnessUnverified: "web_fetch is not proxied (harness route self-check failed)",
			harnessSocks: "web_fetch is not proxied (SOCKS5 unsupported by the harness layer; switch to HTTP to cover it)",
			harnessUnavailable: "web_fetch is not proxied (harness proxy layer unavailable)",
			harnessError: "web_fetch is not proxied (install failed)",
			protocol: "Protocol",
			alpn: "TLS ALPN",
			alpnHint: "HTTP/1.1 only by default. Some proxies reset connections that offer h2 — keep the default there.",
			alpnH1: "HTTP/1.1 only (default)",
			alpnH2: "Prefer HTTP/2",
			alpnOff: "No ALPN",
			h2Fallback: "Fall back when h2 fails",
			h2FallbackHint: "Only with “Prefer HTTP/2”; retries only when the reset happens before the request is sent.",
			host: "Proxy address",
			port: "Port",
			timeout: "Proxy request timeout (seconds)",
			timeoutInvalid: "Enter 0.001–2147483.647 seconds with at most 3 decimal places. Zero does not mean unlimited.",
			username: "Username (optional)",
			password: "Password (optional)",
			noProxy: "NO_PROXY",
			noProxyHint: "Comma-separated hosts; matched hosts connect directly. Loopback excluded by default.",
			save: "Save settings",
			saved: "Saved & applied",
			saveFailed: "Save failed - check input and connection",
			switchFailed: "Failed to apply switch, reverted",
			reload: "Reload",
			http: "HTTP (CONNECT tunnel)",
			socks5: "SOCKS5",
			placeholderHost: "e.g. 127.0.0.1",
			placeholderPort: "e.g. 7890",
			test: "Test connection",
			testing: "Testing…",
			testOk: "Proxy reachable",
			testFail: "Proxy unavailable",
			rttProxy: "Proxy TCP",
			rttTotal: "Total (via proxy)",
			httpStatus: "Target status",
			statMs: "ms",
			tabProxy: "Proxy",
			tabLog: "Request log",
			logTitle: "Request log",
			logHint: "In-memory only, never written to disk. Records every request through this plugin (agent fetch and web_fetch CONNECT tunnels). TLS tunnel contents are encrypted; only the target and byte counts are recorded. Last 500 entries kept.",
			logTotal: "Requests",
			logUp: "Sent",
			logDown: "Received",
			logErrors: "Errors",
			logClear: "Clear log",
			logMore: "Show older entries",
			logFilterPh: "Filter by URL / host / method",
			logFilterNone: "No matching entries",
			logSideReq: "Request",
			logSideRes: "Response",
			logDetailTitle: "Log detail",
			logDetailClose: "Close",
			logDetailBtn: "Detail",
			hostShort: "Host",
			channelShort: "Channel",
			msShort: "Time",
			logFullReq: "View full request body",
			logFullRes: "View full response body",
			logFullLoading: "Loading…",
			logFullTooLarge: "Body exceeds 256KB; full content not kept",
			logFullBinary: "Binary content; not kept",
			logFullEvicted: "Full content evicted by the pool limit",
			logFullGone: "Entry evicted; full content no longer available",
			logFullNone: "Full content not kept",
			logEmpty: "No entries yet. Requests forwarded through the plugin appear here once the proxy is enabled.",
			logRelay: "Local relay",
			logRelayOff: "not running (no web_fetch entries while off)",
			tabCharts: "Charts",
			chartTitle: "Traffic charts",
			chartHint: "Aggregated live from the in-memory log, refreshed every 5s; covers the ring buffer only (last 500 entries) and resets when the log is cleared.",
			chartEmpty: "No data yet. Charts appear once requests go through the proxy.",
			chartTimeline: "Request timeline",
			chartBucket: "per bucket",
			chartStatus: "Status distribution",
			chartLatency: "Latency distribution",
			chartChannel: "Channels",
			chartTopHosts: "Top 10 hosts",
			chartLatencySub: "finished requests only",
			ch2: "2xx OK",
			ch3: "3xx redirect",
			ch4: "4xx client error",
			ch5: "5xx server error",
			chErr: "Connection error",
			chLive: "In flight",
			chOther: "No status",
			chFetch: "agent fetch",
			chTunnel: "CONNECT tunnel",
			chPlain: "relay plain HTTP",
			chartAvg: "avg",
			chartP50: "p50",
			providersTitle: "Model proxy",
			providersHint: "Per model-provider proxy overrides; takes precedence over the global proxy. Leave hosts empty to derive them from the provider's baseURL in DSH settings.",
			providersEmpty: "No model-proxy overrides yet.",
			providersModeDefault: "Follow global",
			providersModeProxy: "Use proxy",
			providersModeDirect: "Direct",
			providersHostsPh: "Target hosts, e.g. api.example.com (empty = derive)",
			providersTls: "Skip certificate validation",
			providersAddPh: "Provider id, e.g. my-provider",
			providersAdd: "Add",
			providersDelete: "Delete",
			jsonItems: " items",
			jsonKeys: " keys",
		};

		var API = "/_dsh/dsh-proxy";
		var LOG_API = "/_dsh/dsh-proxy/log";

		// 按提供商配置的客户端投影：保留服务端条目的其它字段（proxy/username 等），只规范 hosts/mode/tls。
		function normalizeProvidersClient(raw) {
			var out = {};
			if (!raw || typeof raw !== "object") return out;
			Object.keys(raw).forEach(function (id) {
				var p = raw[id] && typeof raw[id] === "object" ? raw[id] : {};
				out[id] = Object.assign({}, p, {
					hosts: Array.isArray(p.hosts) ? p.hosts.slice() : [],
					mode: p.mode === "direct" || p.mode === "default" ? p.mode : "proxy",
					tlsSkipVerify: p.tlsSkipVerify === true,
				});
			});
			return out;
		}

		function fmtBytes(n) {
			n = Number(n) || 0;
			if (n < 1024) return n + " B";
			if (n < 1048576) return (n / 1024).toFixed(1) + " KB";
			if (n < 1073741824) return (n / 1048576).toFixed(1) + " MB";
			return (n / 1073741824).toFixed(2) + " GB";
		}

		function fmtTime(ts) {
			try {
				var d = new Date(ts);
				var p = function (x) { return (x < 10 ? "0" : "") + x; };
				return p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds());
			} catch (e) { return ""; }
		}

		function fmtBucketMs(ms) {
			if (ms < 60000) return Math.round(ms / 1000) + "s";
			return Math.round(ms / 60000) + "min";
		}

		// 让「看起来可点」的元素键盘可达：role/tabIndex + Enter/Space 触发，供折叠树与日志行复用。
		function a11yClick(handler, extra) {
			return Object.assign({
				role: "button",
				tabIndex: 0,
				onClick: handler,
				onKeyDown: function (e) {
					if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") { e.preventDefault(); handler(e); }
				},
			}, extra || {});
		}

		// ── 图表聚合（纯函数，exports.charts 供单测；输入为 /log 的 entries，新在前）──
		var charts = {};

		/** 时间线分桶：最近 n 个桶覆盖 [最早记录, now]，错误请求（error 或状态≥400）单独计数。 */
		charts.timeline = function (entries, now, n) {
			n = n || 30;
			var nowTs = Number(now) || Date.now();
			var minTs = Infinity;
			var maxTs = 0;
			for (var i = 0; i < entries.length; i++) {
				var ts = Number(entries[i] && entries[i].ts);
				if (!Number.isFinite(ts)) continue;
				if (ts < minTs) minTs = ts;
				if (ts > maxTs) maxTs = ts;
			}
			if (!Number.isFinite(minTs)) return { bucketMs: 60000, start: nowTs - 60000, buckets: [] };
			var right = Math.max(maxTs, nowTs);
			var span = Math.max(right - minTs, n * 1000);
			var bucketMs = Math.max(1000, Math.ceil(span / n / 1000) * 1000);
			var start = Math.floor(minTs / bucketMs) * bucketMs;
			var nb = Math.max(1, Math.ceil((right + 1 - start) / bucketMs));
			var buckets = [];
			for (i = 0; i < nb; i++) buckets.push({ start: start + i * bucketMs, total: 0, errors: 0 });
			for (i = 0; i < entries.length; i++) {
				var e = entries[i];
				var t0 = Number(e && e.ts);
				if (!Number.isFinite(t0)) continue;
				var bi = Math.floor((t0 - start) / bucketMs);
				if (bi < 0 || bi >= nb) continue;
				buckets[bi].total += 1;
				if (e.error || (e.status != null && Number(e.status) >= 400)) buckets[bi].errors += 1;
			}
			return { bucketMs: bucketMs, start: start, buckets: buckets };
		};

		/** 目标主机聚合：按请求数降序取前 n，附带上下行字节与错误数。 */
		charts.topHosts = function (entries, n) {
			var map = {};
			for (var i = 0; i < entries.length; i++) {
				var e = entries[i] || {};
				var h = e.host || "unknown";
				if (!map[h]) map[h] = { host: h, count: 0, upBytes: 0, downBytes: 0, errors: 0 };
				var m = map[h];
				m.count += 1;
				m.upBytes += Number(e.upBytes) || 0;
				m.downBytes += Number(e.downBytes) || 0;
				if (e.error || (e.status != null && Number(e.status) >= 400)) m.errors += 1;
			}
			var arr = Object.keys(map).map(function (k) { return map[k]; });
			arr.sort(function (a, b) { return b.count - a.count || b.downBytes - a.downBytes; });
			return arr.slice(0, n || 8);
		};

		/** 状态分布：2xx/3xx/4xx/5xx/连接错误/进行中/无状态，互不重叠。 */
		charts.statusDist = function (entries) {
			var d = { s2: 0, s3: 0, s4: 0, s5: 0, err: 0, live: 0, other: 0, total: 0 };
			for (var i = 0; i < entries.length; i++) {
				var e = entries[i] || {};
				if (e.live) { d.live += 1; d.total += 1; continue; }
				if (e.error) { d.err += 1; d.total += 1; continue; }
				var s = Number(e.status);
				if (!Number.isFinite(s) || s <= 0) { d.other += 1; d.total += 1; continue; }
				if (s < 300) d.s2 += 1;
				else if (s < 400) d.s3 += 1;
				else if (s < 500) d.s4 += 1;
				else d.s5 += 1;
				d.total += 1;
			}
			return d;
		};

		/** 耗时分布：[0,100) [100,300) [300,1000) [1000,3000) [3000,∞) 五桶 + 平均/中位（毫秒）。 */
		charts.latency = function (entries) {
			var edges = [100, 300, 1000, 3000];
			var counts = [0, 0, 0, 0, 0];
			var mss = [];
			for (var i = 0; i < entries.length; i++) {
				var raw = entries[i] && entries[i].ms;
				if (raw == null) continue; // Number(null) === 0，须先排除再转数字
				var ms = Number(raw);
				if (!Number.isFinite(ms) || ms < 0) continue;
				mss.push(ms);
				var b = 0;
				while (b < edges.length && ms >= edges[b]) b += 1;
				counts[b] += 1;
			}
			mss.sort(function (a, b2) { return a - b2; });
			var sum = 0;
			for (i = 0; i < mss.length; i++) sum += mss[i];
			return {
				counts: counts,
				total: mss.length,
				avgMs: mss.length ? Math.round(sum / mss.length) : null,
				p50Ms: mss.length ? Math.round(mss[Math.floor(mss.length / 2)]) : null,
			};
		};

		/** 通道分布：fetch（agent fetch 包装层）/ tunnel（CONNECT 隧道）/ plain（relay 明文 http）。 */
		charts.channels = function (entries) {
			var order = ["fetch", "tunnel", "plain"];
			var d = { fetch: 0, tunnel: 0, plain: 0 };
			var up = { fetch: 0, tunnel: 0, plain: 0 };
			var down = { fetch: 0, tunnel: 0, plain: 0 };
			for (var i = 0; i < entries.length; i++) {
				var e = entries[i] || {};
				var k = e.kind === "relay-tunnel" ? "tunnel" : e.kind === "relay-http" ? "plain" : "fetch";
				d[k] += 1;
				up[k] += Number(e.upBytes) || 0;
				down[k] += Number(e.downBytes) || 0;
			}
			return order.map(function (k) { return { key: k, count: d[k], upBytes: up[k], downBytes: down[k] }; });
		};

		function LogStat(props) {
			return react_jsx_runtime.jsx("div", { className: "npx-log-stat", children: [
				react_jsx_runtime.jsx("b", { children: props.value }),
				react_jsx_runtime.jsx("span", { children: props.label }),
			] });
		}

		/** 图表页统计卡：左缘彩色竖条 + 大号数字。 */
		function StatCard(props) {
			return react_jsx_runtime.jsxs("div", { className: "npx-stat", style: { "--sc": props.color }, children: [
				react_jsx_runtime.jsx("span", { className: "npx-stat-label", children: props.label }),
				react_jsx_runtime.jsx("b", { className: "npx-stat-value" + (props.cls ? " " + props.cls : ""), children: props.value }),
			] });
		}

		/** JSON 标量着色（React 元素，天然免 XSS）。长字符串（URL/长文本）单行省略号，点击展开。 */
		function JsonScalar(props) {
			// Hook 必须无条件调用：条件分支里调 useState 会让长字符串跨越 120 阈值时
			// Hook 数量变化 → 渲染抛错 → 整个设置页白屏。
			var clipState = React.useState(false);
			var clip = clipState[0], setClip = clipState[1];
			var v = props.value;
			if (v === null || v === undefined) return react_jsx_runtime.jsx("span", { className: "jnull", children: "null" });
			var ty = typeof v;
			if (ty === "string") {
				var s = JSON.stringify(v);
				if (s.length > 120) {
					return clip
						? react_jsx_runtime.jsx("span", Object.assign({ className: "jstr", style: { wordBreak: "break-all" } }, a11yClick(function () { setClip(false); }), { children: s }))
						: react_jsx_runtime.jsx("span", Object.assign({ className: "jstr jstr-long", title: s }, a11yClick(function () { setClip(true); }), { children: s }));
				}
				return react_jsx_runtime.jsx("span", { className: "jstr", children: s });
			}
			if (ty === "number") return react_jsx_runtime.jsx("span", { className: "jnum", children: String(v) });
			if (ty === "boolean") return react_jsx_runtime.jsx("span", { className: "jbool", children: String(v) });
			return react_jsx_runtime.jsx("span", { className: "jdim", children: String(v) });
		}

		/**
		 * JSON 折叠树 v2（行式布局）：每行 [缩进][折叠钮+键:][值]，键列左对齐，
		 * 逗号挂行尾；默认展开前 3 层；长字符串点击展开全文。React 元素递归，无 innerHTML。
		 */
		function JsonView(props) {
			var v = props.value;
			var depth = props.depth || 0;
			var t = props.t;
			var openState = React.useState(depth < 3);
			var open = openState[0], setOpen = openState[1];
			if (v === null || v === undefined || typeof v !== "object") return react_jsx_runtime.jsx(JsonScalar, { value: v });
			var isArr = Array.isArray(v);
			var keys = isArr ? v.map(function (_, i) { return i; }) : Object.keys(v);
			var bOpen = isArr ? "[" : "{", bClose = isArr ? "]" : "}";
			if (!keys.length) return react_jsx_runtime.jsx("span", { className: "jdim", children: isArr ? "[]" : "{}" });
			var collapse = function (e) { e.stopPropagation(); setOpen(!open); };
			var kids = function () {
				return react_jsx_runtime.jsx("div", { className: "npx-json-kids", children: keys.map(function (k) {
					return react_jsx_runtime.jsxs("div", { className: "npx-json-row", children: [
						react_jsx_runtime.jsx("span", { className: "npx-json-indent", style: { width: depth * 14 + 16 }, children: "" }),
						isArr ? null : react_jsx_runtime.jsxs("span", { className: "npx-json-key", children: [
							react_jsx_runtime.jsx("span", { className: "jkey", children: JSON.stringify(k) }),
							react_jsx_runtime.jsx("span", { className: "jdim", children: ": " }),
						] }),
						react_jsx_runtime.jsxs("span", { className: "npx-json-val", children: [
							react_jsx_runtime.jsx(JsonView, { value: v[k], depth: depth + 1, t: props.t }),
							react_jsx_runtime.jsx("span", { className: "jdim", children: "," }),
						] }),
					] }, isArr ? k : k + "#" + depth);
				}) });
			};
			if (!open) {
				return react_jsx_runtime.jsxs("span", { style: { whiteSpace: "nowrap" }, children: [
					react_jsx_runtime.jsxs("span", Object.assign({ className: "jcollapse jdim", "aria-expanded": false }, a11yClick(collapse), { children: ["▸", bOpen] })),
					react_jsx_runtime.jsx("span", Object.assign({ className: "jdim" }, a11yClick(collapse, { "aria-expanded": false }), { children: keys.length + (isArr ? t("jsonItems") : t("jsonKeys")) + "…" + bClose })),
				] });
			}
			return react_jsx_runtime.jsxs("div", { style: { minWidth: 0 }, children: [
				react_jsx_runtime.jsxs("div", { className: "npx-json-row", children: [
					react_jsx_runtime.jsx("span", { className: "npx-json-indent", style: { width: depth * 14 + 2 }, children: "" }),
					react_jsx_runtime.jsx("span", Object.assign({ className: "jcollapse jbracket", "aria-expanded": true }, a11yClick(collapse), { children: "▾" })),
					react_jsx_runtime.jsx("span", { className: "jbracket", children: bOpen }),
				] }),
				kids(),
				react_jsx_runtime.jsxs("div", { className: "npx-json-row", children: [
					react_jsx_runtime.jsx("span", { className: "npx-json-indent", style: { width: depth * 14 + 2 }, children: "" }),
					react_jsx_runtime.jsx("span", { className: "jbracket", children: bClose }),
				] }),
			] });
		}

		/** 单侧请求/响应体：预览（JSON 可解析则树渲染）+「查看全部内容」（拉完整内容池）。 */
		function BodyView(props) {
			var t = props.t, id = props.id, side = props.side;
			var text = props.text;
			var [full, setFull] = React.useState(null); // null=未加载；{state, body}
			var [loading, setLoading] = React.useState(false);
			var loadFull = function () {
				setLoading(true);
				fetch(LOG_API + "?full=" + id + "&side=" + side).then(function (r) { return r.json(); }).then(function (j) {
					setFull(j && j.ok && j.full ? j.full : { state: "gone" });
					setLoading(false);
				}).catch(function () { setFull({ state: "gone" }); setLoading(false); });
			};
			var show = full && full.body != null ? full.body : text;
			var parsed;
			try { parsed = JSON.parse(show); } catch (e) { parsed = undefined; }
			var stateHint = null;
			if (full && full.state !== "ok") {
				var map = { "too-large": t("logFullTooLarge"), "binary": t("logFullBinary"), "evicted": t("logFullEvicted"), "gone": t("logFullGone"), "none": t("logFullNone") };
				stateHint = map[full.state] || t("logFullNone");
			}
			return react_jsx_runtime.jsxs("div", { className: "npx-bodywrap", children: [
				!full && props.fullState === "ok" ? react_jsx_runtime.jsx(Button, { variant: "outline", disabled: loading, onClick: loadFull, children: loading ? t("logFullLoading") : (side === "req" ? t("logFullReq") : t("logFullRes")) }) : null,
				stateHint ? react_jsx_runtime.jsx("div", { className: "npx-log-hint", children: stateHint }) : null,
				parsed !== undefined && parsed !== null && typeof parsed === "object"
					? react_jsx_runtime.jsx("div", { className: "npx-json", children: react_jsx_runtime.jsx(JsonView, { value: parsed, depth: 0, t: t }) })
					: react_jsx_runtime.jsx("pre", { className: "npx-json-pre", children: show }),
			] });
		}

		/** 日志详情弹窗：居中卡片 + 遮罩（点击遮罩/Esc 关闭）；请求/响应分节，详情区内部滚动。 */
		function LogDetailModal(props) {
			var it = props.it;
			var t = props.t;
			var close = function () { props.onClose(); };
			var modalRef = React.useRef(null);
			React.useEffect(function () {
				if (typeof document === "undefined") return function () {};
				var previous = document.activeElement;
				var node = modalRef.current;
				var SEL = "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])";
				var focusables = function () {
					if (!node || typeof node.querySelectorAll !== "function") return [];
					return Array.prototype.filter.call(node.querySelectorAll(SEL), function (el) { return !el.disabled; });
				};
				var first = focusables()[0];
				if (first && typeof first.focus === "function") { try { first.focus(); } catch (e) {} }
				var onKey = function (e) {
					if (e.key === "Escape") { e.preventDefault(); close(); return; }
					if (e.key !== "Tab") return;
					var list = focusables();
					if (!list.length) { e.preventDefault(); return; }
					var idx = list.indexOf(document.activeElement);
					if (e.shiftKey) {
						if (idx <= 0) { e.preventDefault(); list[list.length - 1].focus(); }
					} else if (idx === -1 || idx === list.length - 1) {
						e.preventDefault(); list[0].focus();
					}
				};
				document.addEventListener("keydown", onKey, true);
				return function () {
					document.removeEventListener("keydown", onKey, true);
					if (previous && typeof previous.focus === "function") { try { previous.focus(); } catch (e) {} }
				};
			}, []);
			var stCls = it.error ? "err" : (it.status >= 400 ? "err" : "ok");
			var statusText = it.error ? ("ERR " + String(it.error).slice(0, 80)) : String(it.status || "—");
			var kindText = it.kind === "relay-tunnel" ? "CONNECT" : (it.kind || "—");
			return react_jsx_runtime.jsx("div", { className: "npx-modal-mask", onClick: close, children:
				react_jsx_runtime.jsxs("div", { ref: modalRef, className: "npx-modal", role: "dialog", "aria-modal": "true", "aria-label": t("logDetailTitle"), onClick: function (e) { e.stopPropagation(); }, children: [
					react_jsx_runtime.jsx("div", { className: "npx-modal-head", children: [
						react_jsx_runtime.jsx("span", { className: "npx-modal-title", title: it.url, children: (it.method || "—") + "  " + it.url }),
						react_jsx_runtime.jsx("button", { type: "button", className: "npx-modal-close", onClick: close, title: t("logDetailClose"), "aria-label": t("logDetailClose"), children: "✕" }),
					] }),
					react_jsx_runtime.jsxs("div", { className: "npx-modal-meta", children: [
						react_jsx_runtime.jsx("span", { className: "npx-chip " + stCls, children: statusText }),
						react_jsx_runtime.jsx("span", { className: "npx-chip", children: kindText }),
						it.ms != null ? react_jsx_runtime.jsx("span", { className: "npx-chip", children: it.ms + " ms" }) : null,
						react_jsx_runtime.jsx("span", { className: "npx-chip", children: "↑" + fmtBytes(it.upBytes) + " ↓" + fmtBytes(it.downBytes) }),
						react_jsx_runtime.jsx("span", { className: "npx-chip", children: new Date(it.ts).toLocaleTimeString() }),
					] }),
					react_jsx_runtime.jsxs("div", { className: "npx-modal-body", children: [
						it.reqPreview || it.reqFullState === "ok" ? react_jsx_runtime.jsxs("div", { children: [
							react_jsx_runtime.jsx("div", { className: "npx-modal-sec-h req", children: t("logSideReq") }),
							react_jsx_runtime.jsx(BodyView, { t: t, id: it.id, side: "req", text: it.reqPreview || "", fullState: it.reqFullState }),
						] }) : null,
						it.resPreview || it.resFullState === "ok" ? react_jsx_runtime.jsxs("div", { children: [
							react_jsx_runtime.jsx("div", { className: "npx-modal-sec-h res", children: t("logSideRes") }),
							react_jsx_runtime.jsx(BodyView, { t: t, id: it.id, side: "res", text: it.resPreview || "", fullState: it.resFullState }),
						] }) : null,
						!it.reqPreview && !it.resPreview && it.reqFullState !== "ok" && it.resFullState !== "ok"
							? react_jsx_runtime.jsx("div", { className: "npx-log-empty", children: it.error ? String(it.error) : t("logFullNone") }) : null,
					] }),
				] }),
			});
		}

		/**
		 * 日志列表条目（v0.7.8 交互）：一次点击 = 行内轻量展开（主机/通道/耗时/错误摘要 +
		 * 「详情」按钮）；二次点「详情」= 弹窗。行内展开不打断浏览列表的视线。
		 */
		function LogItem(props) {
			var it = props.it;
			var stCls = it.error ? "err" : (it.status >= 400 ? "err" : (it.live ? "live" : "ok"));
			var statusText = it.error ? ("ERR") : (it.status || "—");
			var bytes = "↑" + fmtBytes(it.upBytes) + " ↓" + fmtBytes(it.downBytes);
			var open = props.open === it.id;
			return react_jsx_runtime.jsxs("div", Object.assign({ className: "npx-log-item " + stCls + (open ? " sel" : ""), "aria-expanded": open }, a11yClick(function () { props.onToggle(it.id, it); }), { children: [
				react_jsx_runtime.jsxs("div", { className: "npx-log-line", children: [
					react_jsx_runtime.jsx("span", { className: "npx-log-m", children: it.method || "—" }),
					react_jsx_runtime.jsx("span", { className: "npx-log-u", title: it.url, children: it.url }),
					react_jsx_runtime.jsx("span", { className: "npx-log-b", children: fmtTime(it.ts) }),
					react_jsx_runtime.jsx("span", { className: "npx-log-s " + stCls, children: statusText }),
					react_jsx_runtime.jsx("span", { className: "npx-log-b", children: bytes }),
				] }),
				open ? react_jsx_runtime.jsxs("div", { className: "npx-log-quick", onClick: function (e) { e.stopPropagation(); }, children: [
					react_jsx_runtime.jsxs("span", { children: [props.t("hostShort"), " ", react_jsx_runtime.jsx("b", { children: it.host || "—" })] }),
					react_jsx_runtime.jsxs("span", { children: [props.t("channelShort"), " ", react_jsx_runtime.jsx("b", { children: it.kind === "relay-tunnel" ? "CONNECT" : (it.kind || "—") })] }),
					it.ms != null ? react_jsx_runtime.jsxs("span", { children: [props.t("msShort"), " ", react_jsx_runtime.jsx("b", { children: it.ms + " ms" })] }) : null,
					it.error ? react_jsx_runtime.jsx("span", { style: { color: "var(--dsw-alias-label-danger,#e74c3c)" }, children: String(it.error).slice(0, 90) }) : null,
					react_jsx_runtime.jsx("button", { type: "button", className: "npx-log-detail-btn", onClick: function (e) { e.stopPropagation(); props.onDetail(it.id, it); }, children: props.t("logDetailBtn") }),
				] }) : null,
			] }));
		}

		function LogPanel(props) {
			var t = props.t;
			var [data, setData] = React.useState(null);
			var [err, setErr] = React.useState(false);
			var [openRow, setOpenRow] = React.useState(null); // 一次点击：行内轻量展开（可再点收起）
			var [detail, setDetail] = React.useState(null);   // 二次点「详情」：弹窗（快照兜底防闪没）
			var detailRef = React.useRef(null);
			// 列表不内滚（避免与宿主页面滚动叠加成双滚动条）：先取 80 条，按需加载全部
			var [limit, setLimit] = React.useState(80);
			var [filter, setFilter] = React.useState("");
			var toggleRow = function (id, it) { setOpenRow(openRow === id ? null : id); };
			var openDetail = function (id, it) { detailRef.current = it || null; setDetail(id); };
			var closeDetail = function () { detailRef.current = null; setDetail(null); };

			var load = function () {
				fetch(LOG_API + "?limit=" + limit).then(function (r) { return r.json(); }).then(function (j) {
					if (j && j.ok) { setData(j); setErr(false); }
				}).catch(function () { setErr(true); });
			};
			React.useEffect(function () {
				load();
				var iv = setInterval(load, 3000);
				return function () { clearInterval(iv); };
			}, [limit]);

			function clearLog() {
				fetch(LOG_API, { method: "POST", headers: { "Content-Type": "application/json", "X-DSH-Proxy": "1" }, body: JSON.stringify({ action: "clearLog" }) })
					.then(function (r) { return r.json(); })
					.then(function () { load(); })
					.catch(function () {});
			}

			if (err && !data) return react_jsx_runtime.jsx("section", { className: "npx-panel", children: react_jsx_runtime.jsx("div", { className: "npx-alert err", role: "alert", children: t("statusUnavailable") }) });
			var s = (data && data.summary) || { total: 0, upBytes: 0, downBytes: 0, errors: 0 };
			var entries = (data && data.entries) || [];
			var relay = data && data.relay;
			// 地址过滤：客户端侧过滤（URL/主机/方法子串，大小写不敏感），不增加服务端开销
			var kw = filter.trim().toLowerCase();
			var shown = kw ? entries.filter(function (it) {
				return (it.url && it.url.toLowerCase().indexOf(kw) !== -1)
					|| (it.host && it.host.toLowerCase().indexOf(kw) !== -1)
					|| (it.method && it.method.toLowerCase().indexOf(kw) !== -1);
			}) : entries;
			// 弹窗条目：优先用最新数据（内容随轮询刷新），被淘汰时回落到打开时的快照
			var cur = detail != null ? (entries.filter(function (x) { return x.id === detail; })[0] || detailRef.current) : null;
			return react_jsx_runtime.jsx("section", { className: "npx-panel", children: [
				react_jsx_runtime.jsx("div", { className: "npx-log-head", children: [
					react_jsx_runtime.jsx("h3", { children: t("logTitle") }),
					react_jsx_runtime.jsx("div", { style: { display: "flex", gap: 8, alignItems: "center" }, children: [
						relay && relay.listening && relay.port ? react_jsx_runtime.jsx("span", { className: "npx-badge", children: t("logRelay") + " :" + relay.port }) : react_jsx_runtime.jsx("span", { className: "npx-badge warn", children: t("logRelayOff") }),
						react_jsx_runtime.jsx(Button, { variant: "outline", onClick: clearLog, children: t("logClear") }),
					] }),
				] }),
				react_jsx_runtime.jsx("div", { className: "npx-log-hint", children: t("logHint") }),
				react_jsx_runtime.jsx("div", { className: "npx-log-stats", children: [
					react_jsx_runtime.jsx(LogStat, { value: s.total, label: t("logTotal") }),
					react_jsx_runtime.jsx(LogStat, { value: fmtBytes(s.upBytes), label: t("logUp") }),
					react_jsx_runtime.jsx(LogStat, { value: fmtBytes(s.downBytes), label: t("logDown") }),
					react_jsx_runtime.jsx(LogStat, { value: s.errors, label: t("logErrors") }),
				] }),
				entries.length ? react_jsx_runtime.jsxs("div", { children: [
					react_jsx_runtime.jsx("div", { className: "npx-log-filter", children: react_jsx_runtime.jsx("input", { value: filter, placeholder: t("logFilterPh"), onChange: function (e) { setFilter(e.target.value); } }) }),
					shown.length ? react_jsx_runtime.jsx("div", { className: "npx-log-list", children: shown.map(function (it) {
						return react_jsx_runtime.jsx(LogItem, { t: t, it: it, open: openRow, onToggle: toggleRow, onDetail: openDetail }, it.id);
					}) }) : react_jsx_runtime.jsx("div", { className: "npx-log-empty", children: t("logFilterNone") }),
					!kw && entries.length >= limit && limit < 500 ? react_jsx_runtime.jsx("div", { className: "npx-log-more", children: react_jsx_runtime.jsx(Button, { variant: "outline", onClick: function () { setLimit(500); }, children: t("logMore") }) }) : null,
				] }) : react_jsx_runtime.jsx("div", { className: "npx-log-empty", children: t("logEmpty") }),
				// 详情弹窗：仅由「详情」按钮触发；条目被轮询淘汰时回落快照，不闪没
				detail != null && cur ? react_jsx_runtime.jsx(LogDetailModal, { t: t, it: cur, onClose: closeDetail }) : null,
			] });
		}

		// ── 图表组件：全部自绘 SVG / HTML，不依赖任何图表库 ──

		var AX_COLOR = "var(--dsw-alias-label-tertiary,#8b93a3)";

		/** 请求时间线：渐变面积图 + 顶线 + 水平网格，错误请求在该桶顶线处标红点；透明热区提供悬浮提示。 */
		function TimelineChart(props) {
			var d = props.data;
			var W = 560, H = 132, padL = 10, padR = 10, padT = 12, padB = 16;
			var iw = W - padL - padR, ih = H - padT - padB;
			var nb = d.buckets.length;
			var max = 1;
			for (var i = 0; i < nb; i++) if (d.buckets[i].total > max) max = d.buckets[i].total;
			var step = nb > 1 ? iw / (nb - 1) : 0;
			var xAt = function (i) { return padL + i * step; };
			var yAt = function (v) { return padT + ih - (v / max) * ih; };
			var line = "";
			for (i = 0; i < nb; i++) {
				line += (i ? " L" : "M") + xAt(i).toFixed(1) + " " + yAt(d.buckets[i].total).toFixed(1);
			}
			var area = line + " L" + (padL + iw).toFixed(1) + " " + (padT + ih) + " L" + padL + " " + (padT + ih) + " Z";
			var grid = [];
			for (i = 1; i <= 3; i++) {
				var gy = padT + (ih * i) / 4;
				grid.push(react_jsx_runtime.jsx("line", { x1: padL, y1: gy, x2: padL + iw, y2: gy, stroke: "var(--dsw-alias-border-l2,#2a2f3a)", strokeDasharray: "3 4", strokeWidth: 1 }));
			}
			var dots = [];
			var hot = [];
			for (i = 0; i < nb; i++) {
				var b = d.buckets[i];
				if (b.errors) dots.push(react_jsx_runtime.jsx("circle", { cx: xAt(i), cy: yAt(b.total), r: 2.6, fill: "var(--dsw-alias-label-danger,#e74c3c)", stroke: "var(--dsw-alias-bg-layer-1,#141821)", strokeWidth: 1 }));
				hot.push(react_jsx_runtime.jsx("rect", { x: xAt(i) - step / 2, y: padT, width: Math.max(step, 6), height: ih, fill: "transparent", children: react_jsx_runtime.jsx("title", { children: fmtTime(b.start) + " · " + b.total + (b.errors ? " / ✕" + b.errors : "") }) }));
			}
			var axis = [
				react_jsx_runtime.jsx("text", { x: padL, y: H - 4, fontSize: 9, fill: AX_COLOR, children: fmtTime(d.start) }),
				react_jsx_runtime.jsx("text", { x: padL + iw, y: H - 4, fontSize: 9, textAnchor: "end", fill: AX_COLOR, children: fmtTime(d.start + (nb - 1) * d.bucketMs) }),
				react_jsx_runtime.jsx("text", { x: padL + iw, y: padT - 3, fontSize: 9, textAnchor: "end", fill: AX_COLOR, children: "max " + max }),
			];
			return react_jsx_runtime.jsxs("svg", { className: "npx-svg", viewBox: "0 0 " + W + " " + H, role: "img", children: [
				react_jsx_runtime.jsxs("defs", { children: [
					react_jsx_runtime.jsxs("linearGradient", { id: "npxg-area", x1: 0, y1: 0, x2: 0, y2: 1, children: [
						react_jsx_runtime.jsx("stop", { offset: "0%", stopColor: "var(--dsw-alias-brand-primary,#4f8cff)", stopOpacity: 0.42 }),
						react_jsx_runtime.jsx("stop", { offset: "100%", stopColor: "var(--dsw-alias-brand-primary,#4f8cff)", stopOpacity: 0 }),
					] }),
					react_jsx_runtime.jsxs("linearGradient", { id: "npxg-bar", x1: 0, y1: 0, x2: 0, y2: 1, children: [
						react_jsx_runtime.jsx("stop", { offset: "0%", stopColor: "#8fb8ff" }),
						react_jsx_runtime.jsx("stop", { offset: "100%", stopColor: "var(--dsw-alias-brand-primary,#4f8cff)" }),
					] }),
				] }),
				grid,
				react_jsx_runtime.jsx("path", { d: area, fill: "url(#npxg-area)" }),
				react_jsx_runtime.jsx("path", { d: line, fill: "none", stroke: "var(--dsw-alias-brand-primary,#4f8cff)", strokeWidth: 1.6, strokeLinejoin: "round", strokeLinecap: "round" }),
				react_jsx_runtime.jsx("line", { x1: padL, y1: padT + ih, x2: padL + iw, y2: padT + ih, stroke: "var(--dsw-alias-border-l2,#2a2f3a)", strokeWidth: 1 }),
				dots,
				axis,
				hot,
			] });
		}

		/** 耗时分布直方图：渐变圆角柱 + 顶部数值 + 悬浮热区。 */
		function LatencyChart(props) {
			var d = props.d;
			var labels = ["≤0.1s", "0.1-0.3s", "0.3-1s", "1-3s", ">3s"];
			var W = 560, H = 132, padL = 10, padR = 10, padT = 12, padB = 16;
			var iw = W - padL - padR, ih = H - padT - padB;
			var max = 1;
			for (var i = 0; i < d.counts.length; i++) if (d.counts[i] > max) max = d.counts[i];
			var bw = iw / d.counts.length;
			var bars = [], axis = [];
			for (i = 0; i < d.counts.length; i++) {
				var h = d.counts[i] ? Math.max(3, (d.counts[i] / max) * ih) : 0;
				var x = padL + i * bw + bw * 0.2;
				var w = Math.max(2, bw * 0.6);
				bars.push(react_jsx_runtime.jsxs("g", { children: [
					h ? react_jsx_runtime.jsx("rect", { className: "bar", x: x, y: padT + ih - h, width: w, height: h, rx: 3, fill: "url(#npxg-bar)" }) : null,
					h ? react_jsx_runtime.jsx("text", { x: x + w / 2, y: padT + ih - h - 4, fontSize: 9.5, textAnchor: "middle", fill: "var(--dsw-alias-label-secondary,#aab2c0)", children: d.counts[i] }) : null,
					react_jsx_runtime.jsx("text", { x: padL + i * bw + bw / 2, y: H - 4, fontSize: 9, textAnchor: "middle", fill: AX_COLOR, children: labels[i] }),
					react_jsx_runtime.jsx("rect", { x: padL + i * bw, y: padT, width: bw, height: ih, fill: "transparent", children: react_jsx_runtime.jsx("title", { children: labels[i] + " · " + d.counts[i] }) }),
				] }));
			}
			return react_jsx_runtime.jsxs("svg", { className: "npx-svg", viewBox: "0 0 " + W + " " + H, role: "img", children: [
				react_jsx_runtime.jsx("line", { x1: padL, y1: padT + ih, x2: padL + iw, y2: padT + ih, stroke: "var(--dsw-alias-border-l2,#2a2f3a)", strokeWidth: 1 }),
				bars,
			] });
		}

		/** 状态分布：光泽堆叠条（段按占比弹性分配）+ 带百分比的图例。 */
		function StatusChart(props) {
			var d = props.d, t = props.t;
			var segs = [
				{ label: t("ch2"), color: "var(--dsw-alias-label-success,#2ecc71)", n: d.s2 },
				{ label: t("ch3"), color: "var(--dsw-alias-brand-primary,#4f8cff)", n: d.s3 },
				{ label: t("ch4"), color: "var(--dsw-alias-label-warning,#f1c40f)", n: d.s4 },
				{ label: t("ch5"), color: "#e67e22", n: d.s5 },
				{ label: t("chErr"), color: "var(--dsw-alias-label-danger,#e74c3c)", n: d.err },
				{ label: t("chLive"), color: "var(--dsw-alias-label-tertiary,#8b93a3)", n: d.live },
				{ label: t("chOther"), color: "#6b7280", n: d.other },
			].filter(function (s) { return s.n > 0; });
			var total = d.total || 1;
			return react_jsx_runtime.jsxs("div", { children: [
				react_jsx_runtime.jsx("div", { className: "npx-stack", children: segs.map(function (s) {
					return react_jsx_runtime.jsx("div", { className: "npx-stack-seg", style: { flex: s.n, background: s.color }, title: s.label + " " + s.n + " (" + Math.round((s.n / total) * 100) + "%)" });
				}) }),
				react_jsx_runtime.jsx("div", { className: "npx-legend", children: segs.map(function (s) {
					return react_jsx_runtime.jsx("span", { children: [
						react_jsx_runtime.jsx("span", { className: "npx-dot", style: { background: s.color, color: s.color } }),
						s.label + " " + s.n + " · " + Math.round((s.n / total) * 100) + "%",
					] });
				}) }),
			] });
		}

		/** 通道分布：渐变横条（fetch / CONNECT 隧道 / relay 明文），右侧条数与下行字节。 */
		function ChannelChart(props) {
			var rows = props.rows, t = props.t;
			var names = { fetch: t("chFetch"), tunnel: t("chTunnel"), plain: t("chPlain") };
			var grads = {
				fetch: "linear-gradient(90deg,var(--dsw-alias-brand-primary,#4f8cff),rgba(79,140,255,.45))",
				tunnel: "linear-gradient(90deg,#8e44ad,rgba(195,122,240,.5))",
				plain: "linear-gradient(90deg,#148f77,rgba(72,229,194,.5))",
			};
			var max = 1;
			for (var i = 0; i < rows.length; i++) if (rows[i].count > max) max = rows[i].count;
			return react_jsx_runtime.jsx("div", { children: rows.map(function (r) {
				return react_jsx_runtime.jsxs("div", { className: "npx-hbar-row", children: [
					react_jsx_runtime.jsx("span", { className: "npx-hbar-name", children: names[r.key] || r.key }),
					react_jsx_runtime.jsx("span", { className: "npx-hbar-track", children: r.count ? react_jsx_runtime.jsx("span", { className: "npx-hbar-fill", style: { width: Math.max(4, (r.count / max) * 100) + "%", background: grads[r.key] } }) : null }),
					react_jsx_runtime.jsx("span", { className: "npx-hbar-val", children: r.count + " · ↓" + fmtBytes(r.downBytes) }),
				] });
			}) });
		}

		/** 目标主机 TOP：渐变横条按占比，有错误记录的主机条为红色系。 */
		function TopHostsChart(props) {
			var rows = props.rows;
			var max = rows.length ? Math.max(rows[0].count, 1) : 1;
			var gradOk = "linear-gradient(90deg,var(--dsw-alias-brand-primary,#4f8cff),rgba(77,208,225,.55))";
			var gradErr = "linear-gradient(90deg,var(--dsw-alias-label-danger,#e74c3c),rgba(255,138,101,.55))";
			return react_jsx_runtime.jsx("div", { children: rows.map(function (r) {
				return react_jsx_runtime.jsxs("div", { className: "npx-hbar-row", children: [
					react_jsx_runtime.jsx("span", { className: "npx-hbar-name", title: r.host, children: r.host }),
					react_jsx_runtime.jsx("span", { className: "npx-hbar-track", children: react_jsx_runtime.jsx("span", { className: "npx-hbar-fill", style: { width: Math.max(4, (r.count / max) * 100) + "%", background: r.errors ? gradErr : gradOk }, title: r.host + " · " + r.count + (r.errors ? " / ✕" + r.errors : "") }) }),
					react_jsx_runtime.jsx("span", { className: "npx-hbar-val", children: r.count + " · ↓" + fmtBytes(r.downBytes) }),
				] });
			}) });
		}

		function ChartPanel(props) {
			var t = props.t;
			var [data, setData] = React.useState(null);
			var [err, setErr] = React.useState(false);

			var load = function () {
				fetch(LOG_API + "?limit=500").then(function (r) { return r.json(); }).then(function (j) {
					if (j && j.ok) { setData(j); setErr(false); }
				}).catch(function () { setErr(true); });
			};
			React.useEffect(function () {
				load();
				var iv = setInterval(load, 5000);
				return function () { clearInterval(iv); };
			}, []);

			if (err && !data) return react_jsx_runtime.jsx("section", { className: "npx-panel", children: react_jsx_runtime.jsx("div", { className: "npx-alert err", role: "alert", children: t("statusUnavailable") }) });
			var entries = (data && data.entries) || [];
			var s = (data && data.summary) || { total: 0, upBytes: 0, downBytes: 0, errors: 0 };
			var tl = charts.timeline(entries);
			var hosts = charts.topHosts(entries, 10);
			var st = charts.statusDist(entries);
			var lat = charts.latency(entries);
			var ch = charts.channels(entries);
			var latencySub = lat.total
				? t("chartAvg") + " " + lat.avgMs + "ms · " + t("chartP50") + " " + lat.p50Ms + "ms"
				: t("chartLatencySub");
			return react_jsx_runtime.jsx("section", { className: "npx-panel", children: [
				react_jsx_runtime.jsx("div", { className: "npx-log-head", children: react_jsx_runtime.jsx("h3", { children: t("chartTitle") }) }),
				react_jsx_runtime.jsx("div", { className: "npx-log-hint", children: t("chartHint") }),
				react_jsx_runtime.jsx("div", { className: "npx-stat-grid", children: [
					react_jsx_runtime.jsx(StatCard, { color: "var(--dsw-alias-brand-primary,#4f8cff)", label: t("logTotal"), value: s.total }),
					react_jsx_runtime.jsx(StatCard, { color: "#22d3ee", label: t("logUp"), value: fmtBytes(s.upBytes) }),
					react_jsx_runtime.jsx(StatCard, { color: "var(--dsw-alias-label-success,#2ecc71)", label: t("logDown"), value: fmtBytes(s.downBytes) }),
					react_jsx_runtime.jsx(StatCard, { color: "var(--dsw-alias-label-danger,#e74c3c)", label: t("logErrors"), value: s.errors, cls: s.errors ? "err" : "" }),
				] }),
				entries.length ? react_jsx_runtime.jsx("div", { className: "npx-chart-grid", children: [
					react_jsx_runtime.jsxs("div", { className: "npx-chart-card wide", children: [
						react_jsx_runtime.jsxs("h3", { className: "npx-chart-title", children: [t("chartTimeline"), react_jsx_runtime.jsx("span", { className: "npx-chart-sub", children: t("chartBucket") + " " + fmtBucketMs(tl.bucketMs) })] }),
						react_jsx_runtime.jsx(TimelineChart, { data: tl }),
					] }),
					react_jsx_runtime.jsxs("div", { className: "npx-chart-card", children: [
						react_jsx_runtime.jsx("h3", { className: "npx-chart-title", children: t("chartStatus") }),
						react_jsx_runtime.jsx(StatusChart, { d: st, t: t }),
					] }),
					react_jsx_runtime.jsxs("div", { className: "npx-chart-card", children: [
						react_jsx_runtime.jsxs("h3", { className: "npx-chart-title", children: [t("chartLatency"), react_jsx_runtime.jsx("span", { className: "npx-chart-sub", children: latencySub })] }),
						react_jsx_runtime.jsx(LatencyChart, { d: lat }),
					] }),
					react_jsx_runtime.jsxs("div", { className: "npx-chart-card", children: [
						react_jsx_runtime.jsx("h3", { className: "npx-chart-title", children: t("chartChannel") }),
						react_jsx_runtime.jsx(ChannelChart, { rows: ch, t: t }),
					] }),
					react_jsx_runtime.jsxs("div", { className: "npx-chart-card", children: [
						react_jsx_runtime.jsx("h3", { className: "npx-chart-title", children: t("chartTopHosts") }),
						hosts.length ? react_jsx_runtime.jsx(TopHostsChart, { rows: hosts }) : react_jsx_runtime.jsx("div", { className: "npx-chart-empty", children: t("chartEmpty") }),
					] }),
				] }) : react_jsx_runtime.jsx("div", { className: "npx-log-empty", children: t("chartEmpty") }),
			] });
		}

		function Field(props) {
			return react_jsx_runtime.jsx("label", { className: "npx-field" + (props.full ? " npx-full" : ""), children: [
				react_jsx_runtime.jsx("span", { className: "npx-field-label", children: props.label }),
				props.children,
				props.hint ? react_jsx_runtime.jsx("small", { className: "npx-field-hint", children: props.hint }) : null,
			] });
		}

		// ── 纯展示子组件（拆分自 NetProxySection 的巨型 return）──
		function Header(props) {
			return react_jsx_runtime.jsx("header", { className: "npx-header", children: [
				react_jsx_runtime.jsx("div", { className: "npx-kicker", children: props.t("kicker") }),
				react_jsx_runtime.jsx("h2", { className: "npx-title", children: props.t("nav") }),
				react_jsx_runtime.jsx("p", { className: "npx-intro", children: props.t("subtitle") }),
			] });
		}

		function StatusBadge(props) {
			return react_jsx_runtime.jsx("div", { className: "npx-panel-head", children: [
				react_jsx_runtime.jsx("h3", { children: props.t("status") }),
				react_jsx_runtime.jsx("span", { className: "npx-badge " + props.badgeCls, role: "status", "aria-live": "polite", children: props.badgeLabel }),
			] });
		}

		function StatusToggle(props) {
			return react_jsx_runtime.jsx("label", { className: "npx-switch", children: [
				react_jsx_runtime.jsx("input", { type: "checkbox", checked: Boolean(props.enabled), onChange: props.onChange }),
				react_jsx_runtime.jsx("span", { children: props.t("enable") }),
			] });
		}

		function ProbeResult(props) {
			var t = props.t, res = props.res;
			return react_jsx_runtime.jsx("div", { className: "npx-probe", children: [
				react_jsx_runtime.jsx("div", { className: "npx-alert " + (res.ok ? "ok" : "err"), role: res.ok ? "status" : "alert", children: res.ok ? t("testOk") : (t("testFail") + (res.error ? ": " + res.error : "")) }),
				res.ok ? react_jsx_runtime.jsx("div", { className: "npx-probe-stats", children: [
					react_jsx_runtime.jsx("div", { className: "npx-probe-stat", children: [react_jsx_runtime.jsx("span", { children: t("rttProxy") }), react_jsx_runtime.jsx("b", { children: (res.connectMs >= 0 ? res.connectMs : "—") + " " + t("statMs") })] }),
					react_jsx_runtime.jsx("div", { className: "npx-probe-stat", children: [react_jsx_runtime.jsx("span", { children: t("rttTotal") }), react_jsx_runtime.jsx("b", { children: (res.totalMs >= 0 ? res.totalMs : "—") + " " + t("statMs") })] }),
					react_jsx_runtime.jsx("div", { className: "npx-probe-stat", children: [react_jsx_runtime.jsx("span", { children: t("httpStatus") }), react_jsx_runtime.jsx("b", { children: res.httpStatus })] }),
				] }) : null,
			] });
		}

		var h = React.createElement;

		// ── Accent colour (shared copylee convention, ported from 0.0.1) ──
		var ACCENTS = {
			orange: { name: "陶土橙", accent: "#D97757", ink: "#FFFFFF" },
			blue: { name: "蓝色", accent: "#3D63E6", ink: "#FFFFFF" },
			black: { name: "黑色", accent: "var(--dsw-alias-label-primary, #1F1E1D)", ink: "var(--dsw-alias-bg-base, #FFFFFF)" },
		};
		var ACCENT_IDS = Object.keys(ACCENTS);
		var DEFAULT_ACCENT = "orange";
		var ACCENT = "var(--cl-accent, #D97757)";
		var ACCENT_INK = "var(--cl-accent-ink, #FFFFFF)";
		var ACCENT_KEY = "copylee.dsh.accent";
		var ACCENT_EVENT = "copylee-dsh-accent";
		function isAccent(v) { return typeof v === "string" && Object.prototype.hasOwnProperty.call(ACCENTS, v); }
		function storedAccent() { try { var v = localStorage.getItem(ACCENT_KEY); return isAccent(v) ? v : null; } catch (e) { return null; } }
		function readAccent() { return storedAccent() || DEFAULT_ACCENT; }
		function paintAccent() {
			try {
				var c = ACCENTS[readAccent()];
				if (document.body) {
					document.body.style.setProperty("--cl-accent", c.accent);
					document.body.style.setProperty("--cl-accent-ink", c.ink);
				}
			} catch (e) {}
		}
		function writeAccent(a) {
			try { localStorage.setItem(ACCENT_KEY, a); } catch (e) {}
			paintAccent();
			try { window.dispatchEvent(new Event(ACCENT_EVENT)); } catch (e) {}
		}
		function installAccent() {
			if (typeof document === "undefined") return function () {};
			paintAccent();
			if (document.body === null) document.addEventListener("DOMContentLoaded", paintAccent, { once: true });
			try { window.addEventListener(ACCENT_EVENT, paintAccent); window.addEventListener("storage", paintAccent); } catch (e) {}
			return function () { try { window.removeEventListener(ACCENT_EVENT, paintAccent); window.removeEventListener("storage", paintAccent); } catch (e) {} };
		}
		function useAccent() {
			var st = React.useState(readAccent);
			var accent = st[0], setAccent = st[1];
			React.useEffect(function () {
				var sync = function () { setAccent(readAccent()); };
				try { window.addEventListener(ACCENT_EVENT, sync); window.addEventListener("storage", sync); } catch (e) {}
				return function () { try { window.removeEventListener(ACCENT_EVENT, sync); window.removeEventListener("storage", sync); } catch (e) {} };
			}, []);
			return [accent, writeAccent];
		}
		function AccentPicker(props) {
			var pair = useAccent();
			var accent = pair[0], choose = pair[1];
			var names = props.names || {};
			var label = props.label || "强调色";
			return h("div", { style: { display: "flex", alignItems: "center", gap: 10, fontSize: 13, flexWrap: "wrap" } },
				h("span", { style: { fontWeight: 500 } }, label),
				h("span", { role: "radiogroup", "aria-label": label, style: { display: "inline-flex", gap: 8 } },
					ACCENT_IDS.map(function (id) {
						var name = names[id] || ACCENTS[id].name;
						return h("button", {
							key: id, type: "button", role: "radio", "aria-checked": accent === id, "aria-label": name, title: name,
							onClick: function () { choose(id); },
							style: {
								width: 18, height: 18, padding: 0, borderRadius: "50%", cursor: "pointer", background: ACCENTS[id].accent,
								border: "2px solid var(--dsw-alias-bg-base, #fff)",
								boxShadow: accent === id ? "0 0 0 2px var(--dsw-alias-label-primary, #1F1E1D)" : "0 0 0 1px var(--dsw-alias-border-l2, rgba(127,127,127,.35))",
							},
						});
					})),
				h("span", { style: { fontSize: 12, color: "var(--dsw-alias-label-tertiary, #888)" } }, names[accent] || ACCENTS[accent].name)
			);
		}

		// ── Custom Select (ported from 0.0.1) ──
		var selectCss = ".dshp-select{box-sizing:border-box;width:100%;height:36px;padding:0 12px;display:flex;align-items:center;gap:8px;text-align:left;border:1px solid var(--dsw-alias-border-l4,rgba(127,127,127,.3));border-radius:var(--dsw-radius-md,8px);background:var(--dsw-alias-bg-layer-3,transparent);color:inherit;font:inherit;font-size:13px;cursor:pointer}.dshp-select:hover{border-color:var(--dsw-alias-border-l3,#888)}.dshp-select:focus-visible,.dshp-select[aria-expanded=true]{outline:2px solid var(--cl-accent,#D97757);outline-offset:2px}.dshp-select:disabled{opacity:.5;cursor:default}.dshp-menu{position:fixed;z-index:1100;box-sizing:border-box;padding:4px;overflow-y:auto;overscroll-behavior:contain;border-radius:var(--dsw-radius-lg,12px);background:var(--dsw-menu-surface-fill,var(--dsw-alias-bg-layer-1,#fff));color:var(--dsw-alias-label-primary,#222);backdrop-filter:var(--dsw-menu-backdrop-filter,none);box-shadow:var(--dsw-elevation-prominent,0 10px 32px rgba(0,0,0,.16),0 0 0 .5px rgba(0,0,0,.1))}.dshp-option{display:flex;align-items:center;gap:8px;min-height:34px;padding:6px 8px;box-sizing:border-box;border-radius:var(--dsw-radius-md,8px);font-size:13px;line-height:20px;cursor:pointer;user-select:none}.dshp-option[data-active=true]{background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.12))}";
		var seq = 0;
		function useSeq(prefix) { var r = React.useRef(null); if (r.current === null) r.current = prefix + (++seq); return r.current; }
		function Select(props) {
			var options = props.options || [];
			var value = props.value, disabled = props.disabled, label = props.label, onChange = props.onChange;
			var id = useSeq("dshp-sel-");
			var trigger = React.useRef(null), list = React.useRef(null);
			var st = React.useState(false), open = st[0], setOpen = st[1];
			var s2 = React.useState(0), active = s2[0], setActive = s2[1];
			var s3 = React.useState({}), pos = s3[0], setPos = s3[1];
			var selected = options.findIndex(function (o) { return o.value === value; });
			var place = React.useCallback(function () {
				var r = trigger.current && trigger.current.getBoundingClientRect ? trigger.current.getBoundingClientRect() : null;
				if (!r) return;
				var below = window.innerHeight - r.bottom - 12, above = r.top - 12;
				var up = below < Math.min(options.length * 34 + 8, 220) && above > below;
				var width = Math.min(Math.max(r.width, 180), 440, window.innerWidth - 16);
				var p = { left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)), width: width, maxHeight: Math.max(0, Math.min(360, (up ? above : below) - 4)) };
				if (up) p.bottom = window.innerHeight - r.top + 4; else p.top = r.bottom + 4;
				setPos(p);
			}, [options.length]);
			var close = function (refocus) { setOpen(false); if (refocus && trigger.current) trigger.current.focus(); };
			var choose = function (i) { if (!disabled && options[i]) onChange(options[i].value); close(true); };
			var show = function () { if (!disabled) { place(); setActive(Math.max(0, selected)); setOpen(true); } };
			React.useEffect(function () { if (disabled) setOpen(false); }, [disabled]);
			React.useEffect(function () {
				if (!open) return;
				var pointer = function (e) { if (!(list.current && list.current.contains(e.target)) && !(trigger.current && trigger.current.contains(e.target))) setOpen(false); };
				var scroll = function (e) { if (!(list.current && list.current.contains(e.target))) place(); };
				document.addEventListener("pointerdown", pointer, true);
				window.addEventListener("scroll", scroll, true);
				window.addEventListener("resize", place);
				return function () { document.removeEventListener("pointerdown", pointer, true); window.removeEventListener("scroll", scroll, true); window.removeEventListener("resize", place); };
			}, [open, place]);
			React.useEffect(function () { if (list.current) { var el = list.current.querySelector('[data-index="' + active + '"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" }); } }, [active, open]);
			var current = options[selected] ? options[selected].label : "";
			return h("div", { style: { minWidth: 0 } },
				h("button", {
					ref: trigger, type: "button", className: "dshp-select", disabled: disabled, role: "combobox", "aria-label": label, "aria-haspopup": "listbox", "aria-expanded": open,
					"aria-controls": open ? id + "-list" : undefined,
					onBlur: function () { close(); },
					onClick: function () { if (open) close(); else show(); },
					onKeyDown: function (e) {
						if (disabled) return;
						if (!open) { if (["ArrowDown", "ArrowUp", "Enter", " "].indexOf(e.key) >= 0) { e.preventDefault(); show(); } }
						else if (e.key === "Escape") { e.preventDefault(); close(true); }
						else if (e.key === "Tab") close();
						else if (["ArrowDown", "ArrowUp", "Home", "End"].indexOf(e.key) >= 0) { e.preventDefault(); setActive(function (i) { if (e.key === "Home") return 0; if (e.key === "End") return options.length - 1; return (i + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length; }); }
						else if (["Enter", " "].indexOf(e.key) >= 0) { e.preventDefault(); choose(active); }
					},
				}, h("span", { style: { flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, current),
					h("svg", { width: 14, height: 14, viewBox: "0 0 16 16", "aria-hidden": true, style: { transform: open ? "rotate(180deg)" : undefined } }, h("path", { d: "M4 6l4 4 4-4", fill: "none", stroke: "currentColor", strokeWidth: 1.6 }))),
				open ? h("div", { ref: list, id: id + "-list", role: "listbox", "aria-label": label, className: "dshp-menu", style: pos },
					options.map(function (option, i) {
						return h("div", { key: option.value, id: id + "-" + i, role: "option", "aria-selected": i === selected, "data-index": i, "data-active": i === active, className: "dshp-option", onPointerMove: function () { setActive(i); }, onPointerDown: function (e) { e.preventDefault(); }, onClick: function () { choose(i); } },
							h("span", { style: { flex: 1 } }, option.label),
							h("span", { style: { width: 14 } }, i === selected ? h("svg", { width: 14, height: 14, viewBox: "0 0 16 16", "aria-hidden": true }, h("path", { d: "M3.5 8.5 6.5 11.5 12.5 4.5", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" })) : null));
					})) : null);
		}

		// ── Provider picker (editable suggestions, ported from 0.0.1) ──
		function ProviderPicker(props) {
			var value = props.value, options = props.options || [], disabled = props.disabled, label = props.label, placeholder = props.placeholder, onChange = props.onChange;
			var id = useSeq("dshp-pick-");
			var input = React.useRef(null), list = React.useRef(null);
			var st = React.useState(false), open = st[0], setOpen = st[1];
			var s2 = React.useState(-1), active = s2[0], setActive = s2[1];
			var s3 = React.useState({}), pos = s3[0], setPos = s3[1];
			var query = String(value || "").trim().toLowerCase();
			var filtered = options.filter(function (row) { return row.id.toLowerCase().indexOf(query) >= 0 || String(row.name || "").toLowerCase().indexOf(query) >= 0; });
			var visible = open && !disabled && filtered.length > 0;
			var place = React.useCallback(function () {
				var r = input.current && input.current.getBoundingClientRect ? input.current.getBoundingClientRect() : null;
				if (!r) return;
				var below = window.innerHeight - r.bottom - 12, above = r.top - 12;
				var up = below < Math.min(filtered.length * 34 + 8, 220) && above > below;
				var width = Math.min(Math.max(r.width, 200), 440, window.innerWidth - 16);
				var p = { left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)), width: width, maxHeight: Math.max(0, Math.min(280, (up ? above : below) - 4)) };
				if (up) p.bottom = window.innerHeight - r.top + 4; else p.top = r.bottom + 4;
				setPos(p);
			}, [filtered.length]);
			React.useEffect(function () {
				if (!visible) return;
				place();
				var pointer = function (e) { if (!(list.current && list.current.contains(e.target)) && !(input.current && input.current.contains(e.target))) setOpen(false); };
				var scroll = function (e) { if (!(list.current && list.current.contains(e.target))) place(); };
				document.addEventListener("pointerdown", pointer, true);
				window.addEventListener("scroll", scroll, true);
				window.addEventListener("resize", place);
				return function () { document.removeEventListener("pointerdown", pointer, true); window.removeEventListener("scroll", scroll, true); window.removeEventListener("resize", place); };
			}, [visible, place]);
			var choose = function (i) { if (disabled || !filtered[i]) return; onChange(filtered[i].id); setOpen(false); setActive(-1); if (input.current) input.current.focus(); };
			return h("div", { style: { flex: 1, minWidth: 0, position: "relative" } },
				h("input", {
					ref: input, className: "dshp-select", value: value, disabled: disabled, placeholder: placeholder, spellCheck: false, autoComplete: "off",
					role: "combobox", "aria-label": label, "aria-autocomplete": "list", "aria-expanded": visible,
					"aria-controls": visible ? id + "-list" : undefined,
					onFocus: function () { place(); setOpen(true); }, onClick: function () { place(); setOpen(true); }, onBlur: function () { setOpen(false); setActive(-1); },
					onChange: function (e) { onChange(e.target.value.trim()); setActive(-1); setOpen(true); },
					onKeyDown: function (e) {
						if (e.nativeEvent && e.nativeEvent.isComposing) return;
						if (e.key === "Escape") { e.preventDefault(); setOpen(false); setActive(-1); }
						else if (e.key === "Tab") setOpen(false);
						else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && filtered.length) { e.preventDefault(); place(); setOpen(true); setActive(function (i) { return i < 0 ? (e.key === "ArrowDown" ? 0 : filtered.length - 1) : (i + (e.key === "ArrowDown" ? 1 : -1) + filtered.length) % filtered.length; }); }
						else if (e.key === "Enter" && visible && active >= 0) { e.preventDefault(); choose(active); }
					},
				}),
				visible ? h("div", { ref: list, id: id + "-list", role: "listbox", "aria-label": label, className: "dshp-menu", style: pos },
					filtered.map(function (row, i) {
						return h("div", { key: row.id, id: id + "-" + i, role: "option", "aria-selected": row.id === value, "data-index": i, "data-active": i === active, className: "dshp-option", onPointerMove: function () { setActive(i); }, onPointerDown: function (e) { e.preventDefault(); }, onClick: function () { choose(i); } },
							h("span", { style: { flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, title: row.id }, row.name === row.id ? row.id : row.name + " · " + row.id),
							row.id === value ? h("span", { "aria-hidden": true }, "✓") : null);
					})) : null
			);
		}

		// ── Settings nav network icon (CSS mask, ported from 0.0.1) ──
		var NAV_MARKER = "data-dsh-proxy-settings-nav";
		var NAV_ICON_SVG = "%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='16' y='16' width='6' height='6' rx='1'/%3E%3Crect x='2' y='16' width='6' height='6' rx='1'/%3E%3Crect x='9' y='2' width='6' height='6' rx='1'/%3E%3Cpath d='M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3'/%3E%3Cpath d='M12 12V8'/%3E%3C/svg%3E";
		var NAV_ICON_CSS = "[" + NAV_MARKER + "] > svg:first-child,[" + NAV_MARKER + "] > span[aria-hidden=\"true\"]:first-child{display:none}[" + NAV_MARKER + "]::before{content:'';flex:none;width:16px;height:16px;background:currentColor;-webkit-mask:url(\"data:image/svg+xml," + NAV_ICON_SVG + "\") center / contain no-repeat;mask:url(\"data:image/svg+xml," + NAV_ICON_SVG + "\") center / contain no-repeat}";
		function registerNavIcon() {
			var labels = Array.prototype.slice.call(arguments);
			if (typeof document === "undefined") return function () {};
			var style = document.createElement("style");
			style.setAttribute("data-dsh-proxy", "nav-icon");
			style.textContent = NAV_ICON_CSS;
			(document.head || document.documentElement).appendChild(style);
			var disposed = false, frame = 0;
			var sync = function () {
				frame = 0;
				if (disposed) return;
				var dialogs = document.querySelectorAll('[role="dialog"]');
				for (var d = 0; d < dialogs.length; d++) {
					var buttons = dialogs[d].querySelectorAll("nav button");
					for (var b = 0; b < buttons.length; b++) {
						var mine = labels.indexOf((buttons[b].textContent || "").trim()) >= 0;
						if (mine && !buttons[b].hasAttribute(NAV_MARKER)) buttons[b].setAttribute(NAV_MARKER, "");
						else if (!mine && buttons[b].hasAttribute(NAV_MARKER)) buttons[b].removeAttribute(NAV_MARKER);
					}
				}
			};
			sync();
			var observer = new MutationObserver(function () { if (frame === 0) frame = requestAnimationFrame(sync); });
			observer.observe(document.body, { childList: true, subtree: true });
			return function () {
				disposed = true;
				if (frame !== 0) cancelAnimationFrame(frame);
				observer.disconnect();
				style.remove();
				var marked = document.querySelectorAll("[" + NAV_MARKER + "]");
				for (var i = 0; i < marked.length; i++) marked[i].removeAttribute(NAV_MARKER);
			};
		}

		// ── Model helpers (ported from 0.0.1) ──
		function splitHosts(text) {
			var set = {};
			String(text || "").split(/[\s,;]+/).forEach(function (x) { x = x.trim(); if (x) set[x] = 1; });
			return Object.keys(set);
		}
		function isProviderId(text) { return /^[a-z0-9][a-z0-9._-]{0,63}$/.test(String(text || "").trim()); }
		function providerRows(catalog, providers) {
			var by = {};
			(Array.isArray(catalog) ? catalog : []).forEach(function (c) { if (c && typeof c.id === "string") by[c.id] = { id: c.id, name: c.name || c.id }; });
			Object.keys(providers || {}).forEach(function (id) { if (!by[id]) by[id] = { id: id, name: id }; });
			return Object.keys(by).map(function (k) { return by[k]; });
		}
		function providerDraftOf(id, providers) {
			return (providers && providers[id]) || { mode: "default", protocol: "http", host: "", port: "", username: "", password: "", hostsText: "", tlsSkipVerify: false };
		}
		function draftFromValue(v) {
			v = v || {};
			var providers = {};
			var src = v.providers && typeof v.providers === "object" ? v.providers : {};
			Object.keys(src).forEach(function (id) {
				var e = src[id] || {};
				var px = e.proxy || {};
				providers[id] = {
					mode: e.mode === "direct" ? "direct" : e.mode === "default" ? "default" : "proxy",
					protocol: px.protocol || "http",
					host: px.host || "",
					port: px.port != null ? String(px.port) : "",
					username: e.username || "",
					password: e.password || "",
					hostsText: (e.hosts || []).join(", "),
					tlsSkipVerify: e.tlsSkipVerify === true,
				};
			});
			return {
				mode: !v.enabled ? "off" : v.followSystem ? "system" : "proxy",
				protocol: v.protocol || "http",
				host: v.host || "127.0.0.1",
				port: v.port != null ? String(v.port) : "7890",
				username: v.username || "",
				password: v.password || "",
				noProxyText: (v.noProxy || []).join(", "),
				alpn: v.alpn || "http/1.1",
				h2Fallback: v.h2Fallback !== false,
				timeoutSeconds: v.timeout != null ? String(v.timeout / 1000) : "60",
				providers: providers,
			};
		}
		function timeoutMsOf(text) {
			var m = /^(\d+)(?:\.(\d{1,3}))?$/.exec(String(text || "").trim());
			if (!m) return null;
			var ms = Number(m[1]) * 1000 + Number((m[2] || "").padEnd(3, "0"));
			return (Number.isInteger(ms) && ms >= 1 && ms <= 2147483647) ? ms : null;
		}
		function valueFromDraft(d) {
			var providers = {};
			Object.keys(d.providers || {}).forEach(function (id) {
				var e = d.providers[id];
				providers[id] = {
					hosts: splitHosts(e.hostsText),
					mode: e.mode,
					proxy: { protocol: e.protocol || "http", host: String(e.host || "").trim(), port: Number(e.port || 0) },
					username: String(e.username || ""),
					password: String(e.password || ""),
					tlsSkipVerify: e.tlsSkipVerify === true,
				};
			});
			return {
				enabled: d.mode !== "off",
				followSystem: d.mode === "system",
				protocol: d.protocol,
				host: String(d.host || "").trim(),
				port: Number(d.port || 0),
				timeout: timeoutMsOf(d.timeoutSeconds),
				username: String(d.username || "").trim(),
				password: String(d.password || ""),
				noProxy: splitHosts(d.noProxyText),
				alpn: d.alpn,
				h2Fallback: d.h2Fallback === true,
				providers: providers,
			};
		}

		// ── 0.0.1-style layout tokens ──
		var S = {
			page: { display: "grid", gap: 18, maxWidth: 880, paddingBottom: 32, color: "var(--dsw-alias-label-primary, inherit)" },
			title: { margin: 0, fontSize: 20, fontWeight: 600 },
			subtitle: { margin: "6px 0 0", fontSize: 13, lineHeight: 1.6, color: "var(--dsw-alias-label-secondary, #666)" },
			card: { display: "grid", gap: 14, padding: 16, borderRadius: "var(--dsw-radius-lg, 12px)", border: "1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.25))" },
			cardTitle: { margin: 0, fontSize: 15, fontWeight: 600 },
			hint: { margin: 0, fontSize: 12, lineHeight: 1.55, color: "var(--dsw-alias-label-tertiary, #888)" },
			label: { display: "grid", gap: 6, fontSize: 13, fontWeight: 500 },
			input: { boxSizing: "border-box", width: "100%", padding: "8px 10px", fontSize: 13, borderRadius: "var(--dsw-radius-md, 8px)", border: "1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.3))", background: "transparent", color: "inherit", fontFamily: "var(--ds-font-family-code, monospace)" },
			grid2: { display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 },
			gridFields: { display: "grid", gridTemplateColumns: "110px minmax(90px, 1fr) 80px minmax(90px, 1fr) minmax(90px, 1fr)", gap: 8, alignItems: "center" },
			row: { display: "grid", gap: 8, padding: "10px 0", borderTop: "1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.15))" },
			providerHead: { display: "grid", gridTemplateColumns: "minmax(120px, 1fr) 170px auto", gap: 10, alignItems: "center" },
			providerName: { fontSize: 13, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
			providerId: { fontSize: 11, color: "var(--dsw-alias-label-tertiary, #888)", fontFamily: "var(--ds-font-family-code, monospace)" },
			error: { fontSize: 12, color: "var(--dsw-alias-state-error-primary, #d33)" },
			ok: { fontSize: 12, color: "var(--dsw-alias-state-success-primary, #2a2)" },
			toggle: { display: "flex", gap: 8, alignItems: "center", fontSize: 13, cursor: "pointer" },
			actions: { display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" },
			primary: { padding: "7px 16px", fontSize: 13, borderRadius: "var(--dsw-radius-md, 8px)", border: "1px solid " + ACCENT, background: ACCENT, color: ACCENT_INK, cursor: "pointer" },
			secondary: { padding: "7px 14px", fontSize: 13, borderRadius: "var(--dsw-radius-md, 8px)", border: "1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.3))", background: "transparent", color: "inherit", cursor: "pointer" },
			addRow: { display: "flex", gap: 8, alignItems: "center" },
			tabBar: { display: "flex", gap: 4, borderBottom: "1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.2))" },
			tab: { appearance: "none", border: "none", background: "none", cursor: "pointer", font: "inherit", fontSize: 13, padding: "8px 14px", color: "var(--dsw-alias-label-tertiary, #888)", borderBottom: "2px solid transparent", marginBottom: -1 },
			tabOn: { color: "var(--dsw-alias-label-primary, inherit)", fontWeight: 600, borderBottomColor: ACCENT },
		};

		function NetProxySection(props) {
			var t = props.t;
			var st = React.useState("proxy"), tab = st[0], setTab = st[1];
			var r0 = React.useState(false), ready = r0[0], setReady = r0[1];
			var r1 = React.useState(false), unreachable = r1[0], setUnreachable = r1[1];
			var r2 = React.useState([]), catalog = r2[0], setCatalog = r2[1];
			var r3 = React.useState(null), draft = r3[0], setDraft = r3[1];
			var r4 = React.useState(false), dirty = r4[0], setDirty = r4[1];
			var r5 = React.useState(false), saving = r5[0], setSaving = r5[1];
			var r6 = React.useState(null), message = r6[0], setMessage = r6[1];
			var r7 = React.useState(null), sysInfo = r7[0], setSysInfo = r7[1];
			var r8 = React.useState(null), harnessInfo = r8[0], setHarnessInfo = r8[1];
			var r9 = React.useState({ running: false, res: null }), probe = r9[0], setProbe = r9[1];
			var r10 = React.useState(""), newProviderId = r10[0], setNewProviderId = r10[1];
			var loadedRef = React.useRef(null);
			var dirtyRef = React.useRef(false);
			dirtyRef.current = dirty;

			function load(reset) {
				fetch(API).then(function (r) { return r.json(); }).then(function (j) {
					if (!j || !j.ok) { setUnreachable(true); return; }
					setCatalog(Array.isArray(j.catalog) ? j.catalog : []);
					if (j.system) setSysInfo(j.system);
					if (j.harness) setHarnessInfo(j.harness);
					var next = draftFromValue(j.value || {});
					if (reset || !dirtyRef.current) { loadedRef.current = next; setDraft(next); setDirty(false); }
					setReady(true); setUnreachable(false);
				}).catch(function () { setUnreachable(true); });
			}
			function refreshStatus() {
				fetch(API).then(function (r) { return r.json(); }).then(function (j) {
					if (j && j.ok) { if (j.system) setSysInfo(j.system); if (j.harness) setHarnessInfo(j.harness); setReady(true); setUnreachable(false); }
				}).catch(function () {});
			}
			React.useEffect(function () { load(true); }, []);
			var currentMode = draft ? draft.mode : null;
			React.useEffect(function () {
				if (currentMode !== "system") return;
				refreshStatus();
				var iv = setInterval(refreshStatus, 5000);
				return function () { clearInterval(iv); };
			}, [currentMode]);

			function edit(fn) {
				setDraft(function (prev) {
					if (!prev) return prev;
					var next = JSON.parse(JSON.stringify(prev));
					fn(next);
					return next;
				});
				setDirty(true);
				setMessage(null);
			}
			function editProvider(id, fn) {
				edit(function (d) {
					var e = d.providers[id] || { mode: "default", protocol: "http", host: "", port: "", username: "", password: "", hostsText: "", tlsSkipVerify: false };
					fn(e);
					d.providers[id] = e;
				});
			}

			function validateDraft(d) {
				var errs = [];
				if (d.mode === "proxy") {
					if (!String(d.host || "").trim()) errs.push(t("host") + ": " + t("invalid"));
					var p = Number(d.port);
					if (!(Number.isInteger(p) && p >= 1 && p <= 65535)) errs.push(t("port") + ": " + t("invalid"));
				}
				if (timeoutMsOf(d.timeoutSeconds) == null) errs.push(t("timeout") + ": " + t("invalid"));
				Object.keys(d.providers || {}).forEach(function (id) {
					var e = d.providers[id];
					if (e.mode !== "proxy") return;
					if (!String(e.host || "").trim()) errs.push(id + " " + t("host") + ": " + t("invalid"));
					var pp = Number(e.port);
					if (!(Number.isInteger(pp) && pp >= 1 && pp <= 65535)) errs.push(id + " " + t("port") + ": " + t("invalid"));
				});
				return errs;
			}
			function save() {
				if (!draft) return;
				var errs = validateDraft(draft);
				if (errs.length) { setMessage({ kind: "error", text: errs[0] }); return; }
				setSaving(true); setMessage(null);
				var body = valueFromDraft(draft);
				fetch(API, { method: "POST", headers: { "Content-Type": "application/json", "X-DSH-Proxy": "1" }, body: JSON.stringify(body) })
					.then(function (r) { return r.json(); })
					.then(function (j) {
						setSaving(false);
						if (j && j.ok) { setMessage({ kind: "ok", text: t("saved") }); setDirty(false); setReady(true); setUnreachable(false); load(true); }
						else { setMessage({ kind: "error", text: t("saveFailed") }); }
					}).catch(function () { setSaving(false); setMessage({ kind: "error", text: t("saveFailed") }); });
			}
			function discard() { if (loadedRef.current) { setDraft(JSON.parse(JSON.stringify(loadedRef.current))); setDirty(false); setMessage(null); } }
			function testNow() {
				if (!draft) return;
				setProbe({ running: true, res: null });
				var p = {
					protocol: draft.protocol, alpn: draft.alpn, h2Fallback: Boolean(draft.h2Fallback),
					host: String(draft.host || "").trim() || "127.0.0.1", port: Number(draft.port) || 7890,
					username: String(draft.username || "").trim(), password: draft.password, noProxy: splitHosts(draft.noProxyText),
				};
				fetch(API, { method: "POST", headers: { "Content-Type": "application/json", "X-DSH-Proxy": "1" }, body: JSON.stringify({ action: "probe", proxy: p }) })
					.then(function (r) { return r.json(); })
					.then(function (j) { setProbe({ running: false, res: j || { ok: false, error: "no response" } }); })
					.catch(function () { setProbe({ running: false, res: { ok: false, error: "network error" } }); });
			}

			var disabled = !ready || unreachable || saving;
			var timeoutValid = draft ? timeoutMsOf(draft.timeoutSeconds) != null : true;
			var modeOptions = [
				{ value: "off", label: t("modeOff") },
				{ value: "system", label: t("modeSystem") },
				{ value: "proxy", label: t("modeManual") },
			];
			var protoOptions = [{ value: "http", label: "HTTP" }, { value: "socks5", label: "SOCKS5" }];
			var alpnOptions = [{ value: "http/1.1", label: t("alpnH1") }, { value: "h2", label: t("alpnH2") }, { value: "off", label: t("alpnOff") }];
			var providerModeOptions = [
				{ value: "default", label: t("providersModeDefault") },
				{ value: "proxy", label: t("providersModeProxy") },
				{ value: "direct", label: t("providersModeDirect") },
			];

			function renderHeader() {
				return h("div", null,
					h("h2", { style: S.title }, t("nav")),
					h("p", { style: S.subtitle }, t("subtitle")));
			}
			function renderGlobal(d) {
				return h("section", { style: S.card },
					h("h3", { style: S.cardTitle }, t("globalTitle")),
					h("p", { style: S.hint }, t("globalHint")),
					h("div", { style: S.label }, t("proxyMode"),
						h(Select, { label: t("proxyMode"), value: d.mode, disabled: disabled, options: modeOptions, onChange: function (v) { edit(function (x) { x.mode = v; }); } })),
					d.mode === "system" ? h("div", { style: { display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" } },
						h("span", { style: S.hint, role: "status" }, sysInfo && sysInfo.state === "ok" ? (t("detected") + sysInfo.proxy) : t("notDetected")),
						h("button", { type: "button", style: S.secondary, disabled: disabled, onClick: refreshStatus }, t("refresh"))) : null,
					d.mode !== "system" ? h("div", { style: S.gridFields },
						h("label", { style: S.label }, t("protocol"), h(Select, { label: t("protocol"), value: d.protocol, disabled: disabled, options: protoOptions, onChange: function (v) { edit(function (x) { x.protocol = v; }); } })),
						h("label", { style: S.label }, t("host"), h("input", { style: S.input, value: d.host, placeholder: t("placeholderHost"), spellCheck: false, onChange: function (e) { var v = e.target.value; edit(function (x) { x.host = v; }); } })),
						h("label", { style: S.label }, t("port"), h("input", { style: S.input, value: d.port, placeholder: t("placeholderPort"), inputMode: "numeric", spellCheck: false, onChange: function (e) { var v = e.target.value; edit(function (x) { x.port = v; }); } })),
						h("label", { style: S.label }, t("username"), h("input", { style: S.input, value: d.username, spellCheck: false, autoComplete: "off", onChange: function (e) { var v = e.target.value; edit(function (x) { x.username = v; }); } })),
						h("label", { style: S.label }, t("password"), h("input", { style: S.input, type: "password", value: d.password, autoComplete: "off", onChange: function (e) { var v = e.target.value; edit(function (x) { x.password = v; }); } }))
					) : null,
					h("label", { style: S.label }, t("noProxy"),
						h("textarea", { style: Object.assign({}, S.input, { minHeight: 64, resize: "vertical" }), value: d.noProxyText, spellCheck: false, onChange: function (e) { var v = e.target.value; edit(function (x) { x.noProxyText = v; }); } }),
						h("span", { style: S.hint }, t("noProxyHint"))),
					h("details", { style: { marginTop: 2 } },
						h("summary", { style: { cursor: "pointer", fontSize: 13, color: "var(--dsw-alias-label-secondary, #666)" } }, t("advanced")),
						h("div", { style: Object.assign({}, S.grid2, { marginTop: 10 }) },
							h("label", { style: S.label }, t("alpn"),
								h(Select, { label: t("alpn"), value: d.alpn, disabled: disabled, options: alpnOptions, onChange: function (v) { edit(function (x) { x.alpn = v; }); } }),
								h("span", { style: S.hint }, t("alpnHint"))),
							h("label", { style: S.label }, t("timeout"),
								h("input", { style: S.input, value: d.timeoutSeconds, type: "number", min: "0.001", max: "2147483.647", step: "0.001", "aria-label": t("timeout"), "aria-invalid": !timeoutValid, "aria-describedby": timeoutValid ? undefined : "npx-timeout-error", onChange: function (e) { var v = e.target.value; edit(function (x) { x.timeoutSeconds = v; }); } }),
								timeoutValid ? null : h("span", { id: "npx-timeout-error", style: S.error, role: "alert" }, t("timeoutInvalid"))),
							h("label", { style: S.toggle },
								h("input", { type: "checkbox", checked: d.h2Fallback, disabled: disabled || d.alpn !== "h2", onChange: function (e) { var v = e.target.checked; edit(function (x) { x.h2Fallback = v; }); } }),
								h("span", null, t("h2Fallback"))))));
			}
			function renderProviders(d) {
				var byId = {};
				(catalog || []).forEach(function (c) { if (c && c.id) byId[c.id] = c; });
				var rowIds = {};
				(catalog || []).forEach(function (c) { if (c && c.registered) rowIds[c.id] = 1; });
				Object.keys(d.providers || {}).forEach(function (id) { rowIds[id] = 1; });
				var rows = Object.keys(rowIds).map(function (id) { var c = byId[id]; return { id: id, name: c && c.name ? c.name : id }; });
				var suggestions = (catalog || []).filter(function (c) { return c && !c.registered && !Object.prototype.hasOwnProperty.call(d.providers, c.id); });
				return h("section", { style: S.card },
					h("h3", { style: S.cardTitle }, t("providersTitle")),
					h("p", { style: S.hint }, t("providersHint")),
					rows.length === 0 ? h("p", { style: S.hint }, t("providersEmpty")) : null,
					rows.map(function (row) {
						var pv = providerDraftOf(row.id, d.providers);
						return h("div", { key: row.id, style: S.row },
							h("div", { style: S.providerHead },
								h("div", { style: { minWidth: 0 } },
									h("div", { style: S.providerName, title: row.name }, row.name),
									row.name !== row.id ? h("div", { style: S.providerId }, row.id) : null),
								h(Select, { label: row.name + " " + t("proxyMode"), value: pv.mode, disabled: disabled, options: providerModeOptions, onChange: function (v) { editProvider(row.id, function (e) { e.mode = v; if (v === "proxy" && !e.protocol) e.protocol = "http"; }); } }),
								h("label", { style: S.toggle },
									h("input", { type: "checkbox", checked: pv.tlsSkipVerify, disabled: disabled || pv.mode === "default", onChange: function (e) { var v = e.target.checked; editProvider(row.id, function (en) { en.tlsSkipVerify = v; }); } }),
									h("span", null, t("providersTls")))),
							pv.mode === "proxy" ? h("div", { style: S.gridFields },
								h("label", { style: S.label }, t("protocol"), h(Select, { label: t("protocol"), value: pv.protocol, disabled: disabled, options: protoOptions, onChange: function (v) { editProvider(row.id, function (e) { e.protocol = v; }); } })),
								h("label", { style: S.label }, t("host"), h("input", { style: S.input, value: pv.host, placeholder: t("placeholderHost"), spellCheck: false, onChange: function (e) { var v = e.target.value; editProvider(row.id, function (en) { en.host = v; }); } })),
								h("label", { style: S.label }, t("port"), h("input", { style: S.input, value: pv.port, placeholder: t("placeholderPort"), inputMode: "numeric", spellCheck: false, onChange: function (e) { var v = e.target.value; editProvider(row.id, function (en) { en.port = v; }); } })),
								h("label", { style: S.label }, t("username"), h("input", { style: S.input, value: pv.username, spellCheck: false, autoComplete: "off", onChange: function (e) { var v = e.target.value; editProvider(row.id, function (en) { en.username = v; }); } })),
								h("label", { style: S.label }, t("password"), h("input", { style: S.input, type: "password", value: pv.password, autoComplete: "off", onChange: function (e) { var v = e.target.value; editProvider(row.id, function (en) { en.password = v; }); } }))) : null,
							pv.mode !== "default" ? h("input", { style: S.input, value: pv.hostsText, placeholder: t("providersHostsPh"), spellCheck: false, onChange: function (e) { var v = e.target.value; editProvider(row.id, function (en) { en.hostsText = v; }); } }) : null);
					}),
					h("div", { style: S.addRow },
						h(ProviderPicker, {
							value: newProviderId, label: t("providersAdd"), placeholder: t("providersAddPh"), disabled: disabled,
							options: suggestions.filter(function (c) { return !Object.prototype.hasOwnProperty.call(d.providers, c.id); }),
							onChange: setNewProviderId,
						}),
						h("button", {
							type: "button", style: S.secondary, disabled: disabled || !isProviderId(newProviderId) || Object.prototype.hasOwnProperty.call(d.providers, newProviderId.trim()),
							onClick: function () { var id = newProviderId.trim(); if (!id) return; edit(function (x) { x.providers[id] = { mode: "proxy", protocol: "http", host: "", port: "", username: "", password: "", hostsText: "", tlsSkipVerify: false }; }); setNewProviderId(""); },
						}, t("providersAdd"))));
			}

			if (!draft && unreachable) {
				return h("div", { style: S.page }, h("style", { key: "npx-styles", "data-plugin-css": "", "data-dsh-proxy-css": "" }, css + selectCss), renderHeader(), h("div", { style: S.error, role: "alert" }, t("statusUnavailable")));
			}
			if (!draft) return h("div", { style: S.page }, h("style", { key: "npx-styles", "data-plugin-css": "", "data-dsh-proxy-css": "" }, css + selectCss), renderHeader(), h("div", { style: S.hint }, t("statusLoading")));

			return h("div", { style: S.page },
				h("style", { key: "npx-styles", "data-plugin-css": "", "data-dsh-proxy-css": "" }, css + selectCss),
				renderHeader(),
				h("div", { style: S.tabBar, role: "tablist", onKeyDown: function (e) {
					var order = ["proxy", "log", "charts"];
					var i = order.indexOf(tab); var next = null;
					if (e.key === "ArrowRight" || e.key === "ArrowDown") next = order[(i + 1) % order.length];
					else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = order[(i - 1 + order.length) % order.length];
					else if (e.key === "Home") next = order[0];
					else if (e.key === "End") next = order[order.length - 1];
					if (next) { e.preventDefault(); setTab(next); var el = document.getElementById("npx-tab-" + next); if (el && el.focus) el.focus(); }
				}, children: ["proxy", "log", "charts"].map(function (id) {
					var label = id === "proxy" ? t("tabProxy") : id === "log" ? t("tabLog") : t("tabCharts");
					var on = tab === id;
					return h("button", { key: id, type: "button", role: "tab", id: "npx-tab-" + id, "aria-selected": on, tabIndex: on ? 0 : -1, className: "npx-tab", style: on ? Object.assign({}, S.tab, S.tabOn) : S.tab, onClick: function () { setTab(id); } }, label);
				}) }),
				tab === "log" ? h(LogPanel, { t: t }) : tab === "charts" ? h(ChartPanel, { t: t }) : h(React.Fragment, null,
					renderGlobal(draft),
					renderProviders(draft),
					h("div", { style: S.actions },
						h("button", { type: "button", style: S.primary, disabled: disabled || !dirty || validateDraft(draft).length > 0, onClick: save }, saving ? t("saving") : t("save")),
						h("button", { type: "button", style: S.secondary, disabled: !dirty || saving, onClick: discard }, t("discard")),
						h("button", { type: "button", style: S.secondary, disabled: disabled, onClick: function () { load(true); } }, t("reload")),
						h("button", { type: "button", style: S.secondary, disabled: disabled || probe.running, onClick: testNow }, probe.running ? t("testing") : t("test")),
						dirty ? h("span", { style: S.hint }, t("unsaved")) : null,
						message ? h("span", { style: message.kind === "ok" ? S.ok : S.error, role: message.kind === "ok" ? "status" : "alert" }, message.text) : null),
					probe.res ? h(ProbeResult, { t: t, res: probe.res }) : null,
					harnessInfo && harnessInfo.mode && harnessInfo.mode !== "installed" && draft.mode !== "off" ? h("div", { style: S.hint }, harnessInfo.mode === "unsupported-socks" ? t("harnessSocks") : harnessInfo.mode === "unavailable" ? t("harnessUnavailable") : t("harnessError")) : null,
					h(AccentPicker, { label: t("accent"), names: { orange: t("accentOrange"), blue: t("accentBlue"), black: t("accentBlack") } })));
		}

		var inject = ["slots", "locale"];

		function apply(ctx) {
			var t = ctx.locale.bind(NS);
			ctx.effect(function () { return ctx.locale.register(NS, { zh: zh, en: en }); }, "dsh-proxy: section dictionaries");
			ctx.effect(function () { return installAccent(); }, "dsh-proxy: accent");
			ctx.effect(function () { return registerNavIcon(zh.nav, en.nav); }, "dsh-proxy: settings nav icon");
			ctx.slots.inject("settings.section", function () {
				return ctx.slots.register({
					name: "settings.section",
					id: "dsh-proxy",
					order: 60,
					label: function () { return t("nav"); },
					locale: NS,
					inject: function () { return { t: t }; },
				}, NetProxySection);
			});
		}

		exports.apply = apply;
		exports.inject = inject;
		exports.charts = charts; // 纯函数聚合，供单测（tests/chart-agg.test.mjs）
		return module.exports;
	},
});
