import { useState, useRef, useCallback } from "react";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const MOODS = [
  { id: "happy",    emoji: "😊", label: "Happy",    color: "#F59E0B" },
  { id: "calm",     emoji: "😌", label: "Calm",     color: "#10B981" },
  { id: "focused",  emoji: "🎯", label: "Focused",  color: "#6366F1" },
  { id: "sad",      emoji: "😔", label: "Sad",      color: "#60A5FA" },
  { id: "anxious",  emoji: "😰", label: "Anxious",  color: "#F97316" },
  { id: "excited",  emoji: "🤩", label: "Excited",  color: "#EC4899" },
  { id: "tired",    emoji: "😴", label: "Tired",    color: "#8B5CF6" },
  { id: "grateful", emoji: "🙏", label: "Grateful", color: "#14B8A6" },
];

const CATEGORIES = ["Personal", "Work", "Ideas", "Journal", "Travel", "Health", "Learning", "Other"];
const CATEGORY_COLORS = {
  Personal: "#F43F5E", Work: "#6366F1", Ideas: "#F59E0B",
  Journal: "#10B981",  Travel: "#0EA5E9", Health: "#EC4899",
  Learning: "#8B5CF6", Other: "#6B7280",
};

const WALLPAPERS = [
  { id:"none",       name:"Default",         preview:"",  bg:"", dark:false },
  { id:"aurora",     name:"Aurora",          preview:"linear-gradient(135deg,#1a1a2e,#16213e,#0f3460,#533483)",   bg:"linear-gradient(135deg,#1a1a2e 0%,#16213e 30%,#0f3460 60%,#533483 100%)",  dark:true  },
  { id:"rose",       name:"Rose Garden",     preview:"linear-gradient(135deg,#ffecd2,#fcb69f,#ff9a9e)",           bg:"linear-gradient(135deg,#ffecd2 0%,#fcb69f 50%,#ff9a9e 100%)",             dark:false },
  { id:"midnight",   name:"Midnight",        preview:"linear-gradient(135deg,#0f0c29,#302b63,#24243e)",           bg:"linear-gradient(135deg,#0f0c29 0%,#302b63 50%,#24243e 100%)",             dark:true  },
  { id:"golden",     name:"Golden Hour",     preview:"linear-gradient(135deg,#f7971e,#ffd200,#ff6b6b)",           bg:"linear-gradient(135deg,#f7971e 0%,#ffd200 40%,#ff6b6b 100%)",             dark:false },
  { id:"ocean",      name:"Ocean Breeze",    preview:"linear-gradient(135deg,#2193b0,#6dd5ed,#a8edea)",           bg:"linear-gradient(135deg,#2193b0 0%,#6dd5ed 50%,#a8edea 100%)",             dark:false },
  { id:"forest",     name:"Forest",          preview:"linear-gradient(135deg,#134e5e,#1a6b3c,#71b280)",           bg:"linear-gradient(135deg,#134e5e 0%,#1a6b3c 50%,#71b280 100%)",             dark:true  },
  { id:"lavender",   name:"Lavender Fields", preview:"linear-gradient(135deg,#e8d5f5,#c9b8f0,#a78bda)",           bg:"linear-gradient(135deg,#e8d5f5 0%,#c9b8f0 40%,#a78bda 100%)",             dark:false },
  { id:"sunset",     name:"Sunset",          preview:"linear-gradient(135deg,#fc466b,#d45e2a,#3f5efb)",           bg:"linear-gradient(135deg,#fc466b 0%,#d45e2a 40%,#3f5efb 100%)",             dark:true  },
  { id:"cotton",     name:"Cotton Candy",    preview:"linear-gradient(135deg,#fbc2eb,#a6c1ee,#c2f0fc)",           bg:"linear-gradient(135deg,#fbc2eb 0%,#a6c1ee 50%,#c2f0fc 100%)",             dark:false },
  { id:"emerald",    name:"Emerald",         preview:"linear-gradient(135deg,#093028,#237a57,#3aa06e)",           bg:"linear-gradient(135deg,#093028 0%,#237a57 60%,#3aa06e 100%)",             dark:true  },
  { id:"peach",      name:"Peach Blossom",   preview:"linear-gradient(135deg,#fff1eb,#ffd6c0,#ffb5a7)",           bg:"linear-gradient(135deg,#fff1eb 0%,#ffd6c0 50%,#ffb5a7 100%)",             dark:false },
  { id:"starry",     name:"Starry Night",    preview:"radial-gradient(ellipse at 20% 50%,#2d1b69,#11043a,#000010)", bg:"radial-gradient(ellipse at 20% 50%,#2d1b69 0%,#11043a 50%,#000010 100%)", dark:true  },
  { id:"blush",      name:"Blush",           preview:"linear-gradient(135deg,#fde8e8,#f9c6c6,#f5a7c7)",           bg:"linear-gradient(135deg,#fde8e8 0%,#f9c6c6 40%,#f5a7c7 100%)",             dark:false },
  { id:"slate",      name:"Slate Sky",       preview:"linear-gradient(135deg,#1e3a5f,#2d5986,#4a90c4)",           bg:"linear-gradient(135deg,#1e3a5f 0%,#2d5986 40%,#4a90c4 100%)",             dark:true  },
  { id:"mint",       name:"Mint Breeze",     preview:"linear-gradient(135deg,#d4fc79,#96e6a1,#74d7c4)",           bg:"linear-gradient(135deg,#d4fc79 0%,#96e6a1 50%,#74d7c4 100%)",             dark:false },
  { id:"galaxy",     name:"Galaxy",          preview:"radial-gradient(ellipse at top,#1b2735,#090a0f)",           bg:"radial-gradient(ellipse at top,#1b2735 0%,#090a0f 100%)",                 dark:true  },
  { id:"mauve",      name:"Mauve Dream",     preview:"linear-gradient(135deg,#2d1f3d,#6b3fa0,#c084fc)",           bg:"linear-gradient(135deg,#2d1f3d 0%,#6b3fa0 50%,#c084fc 100%)",             dark:true  },
];

function fmtDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
function uid() { return Math.random().toString(36).slice(2) + Date.now().toString(36); }

// ─── SAMPLE DATA ──────────────────────────────────────────────────────────────

const SAMPLE_ITEMS = [];

