self.CADENCE_CSS = `
:host{all:initial}
*{box-sizing:border-box;margin:0}
.root{position:fixed;inset:0;z-index:2147483647;display:none;overflow:hidden;color:#fff;background:#0a0a0c;
  font-family:"SF Pro Display","Segoe UI Variable Display","Helvetica Neue",Inter,system-ui,sans-serif;
  --blur:60px;--lyric:1;--accent:255,255,255;
  -webkit-font-smoothing:antialiased;user-select:none}
.root.open{display:block}
.root.hide-ui{cursor:none}
button,select,input{font:inherit;color:inherit}
button:focus-visible,.bar:focus-visible,select:focus-visible,input:focus-visible,.qi:focus-visible{outline:2px solid #fff;outline-offset:3px}
canvas.bg{position:absolute;inset:0;width:100%;height:100%;display:block}
.artbg{position:absolute;inset:-25%;background-size:cover;background-position:center;
  filter:blur(var(--blur)) saturate(1.6);opacity:.38;transition:opacity 1.2s;animation:kb 90s ease-in-out infinite alternate;will-change:transform}
.bg-art .artbg,.nogl .artbg{opacity:.9}
.bg-aurora .artbg{opacity:.14}
.bg-solid .artbg,.bg-oled .artbg{opacity:0}
.root.bg-oled{background:#000}
.bg-oled .scrim{background:none}
.calm .artbg{animation:none}
@keyframes kb{from{transform:scale(1) rotate(0)}to{transform:scale(1.2) rotate(10deg)}}
.scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.06),rgba(0,0,0,.28))}

/* layout: artwork + info + controls on the left, lyrics on the right */
.stage{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);grid-template-rows:minmax(0,1fr);
  column-gap:7vmin;padding:6vmin 8vmin;align-items:stretch;
  transition:grid-template-columns .48s cubic-bezier(.22,1,.36,1),column-gap .48s cubic-bezier(.22,1,.36,1)}
.left{display:grid;grid-template-columns:minmax(0,1fr);place-items:center;min-width:0;min-height:0}
.lc{width:min(100%,calc(100vh - 42vmin));display:flex;flex-direction:column;gap:2vmin;perspective:1400px}
.tilt{will-change:transform;transform:translate3d(0,0,0);backface-visibility:hidden}
.art{position:relative;aspect-ratio:1;border-radius:1.6vmin;background:rgba(255,255,255,.08);
  box-shadow:0 3.5vmin 8vmin -2vmin rgba(0,0,0,.5),0 0 10vmin var(--glow,transparent);
  transform:translateZ(0);backface-visibility:hidden;contain:layout style;
  transition:transform .48s cubic-bezier(.22,1,.36,1),box-shadow .9s ease,border-radius .4s ease}
.paused .art{transform:scale(.9) translateZ(0)}
.art-disc{position:relative;width:100%;height:100%;border-radius:inherit}
.cover-vinyl .art{border-radius:50%}
.cover-vinyl .art-disc{animation:spin 16s linear infinite;will-change:transform}
.paused.cover-vinyl .art-disc,.calm.cover-vinyl .art-disc{animation-play-state:paused}
.cover-vinyl .art::before{content:"";position:absolute;top:50%;left:50%;width:16%;height:16%;transform:translate(-50%,-50%);border-radius:50%;
  background:radial-gradient(circle,#08080b 38%,rgba(255,255,255,.26) 41%,#18181d 65%,transparent 68%);z-index:2;pointer-events:none}
.cover-vinyl .art::after{content:"";position:absolute;inset:0;border-radius:50%;pointer-events:none;z-index:1;
  background:repeating-radial-gradient(circle,transparent 0 4px,rgba(255,255,255,.03) 4px 5px),
    conic-gradient(from 40deg,transparent 0 18%,rgba(255,255,255,.1) 28%,transparent 38% 70%,rgba(255,255,255,.07) 80%,transparent 92%)}
@keyframes spin{to{transform:rotate(360deg)}}
.art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block;transition:opacity .28s ease}
.art img.art-hi{opacity:0}
.art img.art-hi.on{opacity:1}
.art.out img{opacity:0}
.art.swap{animation:artIn .42s cubic-bezier(.22,1,.36,1) both}
.art.noart img{display:none}
.art-ph{position:absolute;inset:0;display:none;place-items:center;color:rgba(255,255,255,.35)}
.art-ph svg{width:34%;height:34%;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.art.noart .art-ph{display:grid}
@keyframes artIn{from{opacity:.55;transform:scale(.95) translateZ(0)}to{opacity:1;transform:translateZ(0)}}
.viz{display:none;width:100%;height:30px;pointer-events:none;opacity:.9}
.viz.on{display:block}

.meta{display:flex;flex-direction:column;gap:.25vmin;min-width:0}
.meta.swap .in{animation:txtIn .7s ease both}
@keyframes txtIn{from{opacity:0;transform:translateY(1.4vmin)}to{opacity:1;transform:none}}
.mq{overflow:hidden;white-space:nowrap}
.mq .in{display:inline-block}
.mq.run .in{animation:mq var(--dur,10s) ease-in-out 1.5s infinite alternate}
.calm .mq.run .in{animation:none}
@keyframes mq{to{transform:translateX(var(--dist))}}
.title{font-size:clamp(18px,3.1vmin,42px);font-weight:700;letter-spacing:-.015em;line-height:1.2}
.artist{font-size:clamp(16px,2.55vmin,34px);font-weight:500;opacity:.68;line-height:1.28}
.album{font-size:clamp(12px,1.8vmin,22px);font-weight:500;opacity:.46;line-height:1.3}
.mq.al:empty,.mq.al.empty-al{display:none}

.controls{display:flex;flex-direction:column;gap:1vmin;transition:opacity .5s}
.seek{display:flex;align-items:center;gap:1.6vmin}
.bar{flex:1;height:3vmin;min-height:22px;position:relative;cursor:pointer;display:flex;align-items:center;touch-action:none}
.bar::before,.fill{content:"";position:absolute;left:0;right:0;height:.55vmin;min-height:4px;border-radius:9px;transition:height .18s}
.bar::before{background:rgba(255,255,255,.28)}
.fill{background:rgba(255,255,255,.94);transform-origin:left;transform:scaleX(0);will-change:transform}
.thumb-track{position:absolute;inset:0;pointer-events:none;transform:translate3d(0,0,0);will-change:transform}
.bar .thumb{position:absolute;left:0;top:50%;width:1.4vmin;height:1.4vmin;min-width:11px;min-height:11px;border-radius:50%;background:#fff;
  box-shadow:0 2px 8px rgba(0,0,0,.45);transform:translate(-50%,-50%) scale(0);transition:transform .16s cubic-bezier(.22,1,.36,1)}
.bar:hover::before,.bar:hover .fill,.bar.drag::before,.bar.drag .fill{height:1vmin;min-height:7px}
.bar:hover .thumb,.bar.drag .thumb{transform:translate(-50%,-50%) scale(1)}
.seek-tip{position:absolute;bottom:100%;left:0;transform:translate(-50%,-4px);padding:3px 8px;border-radius:6px;
  background:rgba(16,16,20,.88);backdrop-filter:blur(10px);font-size:12px;font-variant-numeric:tabular-nums;
  opacity:0;pointer-events:none;transition:opacity .12s;white-space:nowrap}
.bar:hover .seek-tip.on,.bar.drag .seek-tip.on{opacity:1}
.seek span{flex:none;min-width:3.2em;font-size:clamp(12px,1.7vmin,18px);font-variant-numeric:tabular-nums;color:rgba(255,255,255,.64)}
.seek .rem{text-align:right}

.btns{display:flex;justify-content:center;align-items:center;gap:clamp(4px,2.8vmin,28px)}
.btns button{position:relative;background:none;border:0;cursor:pointer;width:6.6vmin;height:6.6vmin;min-width:42px;min-height:42px;border-radius:50%;
  display:grid;place-items:center;opacity:.92;transition:transform .18s cubic-bezier(.3,1.4,.5,1),opacity .2s,color .2s}
.btns button:hover{opacity:1;transform:scale(1.1)}
.btns button:active{transform:scale(.9)}
.btns .pp{width:8.6vmin;height:8.6vmin;min-width:56px;min-height:56px}
.btns button.sub{width:4.8vmin;height:4.8vmin;min-width:34px;min-height:34px;opacity:.62}
.btns button.sub:hover{opacity:.95}
.btns button.sub.on{opacity:1;color:rgb(var(--accent))}
.btns button.sub.on::after{content:"";position:absolute;bottom:5px;width:4px;height:4px;border-radius:50%;background:currentColor}
.btns [data-act="repeat"] .r1{position:absolute;font-size:9px;font-weight:800;line-height:1;top:52%;left:50%;transform:translate(-50%,-50%);display:none}
.btns [data-act="repeat"].one .r1{display:block}
.btns svg{width:42%;height:42%;fill:currentColor;stroke:currentColor;stroke-width:1.4;stroke-linejoin:round}
.btns .pp svg{width:54%;height:54%}
.btns button.sub svg{width:46%;height:46%;fill:none;stroke-width:2;stroke-linecap:round}

.right{position:relative;min-width:0;min-height:0;overflow:hidden;display:flex;flex-direction:column;transition:opacity .6s}
.lyrics{position:relative;flex:1;min-height:0;overflow:hidden;contain:layout style;
  -webkit-mask-image:linear-gradient(transparent,#000 12%,#000 84%,transparent);mask-image:linear-gradient(transparent,#000 12%,#000 84%,transparent)}
.lines{position:absolute;left:0;right:0;top:0;will-change:transform;transform:translate3d(0,0,0);transition:transform .52s cubic-bezier(.22,1,.36,1)}
.calm .lines,.lyrics.scrolling .lines{transition:transform .18s ease-out}
.line{padding:1.2vmin 2vmin 1.2vmin 0;font-family:var(--lf,inherit);font-size:calc(var(--lyric)*var(--fs,1)*clamp(24px,4.8vmin,68px));font-weight:var(--lw,800);line-height:var(--ll,1.18);
  letter-spacing:var(--ls,-.025em);text-transform:var(--lt,none);opacity:.35;transform:scale(.93);transform-origin:left center;cursor:pointer;
  transition:opacity .38s,transform .38s cubic-bezier(.22,1,.36,1),filter .35s,text-shadow .35s}
.line.cur{transform:scale(1);text-shadow:0 0 28px rgba(var(--accent),.25)}
.line .lsub{display:block;font-family:"SF Pro Display","Segoe UI Variable Display",system-ui,sans-serif;font-size:.48em;font-weight:500;
  line-height:1.35;letter-spacing:0;text-transform:none;opacity:.7;margin-top:.22em}
.lyrics:hover .line,.lyrics.scrolling .line{filter:none!important}
.line .w{opacity:.48;transition:opacity .16s linear,text-shadow .16s linear}
.line .w.sung{opacity:1}
.line .w.wcur{opacity:1;text-shadow:0 0 18px rgba(255,255,255,.45)}
.line.interlude{display:flex;gap:1.1vmin;align-items:center;padding:1.6vmin 0}
.line.interlude i{width:1.6vmin;height:1.6vmin;border-radius:50%;background:#fff;opacity:.35;animation:dot 1.8s ease-in-out infinite}
.line.interlude i:nth-child(2){animation-delay:.3s}
.line.interlude i:nth-child(3){animation-delay:.6s}
.line.interlude.cur i{opacity:.9}
.calm .line.interlude i{animation:none}

.dots{display:flex;gap:1.2vmin;padding:1.2vmin 0 3vmin;opacity:0;transition:opacity .5s}
.dots.on{opacity:1}
.dots i{width:2.2vmin;height:2.2vmin;border-radius:50%;background:#fff;opacity:.3;animation:dot 1.8s ease-in-out infinite}
.dots i:nth-child(2){animation-delay:.3s}
.dots i:nth-child(3){animation-delay:.6s}
@keyframes dot{0%,100%{opacity:.3;transform:scale(.85)}50%{opacity:.95;transform:scale(1)}}
.calm .dots i{animation:none}
.lyrics.plain{overflow-y:auto;user-select:text;scrollbar-width:none;overscroll-behavior:contain;touch-action:pan-y;pointer-events:auto}
.lyrics.plain .lines{position:static;transform:none!important;padding:8vmin 0 18vmin}
.lyrics.plain .line{opacity:.92!important;filter:none!important;transform:none!important;cursor:default;font-family:var(--lf,inherit);font-size:calc(var(--lyric)*var(--fs,1)*clamp(18px,2.9vmin,42px));font-weight:var(--lw,700);padding:.6vmin 0}
.empty{position:absolute;inset:0;display:none;flex-direction:column;align-items:flex-start;justify-content:center;gap:14px;
  font-size:clamp(18px,2.8vmin,34px);font-weight:600;color:rgba(255,255,255,.72)}
.empty .empty-btn{background:rgba(255,255,255,.16);border:0;border-radius:999px;padding:9px 18px;font-size:14px;font-weight:600;cursor:pointer;
  backdrop-filter:blur(12px);transition:background .2s}
.empty .empty-btn:hover{background:rgba(255,255,255,.28)}
.lyrics.none .empty{display:flex}
.lyrics.none .lines{display:none}

.lyr-sync-pill{position:absolute;bottom:2.2vmin;left:50%;transform:translateX(-50%) translateY(10px);z-index:2;
  background:rgba(24,24,28,.82);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:8px 16px;
  font-size:13px;font-weight:600;cursor:pointer;backdrop-filter:blur(16px);opacity:0;pointer-events:none;transition:opacity .25s,transform .25s}
.lyr-sync-pill.show{opacity:1;pointer-events:auto;transform:translateX(-50%) translateY(0)}
.lyr-sync-pill:hover{background:rgba(255,255,255,.92);color:#111}

.topbar,.topleft{position:absolute;top:2.4vmin;display:flex;gap:.8vmin;z-index:3;transition:opacity .5s}
.topbar{right:2.6vmin}
.topleft{left:2.6vmin}
.topbar button,.topleft button{width:5.2vmin;height:5.2vmin;min-width:38px;min-height:38px;border:0;border-radius:50%;background:rgba(255,255,255,.14);
  cursor:pointer;display:grid;place-items:center;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);transition:background .16s,transform .14s cubic-bezier(.22,1,.36,1)}
.topbar button:hover,.topleft button:hover{background:rgba(255,255,255,.26)}
.topbar button:active,.topleft button:active{transform:scale(.9)}
.topbar button.on{background:rgba(255,255,255,.92);color:#111}
.topbar svg,.topleft svg{width:52%;height:52%;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.hide-ui .topbar,.hide-ui .topleft,.hide-ui .controls{opacity:0;pointer-events:none}
/* no lyrics: keep the timeline and controls visible */
.nolyrics .controls{opacity:1!important;pointer-events:auto!important}

.panel{position:absolute;top:10vmin;right:2.6vmin;width:min(340px,90vw);max-height:78vh;overflow-y:auto;padding:18px;border-radius:18px;
  background:rgba(24,24,28,.86);border:1px solid rgba(255,255,255,.1);
  backdrop-filter:blur(30px);-webkit-backdrop-filter:blur(30px);display:flex;flex-direction:column;gap:12px;font-size:14px;z-index:4;
  opacity:0;visibility:hidden;pointer-events:none;transform:translateY(-8px) scale(.97);
  transition:opacity .18s ease,transform .2s cubic-bezier(.22,1,.36,1),visibility .18s}
.panel.show{opacity:1;visibility:visible;pointer-events:auto;transform:none}
.panel label{display:flex;justify-content:space-between;align-items:center;gap:12px}
.panel select{background:rgba(255,255,255,.12);border:0;border-radius:8px;padding:6px 8px;max-width:160px}
.panel option{color:#111}
.panel input[type=range]{width:146px;accent-color:#fff}
.panel-foot{display:flex;justify-content:space-between;align-items:center;padding-top:8px;border-top:1px solid rgba(255,255,255,.12);font-size:12px;color:rgba(255,255,255,.65)}
.panel-foot button{background:rgba(255,255,255,.12);border:0;border-radius:999px;padding:6px 11px;font-size:12px;font-weight:600;cursor:pointer;color:#fff;text-decoration:none}
.panel-foot button:hover{background:rgba(255,255,255,.24)}

.idle{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:5vmin;
  font-size:clamp(16px,2.6vmin,28px);color:rgba(255,255,255,.85)}
.nothing .idle{display:flex}
.nothing .stage{display:none}
.logo{position:relative;width:18vmin;height:18vmin;display:grid;place-items:center}
.logo i{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(255,255,255,.7);animation:ring 4s ease-out infinite}
.logo i:nth-child(2){animation-delay:1.3s}
.logo i:nth-child(3){animation-delay:2.6s}
.logo .star{position:relative;width:54%;height:54%;fill:#fff;filter:drop-shadow(0 0 18px rgba(255,255,255,.35))}
@keyframes ring{from{transform:scale(.3);opacity:.9}to{transform:scale(1.4);opacity:0}}
.calm .logo i{animation:none;opacity:.35}

/* modes */
.mode-lyrics .stage{grid-template-columns:minmax(0,.7fr) minmax(0,1.5fr)}
.mode-lyrics .line{font-size:calc(var(--lyric)*var(--fs,1)*clamp(28px,6vmin,88px))}
.nolyrics .stage,.mode-cover .stage{grid-template-columns:minmax(0,1fr) 0fr;column-gap:0}
.nolyrics .right,.mode-cover .right{opacity:0;pointer-events:none}
.mode-cover .right{display:none}
@media (max-aspect-ratio:1/1){
  .stage,.nolyrics .stage,.mode-cover .stage,.mode-lyrics .stage{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr);column-gap:0;row-gap:3vmin;padding:8vmin 6vmin 5vmin}
  .nolyrics .stage,.mode-cover .stage{grid-template-rows:minmax(0,1fr)}
  .lc{width:min(100%,34vh)}
  .mode-lyrics .lc{width:min(100%,22vh)}
  .nolyrics .right{display:none}
}
@media (min-aspect-ratio:21/9){.stage{padding:7vmin 14vw}}

/* like / dislike / save / Up Next / Playlists / volume row */
.acts{display:flex;justify-content:center;align-items:center;gap:2.2vmin;margin-top:.4vmin}
.acts button{background:none;border:0;cursor:pointer;width:5.2vmin;height:5.2vmin;min-width:38px;min-height:38px;border-radius:50%;display:grid;place-items:center;
  color:rgba(255,255,255,.78);transition:transform .18s cubic-bezier(.3,1.4,.5,1),color .2s,background .2s}
.acts button:hover{color:#fff;background:rgba(255,255,255,.14);transform:scale(1.08)}
.acts button:active{transform:scale(.9)}
.acts button.on{color:#fff;background:rgba(255,255,255,.2)}
.acts svg{width:50%;height:50%;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.acts [data-act="like"].on svg,.acts [data-act="dislike"].on svg{fill:currentColor}
svg.flip{transform:scaleY(-1)}
.vol{display:flex;align-items:center;gap:4px}
.vol-sl{width:0;opacity:0;pointer-events:none;accent-color:#fff;cursor:pointer;transition:width .22s ease,opacity .22s ease;margin:0}
.vol:hover .vol-sl,.vol:focus-within .vol-sl{width:76px;opacity:1;pointer-events:auto;margin-right:4px}

/* Up Next (takes the lyrics' place) */
.queue{display:none;flex:1;min-height:0;flex-direction:column;padding-top:7vmin}
.qopen .lyrics{display:none}
.qopen .queue{display:flex}
.qh{display:flex;justify-content:space-between;align-items:center;padding:0 1.4vmin 1.2vmin;font-size:clamp(20px,3.4vmin,44px);font-weight:800;letter-spacing:-.02em}
.tabs{display:flex;gap:2.6vmin}
.tab{background:none;border:0;padding:0;font:inherit;letter-spacing:inherit;color:inherit;opacity:.42;cursor:pointer;transition:opacity .2s}
.tab:hover{opacity:.75}
.tab.on{opacity:1}
.qh>button{background:rgba(255,255,255,.14);border:0;border-radius:50%;width:4.6vmin;height:4.6vmin;min-width:34px;min-height:34px;cursor:pointer;display:grid;place-items:center}
.qh>button:hover{background:rgba(255,255,255,.26)}
.qh>button svg{width:50%;height:50%;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round}
.qfilter{display:none;margin:0 1.4vmin 1.2vmin;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.14);
  background:rgba(255,255,255,.08);font-size:14px;color:#fff;outline:none}
.qfilter.show{display:block}
.qfilter::placeholder{color:rgba(255,255,255,.45)}
.ql{position:relative;flex:1;min-height:0;overflow-y:auto;scrollbar-width:none;overscroll-behavior:contain;padding-bottom:6vmin;
  scroll-behavior:smooth;will-change:scroll-position;contain:layout style;transform:translateZ(0);
  -webkit-mask-image:linear-gradient(#000 88%,transparent);mask-image:linear-gradient(#000 88%,transparent)}
.qi{display:flex;align-items:center;gap:1.8vmin;padding:1.1vmin 1.4vmin;border-radius:1.4vmin;cursor:pointer;
  content-visibility:auto;contain-intrinsic-size:0 7.5vmin;contain:layout style;
  transition:background .16s,transform .14s cubic-bezier(.22,1,.36,1)}
.qi:hover{background:rgba(255,255,255,.12)}
.qi:active{transform:scale(.98)}
.qi.cur{background:rgba(255,255,255,.2);cursor:default}
.qi img{flex:none;width:7vmin;height:7vmin;min-width:46px;min-height:46px;border-radius:.9vmin;object-fit:cover;background:rgba(255,255,255,.1);opacity:0;transition:opacity .24s ease}
.qi img.in{opacity:1}
.qt{flex:1;min-width:0}
.qt b,.qt span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.qt b{font-size:clamp(15px,2.5vmin,30px);font-weight:700;line-height:1.25}
.qt span{font-size:clamp(13px,2.1vmin,24px);opacity:.62;line-height:1.3}
.qd{flex:none;font-size:clamp(12px,1.9vmin,22px);font-variant-numeric:tabular-nums;opacity:.62;display:flex;align-items:center}
.qe{padding:2vmin 1.4vmin;font-size:clamp(15px,2.3vmin,26px);opacity:.7}
.eq{display:inline-flex;align-items:flex-end;gap:2.5px;height:14px}
.eq i{display:block;width:3px;border-radius:2px;background:#fff;height:5px;animation:eq .9s ease-in-out infinite alternate}
.eq i:nth-child(2){animation-delay:.25s;height:11px}
.eq i:nth-child(3){animation-delay:.5s;height:7px}
.paused .eq i,.calm .eq i{animation:none;height:6px}
@keyframes eq{from{height:4px}to{height:14px}}

.qsub{display:none;align-items:center;gap:1.4vmin;padding:0 1.4vmin 1.2vmin}
.sview .qsub{display:flex}
.qsub button{background:rgba(255,255,255,.14);border:0;border-radius:50%;width:4.4vmin;height:4.4vmin;min-width:34px;min-height:34px;cursor:pointer;display:grid;place-items:center}
.qsub button:hover{background:rgba(255,255,255,.26)}
.qsub svg{width:50%;height:50%;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.qsn{flex:1;min-width:0;font-size:clamp(16px,2.6vmin,30px);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.qsub .qplay{width:auto;height:auto;min-height:0;min-width:0;border-radius:999px;padding:.9vmin 2.2vmin;background:rgba(255,255,255,.92);color:#111;font-weight:700;font-size:clamp(13px,2vmin,22px)}
.qsub .qplay:hover{background:#fff}
.qi .ph{flex:none;width:7vmin;height:7vmin;min-width:46px;min-height:46px;border-radius:.9vmin;background:rgba(255,255,255,.16);display:grid;place-items:center;font-weight:800;font-size:clamp(16px,2.8vmin,32px);opacity:.85}

/* Modals: Save to playlist, Lyrics search & timing, Keyboard shortcuts */
.modal{position:absolute;inset:0;display:grid;place-items:center;background:rgba(0,0,0,.48);z-index:6;
  opacity:0;visibility:hidden;pointer-events:none;transition:opacity .18s ease,visibility .18s}
.modal.show{opacity:1;visibility:visible;pointer-events:auto}
.mbox{width:min(480px,92vw);max-height:78vh;display:flex;flex-direction:column;gap:12px;padding:20px;border-radius:20px;
  background:rgba(24,24,28,.92);border:1px solid rgba(255,255,255,.12);
  backdrop-filter:blur(30px);-webkit-backdrop-filter:blur(30px);box-shadow:0 20px 60px rgba(0,0,0,.55);
  transform:translateY(10px) scale(.96);transition:transform .2s cubic-bezier(.22,1,.36,1)}
.modal.show .mbox{transform:none}
.mh{display:flex;justify-content:space-between;align-items:center;font-size:18px;font-weight:700}
.mh button{background:rgba(255,255,255,.12);border:0;border-radius:50%;width:34px;height:34px;cursor:pointer;display:grid;place-items:center;transition:background .15s,transform .14s}
.mh button:hover{background:rgba(255,255,255,.24)}
.mh button:active{transform:scale(.9)}
.mh svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round}
.plm{display:none;font-size:14px;line-height:1.5;color:rgba(255,255,255,.8)}
.plnat{margin-top:10px;background:rgba(255,255,255,.92);color:#111;border:0;border-radius:999px;padding:8px 14px;font-weight:600;cursor:pointer}
.pll,.lml{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:3px;scrollbar-width:thin}
.pli,.lmi{display:flex;justify-content:space-between;align-items:center;gap:12px;text-align:left;background:none;border:0;border-radius:12px;padding:10px 12px;font-size:14px;cursor:pointer;width:100%;
  transition:background .14s,transform .12s cubic-bezier(.22,1,.36,1)}
.pli:hover,.lmi:hover{background:rgba(255,255,255,.12)}
.pli:active,.lmi:active{transform:scale(.98)}
.pli span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pli i{flex:none;width:22px;height:22px;opacity:0}
.pli.on i{opacity:1}
.pli svg{width:100%;height:100%;fill:none;stroke:#7dffb0;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.hide-ui .modal{cursor:default}

.lm-sync{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.07);font-size:13px}
.lm-btns{display:flex;align-items:center;gap:6px}
.lm-btns button,.lm-form button,.lm-retry{background:rgba(255,255,255,.14);border:0;border-radius:8px;padding:6px 10px;font-size:13px;font-weight:600;cursor:pointer}
.lm-btns button:hover,.lm-form button:hover,.lm-retry:hover{background:rgba(255,255,255,.26)}
.lm-val{min-width:56px;text-align:center;font-variant-numeric:tabular-nums;background:rgba(255,255,255,.08)!important}
.lm-form{display:flex;gap:8px}
.lm-form input{flex:1;min-width:0;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:8px 12px;font-size:14px;outline:none}
.lm-meta{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:rgba(255,255,255,.65)}
.lmi-info{flex:1;min-width:0}
.lmi-info b,.lmi-info span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lmi-info span{font-size:12px;opacity:.62;margin-top:2px}
.lmi-tag{flex:none;font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;background:rgba(255,255,255,.12)}
.lmi-tag.sync{background:rgba(125,255,176,.18);color:#7dffb0}

.km-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px 16px;font-size:13px;overflow-y:auto}
.km-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:4px 0}
.km-row kbd{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.18);border-radius:6px;padding:2px 7px;font-family:inherit;font-size:12px;font-weight:600;white-space:nowrap}
@media (max-width:520px){.km-grid{grid-template-columns:1fr}}

/* Up Next shows in every mode */
.qopen .stage{grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);column-gap:7vmin}
.qopen .right{display:flex;opacity:1;pointer-events:auto}
@media (max-aspect-ratio:1/1){
  .qopen .stage{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr);column-gap:0;row-gap:3vmin}
  .qopen .lc{width:min(100%,22vh)}
  .qopen .right{display:flex}
  .queue{padding-top:0}
}
`;