// ─── ROOT APP ─────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage]             = useState("home");
  const [items, setItems]           = useState(SAMPLE_ITEMS);
  const [search, setSearch]         = useState("");
  const [filterCat, setFilterCat]   = useState("All");
  const [filterMood, setFilterMood] = useState("All");
  const [filterType, setFilterType] = useState("all"); // "all" | "note" | "checklist"
  const [sortBy, setSortBy]         = useState("updated");
  const [darkMode, setDarkMode]     = useState(false);
  const [wallpaper, setWallpaper]   = useState("none");
  const [showWallpaper, setShowWallpaper] = useState(false);
  const [editing, setEditing]       = useState(null);   // item being edited
  const [creating, setCreating]     = useState(null);   // "note" | "checklist"
  const [viewing, setViewing]       = useState(null);   // id of item being viewed

  const T = buildTheme(darkMode);

  /* ── Navigation ── */
  const goCreate  = (type) => { setCreating(type); setEditing(null); setPage("editor"); };
  const goEdit    = (item) => { setEditing(item);  setCreating(null); setPage("editor"); };
  const goView    = (item) => { setViewing(item.id); setPage("view"); };
  const goHome    = ()     => setPage("home");

  /* ── Mutations ── */
  const save = (data) => {
    if (editing) setItems(prev => prev.map(n => n.id === data.id ? data : n));
    else         setItems(prev => [data, ...prev]);
    goHome();
  };

  const remove = (id) => { setItems(prev => prev.filter(n => n.id !== id)); goHome(); };

  const togglePin = (id) => setItems(prev => prev.map(n => n.id === id ? { ...n, pinned: !n.pinned } : n));

  const tickItem = (itemId, checkId) => {
    setItems(prev => prev.map(n => {
      if (n.id !== itemId) return n;
      return { ...n, updatedAt: new Date().toISOString(), checklist: n.checklist.map(c => c.id === checkId ? { ...c, done: !c.done } : c) };
    }));
  };

  /* ── Filtered list ── */
  const visible = items
    .filter(n => {
      const q = search.toLowerCase();
      if (!q) return true;
      return n.title.toLowerCase().includes(q)
        || (n.content || "").toLowerCase().includes(q)
        || (n.tags || []).some(t => t.toLowerCase().includes(q))
        || (n.checklist || []).some(c => c.text.toLowerCase().includes(q));
    })
    .filter(n => filterCat  === "All" || n.category === filterCat)
    .filter(n => filterMood === "All" || n.mood     === filterMood)
    .filter(n => filterType === "all" || n.type     === filterType)
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return b.pinned ? 1 : -1;
      if (sortBy === "updated") return new Date(b.updatedAt) - new Date(a.updatedAt);
      if (sortBy === "created") return new Date(b.createdAt) - new Date(a.createdAt);
      return a.title.localeCompare(b.title);
    });

  const liveItem = viewing ? items.find(n => n.id === viewing) : null;
  const editorType = editing ? editing.type : creating;
  const activeWp = WALLPAPERS.find(w => w.id === wallpaper) || WALLPAPERS[0];
  const hasWallpaper = wallpaper !== "none";

  return (
    <div style={{ minHeight:"100vh", background: hasWallpaper ? activeWp.bg : T.bg, backgroundAttachment:"fixed", fontFamily:"'Georgia',serif", color:T.text, transition:"background 0.5s,color 0.3s", position:"relative" }}>
      <GlobalStyles T={T} darkMode={darkMode} hasWallpaper={hasWallpaper} />

      {page === "home" && (
        <HomePage
          items={visible} allItems={items}
          search={search} setSearch={setSearch}
          filterCat={filterCat} setFilterCat={setFilterCat}
          filterMood={filterMood} setFilterMood={setFilterMood}
          filterType={filterType} setFilterType={setFilterType}
          sortBy={sortBy} setSortBy={setSortBy}
          onCreateNote={() => goCreate("note")}
          onCreateChecklist={() => goCreate("checklist")}
          onEdit={goEdit} onView={goView}
          onDelete={id => setItems(p => p.filter(n => n.id !== id))}
          onPin={togglePin}
          onOpenWallpaper={() => setShowWallpaper(true)}
          T={T} darkMode={darkMode} setDarkMode={setDarkMode}
          hasWallpaper={hasWallpaper}
        />
      )}

      {page === "editor" && (
        <EditorPage
          item={editing} type={editorType}
          onSave={save} onCancel={goHome}
          T={T}
        />
      )}

      {page === "view" && liveItem && (
        <ViewPage
          item={liveItem}
          onBack={goHome} onEdit={goEdit}
          onDelete={remove} onPin={togglePin}
          onTick={tickItem}
          T={T}
        />
      )}

      {showWallpaper && (
        <WallpaperPicker
          current={wallpaper}
          onSelect={(id) => { setWallpaper(id); }}
          onClose={() => setShowWallpaper(false)}
          T={T}
        />
      )}
    </div>
  );
}

// ─── THEME ────────────────────────────────────────────────────────────────────

function buildTheme(dark) {
  return {
    bg:           dark ? "#0F0F13"  : "#F8F7F4",
    surface:      dark ? "#1A1A23"  : "#FFFFFF",
    surfaceAlt:   dark ? "#22222E"  : "#F2F1EE",
    border:       dark ? "#2E2E3E"  : "#E8E6E1",
    text:         dark ? "#F0EEE8"  : "#1C1917",
    muted:        dark ? "#7A7880"  : "#78716C",
    accent:       "#7C5CBF",
    accentLight:  dark ? "#2D2340"  : "#EDE9F8",
    green:        dark ? "#1a2e1a"  : "#F0FDF4",
    greenBorder:  dark ? "#2d5e2d"  : "#BBF7D0",
    noteAccent:   "#7C5CBF",   // purple
    listAccent:   "#0EA5E9",   // sky blue
  };
}

function GlobalStyles({ T, darkMode, hasWallpaper }) {
  const cardBg = hasWallpaper
    ? darkMode ? "rgba(20,18,28,0.72)" : "rgba(255,255,255,0.72)"
    : T.surface;
  const cardBackdrop = hasWallpaper ? "blur(14px) saturate(1.4)" : "none";
  const surfAlt = hasWallpaper
    ? darkMode ? "rgba(30,28,42,0.60)" : "rgba(245,243,240,0.65)"
    : T.surfaceAlt;
  const panelBg = hasWallpaper
    ? darkMode ? "rgba(20,18,28,0.80)" : "rgba(255,255,255,0.80)"
    : T.surface;

  return (
    <style>{`
      *{box-sizing:border-box;margin:0;padding:0}
      ::placeholder{color:${T.muted};opacity:.7}
      ::-webkit-scrollbar{width:6px}
      ::-webkit-scrollbar-thumb{background:${T.border};border-radius:3px}
      textarea:focus,input:focus{outline:none}
      .card{transition:transform .15s,box-shadow .15s;background:${cardBg} !important;backdrop-filter:${cardBackdrop};-webkit-backdrop-filter:${cardBackdrop}}
      .card:hover{transform:translateY(-2px);box-shadow:0 8px 32px rgba(0,0,0,${darkMode?"0.55":"0.13"})}
      .panel{background:${panelBg} !important;backdrop-filter:${hasWallpaper?"blur(12px)":"none"};-webkit-backdrop-filter:${hasWallpaper?"blur(12px)":"none"}}
      .btn{cursor:pointer;border:none;transition:all .15s;font-family:'Georgia',serif}
      .btn:hover{opacity:.85}
      .btn:active{transform:scale(.97)}
      .ibtn{cursor:pointer;background:none;border:none;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;transition:background .15s;padding:6px}
      .ibtn:hover{background:${surfAlt}}
      .pill{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:20px;font-size:12px;font-family:'Georgia',serif}
      .slide{animation:slideIn .25s ease}
      @keyframes slideIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
      .fade{animation:fadeIn .2s ease}
      @keyframes fadeIn{from{opacity:0}to{opacity:1}}
      input[type=text],textarea,select{background:${surfAlt};color:${T.text};border:1.5px solid ${T.border};border-radius:10px;padding:10px 14px;font-family:'Georgia',serif;transition:border-color .15s}
      input[type=text]:focus,textarea:focus,select:focus{border-color:${T.accent}}
      select{cursor:pointer;appearance:none}
      .progress-bg{height:6px;border-radius:3px;background:${T.border};overflow:hidden}
      .progress-fill{height:100%;border-radius:3px;transition:width .4s ease}
      .check-row{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:12px;cursor:pointer;transition:background .12s}
      .check-row:hover{background:${surfAlt}}
      .cbox{width:20px;height:20px;min-width:20px;border-radius:6px;border:2px solid ${T.border};display:flex;align-items:center;justify-content:center;transition:all .15s;flex-shrink:0}
      .cbox.done{background:${T.listAccent};border-color:${T.listAccent}}
      .cbox:hover:not(.done){border-color:${T.listAccent}}
      .type-badge-note{background:#EDE9F8;color:#7C5CBF;font-size:11px;font-weight:700;padding:2px 9px;border-radius:20px;font-family:'Georgia',serif;letter-spacing:.02em}
      .type-badge-list{background:#E0F2FE;color:#0369A1;font-size:11px;font-weight:700;padding:2px 9px;border-radius:20px;font-family:'Georgia',serif;letter-spacing:.02em}
      .tab-seg{display:flex;border-radius:10px;overflow:hidden;border:1.5px solid ${T.border}}
      .tab-seg button{flex:1;padding:8px 16px;border:none;cursor:pointer;font-family:'Georgia',serif;font-size:13px;background:transparent;color:${T.muted};transition:all .15s}
      .tab-seg button.on{background:${T.accent};color:#fff}
      .tab-seg button:hover:not(.on){background:${surfAlt};color:${T.text}}
      .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px}
      @media(max-width:500px){.grid{grid-template-columns:1fr}}
      .sec-label{font-size:12px;font-weight:700;color:${T.muted};letter-spacing:.07em;text-transform:uppercase;margin-bottom:12px;display:flex;align-items:center;gap:6px}
      .mood-tile{cursor:pointer;border:2px solid transparent;transition:all .15s;border-radius:12px;display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 6px}
      .mood-tile:hover{transform:scale(1.04)}
      .cat-chip{cursor:pointer;padding:8px 16px;border-radius:20px;border:2px solid ${T.border};background:${T.surface};font-family:'Georgia',serif;font-size:14px;transition:all .15s}
      /* Wallpaper picker */
      .wp-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.55);backdrop-filter:blur(4px);z-index:100;display:flex;align-items:flex-end;justify-content:center}
      .wp-sheet{background:${T.surface};border-radius:24px 24px 0 0;width:100%;max-width:860px;max-height:85vh;overflow-y:auto;padding:24px 20px 32px}
      .wp-tile{border-radius:14px;cursor:pointer;overflow:hidden;position:relative;aspect-ratio:3/2;border:3px solid transparent;transition:all .18s;flex-shrink:0}
      .wp-tile:hover{transform:scale(1.04)}
      .wp-tile.active{border-color:#7C5CBF;box-shadow:0 0 0 2px #7C5CBF}
      .wp-tile-label{position:absolute;bottom:0;left:0;right:0;padding:6px 8px;font-size:11px;font-weight:700;font-family:'Georgia',serif;text-align:center;background:rgba(0,0,0,0.35);color:#fff;backdrop-filter:blur(4px)}
    `}</style>
  );
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────

function HomePage({ items, allItems, search, setSearch, filterCat, setFilterCat, filterMood, setFilterMood, filterType, setFilterType, sortBy, setSortBy, onCreateNote, onCreateChecklist, onEdit, onView, onDelete, onPin, onOpenWallpaper, T, darkMode, setDarkMode, hasWallpaper }) {
  const pinned   = items.filter(n => n.pinned);
  const unpinned = items.filter(n => !n.pinned);
  const noteCount = allItems.filter(n => n.type === "note").length;
  const listCount = allItems.filter(n => n.type === "checklist").length;

  return (
    <div style={{ maxWidth:900, margin:"0 auto", padding:"0 16px 48px" }}>

      {/* ── Header ── */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"24px 0 20px" }}>
        <div>
          <h1 style={{ fontSize:28, fontWeight:700, letterSpacing:"-0.5px", color: hasWallpaper ? "#fff" : T.text, textShadow: hasWallpaper ? "0 2px 12px rgba(0,0,0,0.4)" : "none" }}>NovaNotes</h1>
          <p style={{ fontSize:13, color: hasWallpaper ? "rgba(255,255,255,0.8)" : T.muted, marginTop:3 }}>
            <span style={{ color: hasWallpaper ? "#d8b4fe" : T.noteAccent, fontWeight:600 }}>{noteCount} note{noteCount!==1?"s":""}</span>
            <span style={{ color: hasWallpaper ? "rgba(255,255,255,0.5)" : T.muted }}> · </span>
            <span style={{ color: hasWallpaper ? "#7dd3fc" : T.listAccent, fontWeight:600 }}>{listCount} checklist{listCount!==1?"s":""}</span>
          </p>
        </div>
        <div style={{ display:"flex", gap:4, alignItems:"center" }}>
          {/* Wallpaper picker button */}
          <button className="ibtn" onClick={onOpenWallpaper} aria-label="Change wallpaper" title="Change wallpaper"
            style={{ background: hasWallpaper ? "rgba(255,255,255,0.15)" : "transparent", borderRadius:10 }}>
            <svg width="20" height="20" fill="none" stroke={hasWallpaper?"#fff":T.muted} strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/>
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12"/>
            </svg>
          </button>
          <button className="ibtn" onClick={() => setDarkMode(!darkMode)} aria-label="Toggle dark mode"
            style={{ background: hasWallpaper ? "rgba(255,255,255,0.15)" : "transparent", borderRadius:10 }}>
            {darkMode
              ? <svg width="20" height="20" fill="none" stroke={hasWallpaper?"#fff":T.muted} strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
              : <svg width="20" height="20" fill="none" stroke={hasWallpaper?"#fff":T.muted} strokeWidth="2" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>}
          </button>
        </div>
      </div>

      {/* ── Create buttons ── */}
      <div style={{ display:"flex", gap:12, marginBottom:24, flexWrap:"wrap" }}>
        <button className="btn" onClick={onCreateNote}
          style={{ flex:"1 1 180px", display:"flex", alignItems:"center", justifyContent:"center", gap:10, padding:"14px 20px", borderRadius:14, background: hasWallpaper ? "rgba(124,92,191,0.85)" : T.surface, backdropFilter: hasWallpaper ? "blur(10px)" : "none", border:`2px solid ${T.noteAccent}`, color: hasWallpaper ? "#fff" : T.noteAccent, fontSize:15, fontWeight:700, boxShadow: hasWallpaper ? "0 4px 20px rgba(124,92,191,0.4)" : "none" }}>
          <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
          New Note
        </button>
        <button className="btn" onClick={onCreateChecklist}
          style={{ flex:"1 1 180px", display:"flex", alignItems:"center", justifyContent:"center", gap:10, padding:"14px 20px", borderRadius:14, background: hasWallpaper ? "rgba(14,165,233,0.85)" : T.surface, backdropFilter: hasWallpaper ? "blur(10px)" : "none", border:`2px solid ${T.listAccent}`, color: hasWallpaper ? "#fff" : T.listAccent, fontSize:15, fontWeight:700, boxShadow: hasWallpaper ? "0 4px 20px rgba(14,165,233,0.4)" : "none" }}>
          <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          New Checklist
        </button>
      </div>

      {/* ── Search + Filters ── */}
      <div className="panel" style={{ background:T.surface, borderRadius:16, padding:16, border:`1px solid ${T.border}`, marginBottom:22 }}>
        <div style={{ position:"relative", marginBottom:12 }}>
          <svg style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)" }} width="16" height="16" fill="none" stroke={T.muted} strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Search by title, content, tag..." value={search} onChange={e => setSearch(e.target.value)} style={{ width:"100%", paddingLeft:38, fontSize:15 }} />
        </div>
        <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:10 }}>
          <select value={filterCat}  onChange={e => setFilterCat(e.target.value)}  style={{ fontSize:13, flex:"1 1 120px" }}>
            <option value="All">All Categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <select value={filterMood} onChange={e => setFilterMood(e.target.value)} style={{ fontSize:13, flex:"1 1 120px" }}>
            <option value="All">All Moods</option>
            {MOODS.map(m => <option key={m.id} value={m.id}>{m.emoji} {m.label}</option>)}
          </select>
          <select value={sortBy}     onChange={e => setSortBy(e.target.value)}     style={{ fontSize:13, flex:"1 1 120px" }}>
            <option value="updated">Last Updated</option>
            <option value="created">Date Created</option>
            <option value="title">Title A–Z</option>
          </select>
        </div>
        {/* Type filter tabs */}
        <div className="tab-seg">
          <button className={filterType==="all"       ?"on":""} onClick={()=>setFilterType("all")}>All</button>
          <button className={filterType==="note"      ?"on":""} onClick={()=>setFilterType("note")}>📝 Notes</button>
          <button className={filterType==="checklist" ?"on":""} onClick={()=>setFilterType("checklist")}>☑ Checklists</button>
        </div>
      </div>

      {/* ── Empty state ── */}
      {items.length === 0 && (
        <div className="fade" style={{ textAlign:"center", padding:"60px 20px", color:T.muted }}>
          <div style={{ fontSize:52, marginBottom:14 }}>📓</div>
          <p style={{ fontSize:18, marginBottom:6, color:T.text }}>Nothing here yet</p>
          <p style={{ fontSize:14 }}>{search ? "Try a different search" : "Create a note or checklist above!"}</p>
        </div>
      )}

      {/* ── Pinned ── */}
      {pinned.length > 0 && (
        <div className="slide" style={{ marginBottom:28 }}>
          <p className="sec-label"><span style={{ color:T.accent }}>★</span> Pinned</p>
          <div className="grid">
            {pinned.map(item =>
              item.type === "note"
                ? <NoteCard      key={item.id} item={item} onView={()=>onView(item)} onEdit={()=>onEdit(item)} onDelete={()=>onDelete(item.id)} onPin={()=>onPin(item.id)} T={T} />
                : <ChecklistCard key={item.id} item={item} onView={()=>onView(item)} onEdit={()=>onEdit(item)} onDelete={()=>onDelete(item.id)} onPin={()=>onPin(item.id)} T={T} />
            )}
          </div>
        </div>
      )}

      {/* ── Notes section ── */}
      {unpinned.filter(n=>n.type==="note").length > 0 && (filterType==="all"||filterType==="note") && (
        <div className="slide" style={{ marginBottom:28 }}>
          <p className="sec-label">
            <svg width="13" height="13" fill="none" stroke={T.noteAccent} strokeWidth="2.5" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            <span style={{ color:T.noteAccent }}>Notes</span>
          </p>
          <div className="grid">
            {unpinned.filter(n=>n.type==="note").map(item =>
              <NoteCard key={item.id} item={item} onView={()=>onView(item)} onEdit={()=>onEdit(item)} onDelete={()=>onDelete(item.id)} onPin={()=>onPin(item.id)} T={T} />
            )}
          </div>
        </div>
      )}

      {/* ── Checklists section ── */}
      {unpinned.filter(n=>n.type==="checklist").length > 0 && (filterType==="all"||filterType==="checklist") && (
        <div className="slide">
          <p className="sec-label">
            <svg width="13" height="13" fill="none" stroke={T.listAccent} strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            <span style={{ color:T.listAccent }}>Checklists</span>
          </p>
          <div className="grid">
            {unpinned.filter(n=>n.type==="checklist").map(item =>
              <ChecklistCard key={item.id} item={item} onView={()=>onView(item)} onEdit={()=>onEdit(item)} onDelete={()=>onDelete(item.id)} onPin={()=>onPin(item.id)} T={T} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── NOTE CARD ────────────────────────────────────────────────────────────────

function NoteCard({ item, onView, onEdit, onDelete, onPin, T }) {
  const mood = MOODS.find(m => m.id === item.mood);
  const cc   = CATEGORY_COLORS[item.category] || "#6B7280";
  return (
    <div className="card" style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:16, padding:"16px 18px", display:"flex", flexDirection:"column", gap:10, position:"relative", overflow:"hidden", borderLeft:`4px solid ${T.noteAccent}` }}>
      {/* Top row */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:4 }}>
            <span className="type-badge-note">📝 Note</span>
          </div>
          <h3 onClick={onView} style={{ fontSize:15, fontWeight:700, color:T.text, cursor:"pointer", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{item.title||"Untitled"}</h3>
          <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:3 }}>
            <span style={{ fontSize:11, background:cc+"22", color:cc, padding:"2px 8px", borderRadius:20, fontWeight:600 }}>{item.category}</span>
            {mood && <span style={{ fontSize:13 }} title={mood.label}>{mood.emoji}</span>}
          </div>
        </div>
        <CardActions item={item} onEdit={onEdit} onDelete={onDelete} onPin={onPin} T={T} />
      </div>
      {/* Content preview */}
      {item.content && (
        <p onClick={onView} style={{ fontSize:14, color:T.muted, lineHeight:1.6, display:"-webkit-box", WebkitLineClamp:3, WebkitBoxOrient:"vertical", overflow:"hidden", cursor:"pointer" }}>{item.content}</p>
      )}
      {/* Tags */}
      {item.tags?.length > 0 && (
        <div style={{ display:"flex", flexWrap:"wrap", gap:5 }}>
          {item.tags.slice(0,3).map(t => <span key={t} className="pill" style={{ background:T.accentLight, color:T.accent }}>#{t}</span>)}
          {item.tags.length > 3 && <span className="pill" style={{ background:T.surfaceAlt, color:T.muted }}>+{item.tags.length-3}</span>}
        </div>
      )}
      <div style={{ fontSize:11, color:T.muted, borderTop:`1px solid ${T.border}`, paddingTop:8 }}>Updated {fmtDate(item.updatedAt)}</div>
    </div>
  );
}

// ─── CHECKLIST CARD ───────────────────────────────────────────────────────────

function ChecklistCard({ item, onView, onEdit, onDelete, onPin, T }) {
  const mood  = MOODS.find(m => m.id === item.mood);
  const cc    = CATEGORY_COLORS[item.category] || "#6B7280";
  const cl    = item.checklist || [];
  const done  = cl.filter(c => c.done).length;
  const total = cl.length;
  const pct   = total > 0 ? Math.round((done/total)*100) : 0;

  return (
    <div className="card" style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:16, padding:"16px 18px", display:"flex", flexDirection:"column", gap:10, position:"relative", overflow:"hidden", borderLeft:`4px solid ${T.listAccent}` }}>
      {/* Top row */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:4 }}>
            <span className="type-badge-list">☑ Checklist</span>
          </div>
          <h3 onClick={onView} style={{ fontSize:15, fontWeight:700, color:T.text, cursor:"pointer", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{item.title||"Untitled"}</h3>
          <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:3 }}>
            <span style={{ fontSize:11, background:cc+"22", color:cc, padding:"2px 8px", borderRadius:20, fontWeight:600 }}>{item.category}</span>
            {mood && <span style={{ fontSize:13 }} title={mood.label}>{mood.emoji}</span>}
            {total > 0 && <span style={{ fontSize:11, color:T.listAccent, fontWeight:600 }}>{done}/{total}</span>}
          </div>
        </div>
        <CardActions item={item} onEdit={onEdit} onDelete={onDelete} onPin={onPin} T={T} accent={T.listAccent} />
      </div>

      {/* Progress bar */}
      {total > 0 && (
        <div>
          <div className="progress-bg">
            <div className="progress-fill" style={{ width:`${pct}%`, background:T.listAccent }} />
          </div>
          <div style={{ fontSize:11, color:T.muted, marginTop:3, textAlign:"right" }}>{pct}% complete</div>
        </div>
      )}

      {/* Item preview */}
      {cl.length > 0 && (
        <div onClick={onView} style={{ cursor:"pointer", display:"flex", flexDirection:"column", gap:5 }}>
          {cl.slice(0,4).map(c => (
            <div key={c.id} style={{ display:"flex", alignItems:"center", gap:7, fontSize:13, color:c.done?T.muted:T.text }}>
              <div style={{ width:13, height:13, minWidth:13, borderRadius:4, border:`2px solid ${c.done?T.listAccent:T.border}`, background:c.done?T.listAccent:"transparent", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                {c.done && <svg width="7" height="7" fill="none" stroke="#fff" strokeWidth="3" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>}
              </div>
              <span style={{ textDecoration:c.done?"line-through":"none", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{c.text}</span>
            </div>
          ))}
          {cl.length > 4 && <span style={{ fontSize:11, color:T.muted, paddingLeft:20 }}>+{cl.length-4} more</span>}
        </div>
      )}

      {/* Tags */}
      {item.tags?.length > 0 && (
        <div style={{ display:"flex", flexWrap:"wrap", gap:5 }}>
          {item.tags.slice(0,3).map(t => <span key={t} className="pill" style={{ background:"#E0F2FE", color:"#0369A1" }}>#{t}</span>)}
          {item.tags.length > 3 && <span className="pill" style={{ background:T.surfaceAlt, color:T.muted }}>+{item.tags.length-3}</span>}
        </div>
      )}
      <div style={{ fontSize:11, color:T.muted, borderTop:`1px solid ${T.border}`, paddingTop:8 }}>Updated {fmtDate(item.updatedAt)}</div>
    </div>
  );
}

function CardActions({ item, onEdit, onDelete, onPin, T, accent }) {
  const a = accent || T.accent;
  return (
    <div style={{ display:"flex", gap:2, marginLeft:8, flexShrink:0 }}>
      <button className="ibtn" onClick={onPin} aria-label={item.pinned?"Unpin":"Pin"}>
        <svg width="15" height="15" fill={item.pinned?a:"none"} stroke={item.pinned?a:T.muted} strokeWidth="2" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
      </button>
      <button className="ibtn" onClick={onEdit} aria-label="Edit">
        <svg width="15" height="15" fill="none" stroke={T.muted} strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
      </button>
      <button className="ibtn" onClick={() => { if(confirm("Delete this?")) onDelete(); }} aria-label="Delete">
        <svg width="15" height="15" fill="none" stroke="#EF4444" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
      </button>
    </div>
  );
}

// ─── EDITOR PAGE ──────────────────────────────────────────────────────────────

function EditorPage({ item, type, onSave, onCancel, T }) {
  const isEdit = !!item;
  const [step, setStep]         = useState(isEdit ? 2 : 1);
  const [title, setTitle]       = useState(item?.title    || "");
  const [content, setContent]   = useState(item?.content  || "");
  const [checklist, setChecklist] = useState(item?.checklist || []);
  const [category, setCategory] = useState(item?.category || "Personal");
  const [mood, setMood]         = useState(item?.mood     || null);
  const [tags, setTags]         = useState(item?.tags     || []);
  const [tagInput, setTagInput] = useState("");
  const [checkInput, setCheckInput] = useState("");
  const [saved, setSaved]       = useState(false);

  const titleRef    = useRef(null);
  const checkRef    = useRef(null);
  const autoRef     = useRef(null);

  const accentColor = type === "note" ? T.noteAccent : T.listAccent;

  const triggerSaved = useCallback(() => {
    if (autoRef.current) clearTimeout(autoRef.current);
    autoRef.current = setTimeout(() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }, 1200);
  }, []);

  const addTag = () => {
    const t = tagInput.trim().replace(/^#/,"").replace(/\s+/g,"-").toLowerCase();
    if (t && !tags.includes(t)) setTags(p => [...p,t]);
    setTagInput("");
  };
  const addCheck = () => {
    const t = checkInput.trim(); if (!t) return;
    setChecklist(p => [...p, { id:uid(), text:t, done:false }]);
    setCheckInput("");
    setTimeout(() => checkRef.current?.focus(), 40);
    triggerSaved();
  };
  const toggleCheck = (id) => { setChecklist(p => p.map(c => c.id===id ? {...c,done:!c.done} : c)); triggerSaved(); };
  const removeCheck = (id) => setChecklist(p => p.filter(c => c.id!==id));
  const editCheck   = (id,text) => { setChecklist(p => p.map(c => c.id===id ? {...c,text} : c)); triggerSaved(); };

  const handleSave = () => {
    const now = new Date().toISOString();
    onSave({
      id:        item?.id || uid(),
      type,
      title:     title.trim() || "Untitled",
      content:   type === "note" ? content : "",
      checklist: type === "checklist" ? checklist : [],
      category, tags, mood: mood || "calm",
      pinned:    item?.pinned || false,
      createdAt: item?.createdAt || now,
      updatedAt: now,
    });
  };

  const done  = checklist.filter(c => c.done).length;
  const total = checklist.length;

  const TopBar = () => (
    <div style={{ background:T.surface, borderBottom:`1px solid ${T.border}`, padding:"13px 20px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:10 }}>
      <button className="ibtn" onClick={onCancel} style={{ display:"flex", alignItems:"center", gap:6, color:T.muted, fontSize:14 }}>
        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        Back
      </button>
      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
        <span style={{ fontSize:13, fontWeight:700, color:accentColor }}>
          {type === "note" ? "📝 Note" : "☑ Checklist"}
        </span>
        {saved && (
          <span className="fade" style={{ fontSize:12, color:"#10B981", display:"flex", alignItems:"center", gap:4 }}>
            <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
            Saved
          </span>
        )}
        {step === 2 && (
          <button className="btn" onClick={handleSave} style={{ background:accentColor, color:"#fff", padding:"9px 20px", borderRadius:10, fontSize:14, fontWeight:600 }}>Save</button>
        )}
      </div>
    </div>
  );

  /* ── Step 1: Meta ── */
  if (step === 1) return (
    <div style={{ minHeight:"100vh", background:T.bg }}>
      <TopBar />
      <div className="slide" style={{ maxWidth:580, margin:"0 auto", padding:"32px 20px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
          <div style={{ width:36, height:36, borderRadius:10, background:accentColor+"22", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>
            {type === "note" ? "📝" : "☑"}
          </div>
          <h2 style={{ fontSize:22, fontWeight:700, color:T.text }}>New {type === "note" ? "Note" : "Checklist"}</h2>
        </div>
        <p style={{ color:T.muted, fontSize:14, marginBottom:30 }}>Set mood and details before writing</p>

        {/* Mood */}
        <div style={{ marginBottom:28 }}>
          <p style={{ fontSize:12, fontWeight:700, color:T.muted, letterSpacing:".06em", textTransform:"uppercase", marginBottom:14 }}>How are you feeling?</p>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8 }}>
            {MOODS.map(m => (
              <div key={m.id} className="mood-tile"
                onClick={() => setMood(m.id)}
                style={{ background:mood===m.id?m.color+"22":T.surface, border:`2px solid ${mood===m.id?m.color:T.border}` }}>
                <span style={{ fontSize:22 }}>{m.emoji}</span>
                <span style={{ fontSize:11, color:mood===m.id?m.color:T.muted, fontWeight:mood===m.id?700:400 }}>{m.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Category */}
        <div style={{ marginBottom:28 }}>
          <p style={{ fontSize:12, fontWeight:700, color:T.muted, letterSpacing:".06em", textTransform:"uppercase", marginBottom:14 }}>Category</p>
          <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
            {CATEGORIES.map(cat => {
              const col = CATEGORY_COLORS[cat];
              const sel = category === cat;
              return (
                <button key={cat} className="cat-chip btn"
                  onClick={() => setCategory(cat)}
                  style={{ border:`2px solid ${sel?col:T.border}`, background:sel?col+"22":T.surface, color:sel?col:T.muted, fontWeight:sel?700:400 }}>
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tags */}
        <div style={{ marginBottom:34 }}>
          <p style={{ fontSize:12, fontWeight:700, color:T.muted, letterSpacing:".06em", textTransform:"uppercase", marginBottom:14 }}>Tags (optional)</p>
          <div style={{ display:"flex", gap:8, marginBottom:10 }}>
            <input type="text" placeholder="Add a tag..." value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => { if(e.key==="Enter"){e.preventDefault();addTag();} }} style={{ flex:1, fontSize:14 }} />
            <button className="btn" onClick={addTag} style={{ background:accentColor, color:"#fff", padding:"8px 16px", borderRadius:10, fontSize:14 }}>Add</button>
          </div>
          {tags.length > 0 && (
            <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
              {tags.map(t => (
                <span key={t} className="pill" style={{ background:accentColor+"22", color:accentColor, cursor:"pointer" }} onClick={() => setTags(p=>p.filter(x=>x!==t))}>
                  #{t} <svg width="9" height="9" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </span>
              ))}
            </div>
          )}
        </div>

        <button className="btn" onClick={() => setStep(2)} style={{ width:"100%", background:accentColor, color:"#fff", padding:"14px", borderRadius:13, fontSize:16, fontWeight:700 }}>
          Start {type === "note" ? "Writing" : "Adding Items"} →
        </button>
      </div>
    </div>
  );

  /* ── Step 2: Content ── */
  return (
    <div style={{ minHeight:"100vh", background:T.bg }}>
      <TopBar />
      <div className="slide" style={{ maxWidth:720, margin:"0 auto", padding:"24px 20px 40px" }}>

        {/* Meta chips */}
        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:18, flexWrap:"wrap" }}>
          {mood && <span style={{ fontSize:19 }}>{MOODS.find(m=>m.id===mood)?.emoji}</span>}
          <span style={{ fontSize:12, background:CATEGORY_COLORS[category]+"22", color:CATEGORY_COLORS[category], padding:"2px 10px", borderRadius:20, fontWeight:600 }}>{category}</span>
          {tags.map(t => <span key={t} className="pill" style={{ background:accentColor+"22", color:accentColor }}>#{t}</span>)}
          <button onClick={() => setStep(1)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:12, color:T.muted, textDecoration:"underline", fontFamily:"Georgia,serif" }}>Edit details</button>
        </div>

        {/* Title */}
        <input
          ref={titleRef}
          type="text"
          placeholder={type==="note" ? "Note title..." : "Checklist title..."}
          value={title}
          onChange={e => { setTitle(e.target.value); triggerSaved(); }}
          style={{ width:"100%", fontSize:26, fontWeight:700, background:"transparent", border:"none", borderBottom:`2px solid ${T.border}`, borderRadius:0, padding:"8px 0", marginBottom:24, color:T.text, letterSpacing:"-0.3px" }}
        />

        {/* NOTE content */}
        {type === "note" && (
          <div className="fade">
            <textarea
              placeholder="Start writing your thoughts..."
              value={content}
              onChange={e => { setContent(e.target.value); triggerSaved(); }}
              style={{ width:"100%", minHeight:"52vh", fontSize:17, lineHeight:1.85, background:"transparent", border:"none", borderRadius:0, padding:0, resize:"none", color:T.text }}
            />
            <div style={{ textAlign:"right", fontSize:12, color:T.muted, marginTop:8 }}>
              {content.trim() ? content.trim().split(/\s+/).length : 0} words
            </div>
          </div>
        )}

        {/* CHECKLIST content */}
        {type === "checklist" && (
          <div className="fade">
            {/* Progress */}
            {total > 0 && (
              <div style={{ marginBottom:20, padding:"12px 16px", background:T.surface, border:`1px solid ${T.border}`, borderRadius:12 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                  <span style={{ fontSize:13, fontWeight:600, color:T.text }}>Progress</span>
                  <span style={{ fontSize:13, color:T.listAccent, fontWeight:700 }}>{done}/{total} · {Math.round((done/total)*100)}%</span>
                </div>
                <div className="progress-bg"><div className="progress-fill" style={{ width:`${Math.round((done/total)*100)}%`, background:T.listAccent }} /></div>
              </div>
            )}

            {/* Items */}
            <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:14 }}>
              {checklist.map(c => (
                <div key={c.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 14px", borderRadius:12, border:`1px solid ${c.done?T.greenBorder:T.border}`, background:c.done?T.green:"transparent" }}>
                  <button className="cbox" onClick={() => toggleCheck(c.id)} style={{ border:`2px solid ${c.done?T.listAccent:T.border}`, background:c.done?T.listAccent:"transparent", cursor:"pointer" }} role="checkbox" aria-checked={c.done}>
                    {c.done && <svg width="10" height="10" fill="none" stroke="#fff" strokeWidth="3" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>}
                  </button>
                  <input type="text" value={c.text} onChange={e => editCheck(c.id, e.target.value)}
                    onKeyDown={e => { if(e.key==="Enter"){e.preventDefault();checkRef.current?.focus();} }}
                    style={{ flex:1, background:"transparent", border:"none", borderRadius:0, padding:0, fontSize:15, color:c.done?T.muted:T.text, textDecoration:c.done?"line-through":"none", minWidth:0 }} />
                  <button className="ibtn" onClick={() => removeCheck(c.id)} aria-label="Remove" style={{ padding:4 }}>
                    <svg width="13" height="13" fill="none" stroke="#EF4444" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                </div>
              ))}
            </div>

            {/* Add item input */}
            <div style={{ display:"flex", gap:8 }}>
              <div style={{ flex:1, display:"flex", alignItems:"center", gap:8, background:T.surfaceAlt, border:`1.5px solid ${T.border}`, borderRadius:10, padding:"4px 12px" }}>
                <svg width="14" height="14" fill="none" stroke={T.muted} strokeWidth="2.5" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                <input ref={checkRef} type="text" placeholder="Add an item..." value={checkInput}
                  onChange={e => setCheckInput(e.target.value)}
                  onKeyDown={e => { if(e.key==="Enter"){e.preventDefault();addCheck();} }}
                  style={{ flex:1, background:"transparent", border:"none", borderRadius:0, padding:"8px 0", fontSize:15, minWidth:0 }} />
              </div>
              <button className="btn" onClick={addCheck} style={{ background:T.listAccent, color:"#fff", padding:"10px 18px", borderRadius:10, fontSize:14, fontWeight:600 }}>Add</button>
            </div>
            {total === 0 && <p style={{ fontSize:13, color:T.muted, marginTop:16, textAlign:"center" }}>No items yet — add your first one above!</p>}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── VIEW PAGE ────────────────────────────────────────────────────────────────

function ViewPage({ item, onBack, onEdit, onDelete, onPin, onTick, T }) {
  if (!item) return null;
  const isNote = item.type === "note";
  const mood   = MOODS.find(m => m.id === item.mood);
  const cc     = CATEGORY_COLORS[item.category] || "#6B7280";
  const cl     = item.checklist || [];
  const done   = cl.filter(c => c.done).length;
  const total  = cl.length;
  const accentColor = isNote ? T.noteAccent : T.listAccent;

  return (
    <div className="slide" style={{ minHeight:"100vh", background:T.bg }}>
      {/* Top bar */}
      <div style={{ background:T.surface, borderBottom:`1px solid ${T.border}`, padding:"13px 20px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:10 }}>
        <button className="ibtn" onClick={onBack} style={{ display:"flex", alignItems:"center", gap:6, color:T.muted, fontSize:14 }}>
          <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
          Back
        </button>
        <span style={{ fontSize:13, fontWeight:700, color:accentColor }}>{isNote ? "📝 Note" : "☑ Checklist"}</span>
        <div style={{ display:"flex", gap:6 }}>
          <button className="ibtn" onClick={() => onPin(item.id)} aria-label={item.pinned?"Unpin":"Pin"}>
            <svg width="18" height="18" fill={item.pinned?accentColor:"none"} stroke={item.pinned?accentColor:T.muted} strokeWidth="2" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
          </button>
          <button className="ibtn" onClick={() => onEdit(item)} aria-label="Edit">
            <svg width="18" height="18" fill="none" stroke={T.muted} strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button className="ibtn" onClick={() => { if(confirm("Delete this?")) onDelete(item.id); }} aria-label="Delete">
            <svg width="18" height="18" fill="none" stroke="#EF4444" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
          </button>
        </div>
      </div>

      <div style={{ maxWidth:720, margin:"0 auto", padding:"32px 20px 60px" }}>
        {/* Accent stripe */}
        <div style={{ height:4, width:52, background:accentColor, borderRadius:4, marginBottom:20 }} />

        {/* Badges */}
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:16, flexWrap:"wrap" }}>
          {mood && (
            <div style={{ display:"flex", alignItems:"center", gap:6, background:T.surface, border:`1px solid ${T.border}`, borderRadius:20, padding:"4px 12px" }}>
              <span>{mood.emoji}</span><span style={{ fontSize:13, color:T.muted }}>{mood.label}</span>
            </div>
          )}
          <span style={{ fontSize:13, background:cc+"22", color:cc, padding:"4px 12px", borderRadius:20, fontWeight:600 }}>{item.category}</span>
          {item.pinned && (
            <span style={{ fontSize:13, background:accentColor+"22", color:accentColor, padding:"4px 12px", borderRadius:20, fontWeight:600, display:"flex", alignItems:"center", gap:4 }}>
              <svg width="11" height="11" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              Pinned
            </span>
          )}
        </div>

        <h1 style={{ fontSize:30, fontWeight:700, color:T.text, lineHeight:1.3, marginBottom:10, letterSpacing:"-0.5px" }}>{item.title}</h1>
        <div style={{ fontSize:12, color:T.muted, marginBottom:16 }}>
          Created {fmtDate(item.createdAt)}
          {item.updatedAt !== item.createdAt && ` · Updated ${fmtDate(item.updatedAt)}`}
        </div>

        {item.tags?.length > 0 && (
          <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginBottom:22 }}>
            {item.tags.map(t => <span key={t} className="pill" style={{ background:accentColor+"22", color:accentColor }}>#{t}</span>)}
          </div>
        )}

        <div style={{ height:1, background:T.border, marginBottom:26 }} />

        {/* Note body */}
        {isNote && (
          <div style={{ fontSize:18, lineHeight:1.9, color:T.text, whiteSpace:"pre-wrap", fontFamily:"Georgia,serif" }}>
            {item.content || <span style={{ color:T.muted, fontStyle:"italic" }}>No content</span>}
          </div>
        )}

        {/* Checklist body */}
        {!isNote && (
          <div>
            {/* Progress */}
            {total > 0 && (
              <div style={{ marginBottom:24, padding:"14px 18px", background:T.surface, border:`1px solid ${T.border}`, borderRadius:14 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
                  <span style={{ fontSize:14, fontWeight:600, color:T.text }}>Progress</span>
                  <span style={{ fontSize:14, color:T.listAccent, fontWeight:700 }}>{done}/{total} · {Math.round((done/total)*100)}%</span>
                </div>
                <div className="progress-bg" style={{ height:8 }}>
                  <div className="progress-fill" style={{ width:`${total>0?Math.round((done/total)*100):0}%`, height:"100%", background:T.listAccent }} />
                </div>
                {done === total && total > 0 && (
                  <p className="fade" style={{ fontSize:13, color:"#10B981", marginTop:10, fontWeight:700, textAlign:"center" }}>🎉 All done! Great work!</p>
                )}
              </div>
            )}

            {/* To-do items */}
            {cl.filter(c=>!c.done).length > 0 && (
              <div style={{ marginBottom:20 }}>
                <p style={{ fontSize:12, fontWeight:700, color:T.muted, textTransform:"uppercase", letterSpacing:".06em", marginBottom:10 }}>To do</p>
                <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                  {cl.filter(c=>!c.done).map(c => (
                    <div key={c.id} className="check-row" onClick={() => onTick(item.id, c.id)} style={{ border:`1px solid ${T.border}` }}>
                      <div className="cbox" role="checkbox" aria-checked={false} style={{ border:`2px solid ${T.border}` }} />
                      <span style={{ fontSize:16, color:T.text, flex:1 }}>{c.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Done items */}
            {cl.filter(c=>c.done).length > 0 && (
              <div>
                <p style={{ fontSize:12, fontWeight:700, color:T.muted, textTransform:"uppercase", letterSpacing:".06em", marginBottom:10 }}>Completed</p>
                <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                  {cl.filter(c=>c.done).map(c => (
                    <div key={c.id} className="check-row" onClick={() => onTick(item.id, c.id)} style={{ background:T.green, border:`1px solid ${T.greenBorder}`, opacity:.85 }}>
                      <div className="cbox done" role="checkbox" aria-checked={true} style={{ background:T.listAccent, border:`2px solid ${T.listAccent}` }}>
                        <svg width="10" height="10" fill="none" stroke="#fff" strokeWidth="3" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
                      </div>
                      <span style={{ fontSize:16, color:T.muted, flex:1, textDecoration:"line-through" }}>{c.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {total === 0 && <p style={{ color:T.muted, fontStyle:"italic" }}>No items yet. Edit this checklist to add some.</p>}
          </div>
        )}

        {isNote && item.content && (
          <div style={{ marginTop:32, paddingTop:16, borderTop:`1px solid ${T.border}`, fontSize:12, color:T.muted }}>
            {item.content.trim().split(/\s+/).length} words
          </div>
        )}
      </div>
    </div>
  );
}

// ─── WALLPAPER PICKER ─────────────────────────────────────────────────────────

function WallpaperPicker({ current, onSelect, onClose, T }) {
  return (
    <div className="wp-overlay fade" onClick={onClose}>
      <div className="wp-sheet" onClick={e => e.stopPropagation()}>
        {/* Handle bar */}
        <div style={{ width:40, height:4, background:T.border, borderRadius:4, margin:"0 auto 20px" }} />

        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
          <div>
            <h2 style={{ fontSize:20, fontWeight:700, color:T.text }}>Wallpapers</h2>
            <p style={{ fontSize:13, color:T.muted, marginTop:2 }}>Pick a background that sets your mood</p>
          </div>
          <button className="ibtn" onClick={onClose} aria-label="Close">
            <svg width="20" height="20" fill="none" stroke={T.muted} strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        {/* Grid of wallpapers */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(120px, 1fr))", gap:12 }}>
          {WALLPAPERS.map(wp => (
            <div
              key={wp.id}
              className={`wp-tile${current === wp.id ? " active" : ""}`}
              onClick={() => onSelect(wp.id)}
              title={wp.name}
            >
              {wp.id === "none" ? (
                // Default tile
                <div style={{ width:"100%", height:"100%", minHeight:80, background: T.bg, border:`2px dashed ${T.border}`, borderRadius:11, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:4 }}>
                  <svg width="20" height="20" fill="none" stroke={T.muted} strokeWidth="1.5" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M4.93 4.93l14.14 14.14"/></svg>
                  <span style={{ fontSize:11, color:T.muted, fontFamily:"Georgia,serif", fontWeight:600 }}>None</span>
                </div>
              ) : (
                <div style={{ width:"100%", minHeight:80, background:wp.preview, borderRadius:11, position:"relative", overflow:"hidden" }}>
                  {/* Active checkmark */}
                  {current === wp.id && (
                    <div style={{ position:"absolute", top:6, right:6, width:20, height:20, borderRadius:"50%", background:"#7C5CBF", display:"flex", alignItems:"center", justifyContent:"center" }}>
                      <svg width="11" height="11" fill="none" stroke="#fff" strokeWidth="3" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                  )}
                  <div className="wp-tile-label">{wp.name}</div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Current selection label */}
        <div style={{ marginTop:20, padding:"10px 16px", borderRadius:12, background:T.surfaceAlt, border:`1px solid ${T.border}`, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <span style={{ fontSize:13, color:T.muted }}>
            Current: <span style={{ color:T.text, fontWeight:600 }}>{WALLPAPERS.find(w=>w.id===current)?.name || "Default"}</span>
          </span>
          {current !== "none" && (
            <button className="btn" onClick={() => onSelect("none")} style={{ fontSize:12, color:T.muted, background:"none", textDecoration:"underline", padding:0 }}>
              Reset to default
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
