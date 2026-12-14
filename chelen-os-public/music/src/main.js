import { allocate, release, schedule, hasCycle, bufferStep, revenue, addTrack } from './algorithms.js';
import { Player, catalog, artists, blobs, download } from './media.js';
// React 16.0 supports arrays of elements but does not expose React.Fragment.
const Fragment = (props) => React.Children.toArray(props.children);
const apps = [['Music', '♫', 'JISOO Music'], ['Lab', '◫', 'OS Laboratory'], ['Diagnostics', '⚡', 'Diagnostics'], ['Monitor', '▥', 'System Monitor'], ['Studio', '◉', 'Recording Studio'], ['Mixer', '≋', 'Mixer'], ['Files', '▱', 'File Manager'], ['Analytics', '▤', 'Analytics'], ['Weather', '☼', 'Weather & Time'], ['Export', '⇩', 'Audio Export'], ['MIDI', '⌨', 'MIDI & Plugins'], ['Settings', '⚙', 'Settings']];
const defaults = () => ({ version: 1, tracks: [], favorites: [], playlists: [...artists.map(a => ({ name: a + ' Essentials', ids: catalog.filter(t => t.artist === a).map(t => t.id) })), { name: 'BLACKPINK Favorites', ids: catalog.filter(t => t.artist === 'BLACKPINK').map(t => t.id) }, { name: 'Studio Focus', ids: ['test'] }, { name: 'Late Night Vibes', ids: [] }, { name: 'My Favorites', ids: [] }], history: [], theme: 'dark', accent: '#d6b15e', profile: 'Standard Desktop', volume: .75, queue: [], trash: [], exports: [] });
function restore() { try {
    const d = JSON.parse(localStorage.getItem('jisoo-v1') || 'null');
    if (d?.version === 1 && ['tracks', 'favorites', 'playlists', 'history', 'queue', 'trash', 'exports'].every(k => Array.isArray(d[k])))
        return { ...defaults(), ...d, accent: d.accent === '#ed9fbd' ? '#d6b15e' : d.accent };
}
catch { } return defaults(); }
const sample = [{ id: 'P1', arrival: 0, burst: 7, priority: 2 }, { id: 'P2', arrival: 1, burst: 3, priority: 1 }, { id: 'P3', arrival: 2, burst: 5, priority: 3 }];
const fmt = (n) => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0');
const number = (e) => Number(e.target.value);
const id = () => crypto.randomUUID();
const player = new Player();
class OS extends React.Component {
    data = restore();
    wins = [];
    z = 1;
    start = Date.now();
    entered = false;
    search = '';
    launcher = false;
    notifications = false;
    filter = 'All';
    query = '';
    playlist = '';
    shuffle = false;
    repeat = false;
    queueNotice = '';
    logs = [];
    procs = sample.map(p => ({ ...p }));
    algorithm = 'RR';
    quantum = 2;
    step = 0;
    simTimer = 0;
    blocks = Array.from({ length: 24 }, (_, i) => ({ id: i, owner: null }));
    memId = 'P1';
    memBytes = 100;
    frag = {};
    deadlocked = false;
    capacity = 6;
    produce = 3;
    consume = 2;
    buffer = [];
    nextToken = 1;
    under = 0;
    over = 0;
    streams = 10000;
    rate = .003;
    share = 70;
    currency = 'USD';
    city = 'Ho Chi Minh City';
    weather = null;
    weatherStatus = 'Search for live weather';
    stopwatch = 0;
    swStart = 0;
    countdown = 60;
    endTime = 0;
    alarm = false;
    rec;
    recStream;
    recordStatus = 'Idle';
    chunks = [];
    recName = 'New recording';
    midi = 'Not connected';
    midiEvents = [];
    selectedExport = 'test';
    clipStart = 0;
    clipEnd = 16;
    status = '';
    storage = null;
    undo = [];
    redo = [];
    levels = [];
    reduced = false;
    eq = [0, 0, 0];
    pan = 0;
    gain = 1;
    timer = 0;
    guest = false;
    constructor(props) { super(props); player.volume = this.data.volume; player.audio.volume = this.data.volume; player.onChange = () => this.refresh(); player.onEnded = () => { if (this.repeat && player.track)
        player.play(player.track);
    else if (this.data.queue.length)
        this.next(); }; }
    refresh = () => this.forceUpdate();
    save = () => { try {
        localStorage.setItem('jisoo-v1', JSON.stringify(this.data));
    }
    catch (e) {
        this.status = 'Storage failed: ' + e;
    } this.refresh(); };
    componentDidMount() { this.timer = window.setInterval(() => { if (this.endTime && Date.now() >= this.endTime) {
        this.endTime = 0;
        this.alarm = true;
        this.log('Timer finished', 'REAL', 'INFO', 'Dismiss notification');
    } if (player.analyser && player.track?.kind === 'local' && player.status === 'Playing' && this.wins.some(w => !w.min && ['Mixer', 'Music'].includes(w.id))) {
        const a = new Uint8Array(player.analyser.frequencyBinCount);
        player.analyser.getByteFrequencyData(a);
        this.levels = Array.from({ length: 24 }, (_, i) => a[i * 4] / 255);
    }
    else
        this.levels = []; this.refresh(); }, 500); window.addEventListener('keydown', this.key); navigator.storage?.estimate().then(x => { this.storage = x; this.refresh(); }); }
    componentWillUnmount() { clearInterval(this.timer); clearInterval(this.simTimer); window.removeEventListener('keydown', this.key); player.stop(); this.recStream?.getTracks().forEach(t => t.stop()); }
    key = (e) => { if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName))
        return; if (e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        this.launcher = !this.launcher;
        this.refresh();
    } if (e.altKey && e.key === ' ') {
        e.preventDefault();
        player.toggle();
    } if (e.altKey && e.key === 'ArrowRight') {
        const list = this.wins.filter(w => !w.min);
        if (list.length)
            this.focus(list[0].id);
    } };
    log = (message, type = 'SIMULATED', severity = 'INFO', action = 'Inspect the scenario') => { this.logs.unshift({ time: new Date().toLocaleTimeString(), type, severity, message, action }); this.logs = this.logs.slice(0, 80); this.refresh(); };
    open = (id) => { const w = this.wins.find(w => w.id === id); if (w) {
        w.min = false;
        w.z = ++this.z;
    }
    else {
        const n = this.wins.length % 5;
        this.wins.push({ id, x: Math.min(45 + n * 26, window.innerWidth * .08), y: 50 + n * 22, w: Math.min(960, window.innerWidth - 70), h: Math.min(620, window.innerHeight - 155), z: ++this.z, min: false, max: false });
    } this.launcher = false; this.refresh(); };
    focus = (id) => { const w = this.wins.find(w => w.id === id); if (w) {
        w.z = ++this.z;
        this.refresh();
    } };
    close = (id) => { this.wins = this.wins.filter(w => w.id !== id); this.refresh(); };
    drag = (e, w, resize = false) => { if (e.button !== 0 || w.max)
        return; e.preventDefault(); this.focus(w.id); const x = e.clientX, y = e.clientY, a = resize ? w.w : w.x, b = resize ? w.h : w.y; const move = (ev) => { if (resize) {
        w.w = Math.max(340, Math.min(window.innerWidth - w.x, a + ev.clientX - x));
        w.h = Math.max(240, Math.min(window.innerHeight - w.y - 90, b + ev.clientY - y));
    }
    else {
        w.x = Math.max(0, Math.min(window.innerWidth - 180, a + ev.clientX - x));
        w.y = Math.max(35, Math.min(window.innerHeight - 130, b + ev.clientY - y));
    } this.refresh(); }; const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); }; window.addEventListener('mousemove', move); window.addEventListener('mouseup', up); };
    get tracks() { return [...catalog, ...this.data.tracks]; }
    getTrack = (id) => this.tracks.find(t => t.id === id);
    play = (t) => { this.data.history = [t.id, ...this.data.history.filter(x => x !== t.id)].slice(0, 30); this.save(); player.play(t).then(() => { player.eq.forEach((n, i) => n.gain.value = this.eq[i]); if (player.gain)
        player.gain.gain.value = this.gain; if (player.pan)
        player.pan.pan.value = this.pan; }); };
    next = () => { let q = this.data.queue; if (!q.length) {
        const i = this.tracks.findIndex(t => t.id === player.track?.id);
        this.play(this.tracks[this.shuffle ? Math.floor(Math.random() * this.tracks.length) : (i + 1) % this.tracks.length]);
        return;
    } const i = this.shuffle ? Math.floor(Math.random() * q.length) : 0; const t = this.getTrack(q.splice(i, 1)[0]); this.save(); if (t)
        this.play(t); };
    prev = () => { const t = this.getTrack(this.data.history[1]); if (t)
        this.play(t);
    else
        player.seek(0); };
    fav = (t) => { this.data.favorites = this.data.favorites.includes(t.id) ? this.data.favorites.filter(x => x !== t.id) : [...this.data.favorites, t.id]; this.save(); };
    async importFiles(files) { for (const file of Array.from(files)) {
        if (this.data.tracks.some(t => t.title === file.name && t.size === file.size)) {
            this.status = 'Duplicate skipped: ' + file.name;
            continue;
        }
        try {
            const key = id();
            await blobs('readwrite', key, file);
            this.data.tracks.push({ id: key, title: file.name, artist: 'Local library', album: 'Imports', kind: 'local', source: 'idb', size: file.size });
        }
        catch (e) {
            this.status = String(e);
        }
    } this.save(); }
    button = (label, onClick, cls = '') => React.createElement("button", { className: cls, onClick: onClick }, label);
    heading = (kicker, title, subtitle) => React.createElement("div", { className: "heading" },
        React.createElement("span", { className: "eyebrow" }, kicker),
        React.createElement("h1", null, title),
        React.createElement("p", null, subtitle));
    trackRow = (t, i) => React.createElement("div", { className: "track", key: t.id },
        React.createElement("span", { className: 'art ' + (t.kind === 'local' ? 'local' : '') }, t.artist.slice(0, 2)),
        React.createElement("div", { className: "track-title" },
            React.createElement("b", null, t.title),
            React.createElement("small", null,
                t.artist,
                " \u00B7 ",
                t.album)),
        React.createElement("span", { className: "tag" }, t.kind === 'local' ? 'LOCAL' : 'YOUTUBE'),
        this.button('▶', () => this.play(t), 'primary icon'),
        this.button(this.data.favorites.includes(t.id) ? '♥' : '♡', () => this.fav(t), 'icon'),
        this.button('+ Queue', () => { this.data.queue.push(t.id); this.save(); }),
        this.playlist && this.playlist !== 'My Favorites' && this.button('Remove', () => { const p = this.data.playlists.find(p => p.name === this.playlist); p.ids = p.ids.filter(x => x !== t.id); this.save(); }));
    spectrum = () => React.createElement("div", { className: "spectrum", "aria-label": "Real local spectrum" }, Array.from({ length: 24 }, (_, i) => React.createElement("i", { key: i, style: { height: (4 + (this.levels[i] || 0) * 82) + '%' } })));
    music() { const p = this.data.playlists.find(p => p.name === this.playlist); let list = this.tracks.filter(t => (this.filter === 'All' || t.artist === this.filter || (this.filter === 'Local' && t.kind === 'local')) && (this.playlist === 'My Favorites' ? this.data.favorites.includes(t.id) : !p || p.ids.includes(t.id)) && `${t.title} ${t.artist} ${t.album}`.toLowerCase().includes(this.query.toLowerCase())); if (p && this.playlist !== 'My Favorites')
        list.sort((a, b) => p.ids.indexOf(a.id) - p.ids.indexOf(b.id)); return React.createElement(Fragment, null,
        this.heading('JISOO MUSIC / LIBRARY', 'Your sound. Your space.', 'Original offline audio and official video playback, in one connected library.'),
        React.createElement("div", { className: "hero" },
            React.createElement("div", null,
                React.createElement("span", { className: "eyebrow" }, "NOW PLAYING"),
                React.createElement("h2", null, player.track?.title || 'Studio Test'),
                React.createElement("p", null, player.track?.artist || 'Original synthesized audio · ready offline'),
                this.button(player.status === 'Playing' ? 'Pause' : 'Play', () => player.track ? player.toggle() : this.play(catalog[0]), 'primary')),
            this.spectrum()),
        React.createElement("div", { className: "toolbar" },
            React.createElement("input", { placeholder: "Search tracks", value: this.query, onChange: (e) => { this.query = e.target.value; this.refresh(); } }),
            React.createElement("select", { value: this.filter, onChange: (e) => { this.filter = e.target.value; this.playlist = ''; this.refresh(); } }, ['All', ...artists, 'Local'].map(x => React.createElement("option", { key: x }, x))),
            React.createElement("label", { className: "button" },
                "Import audio",
                React.createElement("input", { type: "file", accept: "audio/*,.flac", multiple: true, hidden: true, onChange: (e) => this.importFiles(e.target.files) }))),
        React.createElement("div", { className: "toolbar" },
            React.createElement("select", { value: this.playlist, onChange: (e) => { this.playlist = e.target.value; this.filter = 'All'; this.refresh(); } },
                React.createElement("option", { value: "" }, "All tracks"),
                this.data.playlists.map(p => React.createElement("option", { key: p.name }, p.name))),
            this.button('New playlist', () => { const n = prompt('Playlist name'); if (n?.trim() && !this.data.playlists.some(p => p.name === n)) {
                this.data.playlists.push({ name: n, ids: [] });
                this.playlist = n;
                this.save();
            } }),
            p && p.name !== 'My Favorites' && React.createElement(Fragment, null,
                this.button('Rename', () => { const n = prompt('New name', p.name); if (n?.trim() && !this.data.playlists.some(x => x.name === n)) {
                    p.name = n;
                    this.playlist = n;
                    this.save();
                } }),
                this.button('Delete', () => { if (confirm('Delete playlist?')) {
                    this.data.playlists = this.data.playlists.filter(x => x !== p);
                    this.playlist = '';
                    this.save();
                } }),
                React.createElement("select", { value: "", onChange: (e) => { const updated = addTrack(p, e.target.value); p.ids = updated.ids; this.save(); } },
                    React.createElement("option", { value: "" }, "Add track\u2026"),
                    this.tracks.map(t => React.createElement("option", { key: t.id, value: t.id }, t.title))),
                this.button('Reverse order', () => { p.ids.reverse(); this.save(); }))),
        list.length ? list.map(this.trackRow) : React.createElement("p", null, "No tracks match."),
        React.createElement("h3", null,
            "Queue \u00B7 ",
            this.data.queue.length),
        this.data.queue.map((x, i) => React.createElement("div", { className: "line", key: i },
            this.getTrack(x)?.title || 'Missing file',
            this.button('↑', () => { if (i > 0)
                [this.data.queue[i - 1], this.data.queue[i]] = [this.data.queue[i], this.data.queue[i - 1]]; this.save(); }),
            this.button('Remove', () => { this.data.queue.splice(i, 1); this.save(); }))),
        React.createElement("h3", null, "Recently selected"),
        React.createElement("p", null, this.data.history.map(x => this.getTrack(x)?.title).filter(Boolean).join(' · ') || 'No history'),
        React.createElement("small", null, "Official videos require network and may be region-restricted. Artist catalog is a small verified starter set.")); }
    lab() { let result; try {
        result = schedule(this.procs, this.algorithm, this.quantum);
    }
    catch (e) {
        result = { error: String(e) };
    } return React.createElement(Fragment, null,
        this.heading('LEARNING CENTER / SIMULATED', 'Operating systems laboratory', 'Single-core scheduling, fixed-block memory allocation and explainable algorithms.'),
        React.createElement("div", { className: "toolbar" },
            React.createElement("select", { value: this.algorithm, onChange: (e) => { this.algorithm = e.target.value; this.step = 0; this.refresh(); } }, ['FCFS', 'SJF', 'RR', 'Priority'].map(x => React.createElement("option", { key: x }, x))),
            React.createElement("label", null,
                "Quantum ",
                React.createElement("input", { type: "number", min: "1", max: "100", value: this.quantum, onChange: (e) => { this.quantum = number(e); this.step = 0; this.refresh(); } })),
            this.button('Sample', () => { this.procs = sample.map(p => ({ ...p })); this.step = 0; this.refresh(); }),
            this.button('+ Process', () => { this.procs.push({ id: 'P' + Date.now().toString().slice(-5), arrival: 0, burst: 4, priority: 1 }); this.refresh(); })),
        React.createElement("table", null,
            React.createElement("thead", null,
                React.createElement("tr", null, ['ID', 'Arrival', 'Burst', 'Priority', ''].map(x => React.createElement("th", { key: x }, x)))),
            React.createElement("tbody", null, this.procs.map((p, i) => React.createElement("tr", { key: i },
                ['id', 'arrival', 'burst', 'priority'].map(k => React.createElement("td", { key: k },
                    React.createElement("input", { type: k === 'id' ? 'text' : 'number', value: p[k], onChange: (e) => { p[k] = k === 'id' ? e.target.value : number(e); this.step = 0; this.refresh(); } }))),
                React.createElement("td", null, this.button('×', () => { this.procs.splice(i, 1); this.step = 0; this.refresh(); })))))),
        result.error ? React.createElement("p", { className: "warning" }, result.error) : React.createElement(Fragment, null,
            React.createElement("div", { className: "toolbar" },
                this.button('▶ Run', () => { clearInterval(this.simTimer); this.step = 0; this.simTimer = window.setInterval(() => { if (this.step >= result.segments.length) {
                    clearInterval(this.simTimer);
                    return;
                } this.step++; this.refresh(); }, 450); }),
                this.button('Pause', () => clearInterval(this.simTimer)),
                this.button('Next step', () => { this.step = Math.min(result.segments.length, this.step + 1); this.refresh(); }),
                this.button('Reset', () => { clearInterval(this.simTimer); this.step = 0; this.refresh(); }),
                this.button('Show all', () => { this.step = result.segments.length; this.refresh(); })),
            React.createElement("div", { className: "gantt" }, result.segments.slice(0, this.step).map((s, i) => React.createElement("div", { key: i, style: { flex: s.end - s.start, background: `hsl(${s.id === 'Idle' ? 0 : (this.procs.findIndex(p => p.id === s.id) * 70 + 330) % 360} ${s.id === 'Idle' ? 0 : 48}% 38%)` } },
                React.createElement("b", null, s.id),
                React.createElement("small", null,
                    s.start,
                    "\u2013",
                    s.end)))),
            React.createElement("p", null,
                "Running: ",
                result.segments[this.step - 1]?.id || 'Not started',
                " \u00B7 Step ",
                this.step,
                "/",
                result.segments.length),
            React.createElement("table", null,
                React.createElement("thead", null,
                    React.createElement("tr", null, ['PID', 'Completion', 'Turnaround', 'Waiting', 'Response'].map(x => React.createElement("th", { key: x }, x)))),
                React.createElement("tbody", null, result.metrics.map(m => React.createElement("tr", { key: m.id }, Object.values(m).map((v, i) => React.createElement("td", { key: i }, String(v))))))),
            React.createElement("div", { className: "stats" },
                React.createElement("div", null,
                    React.createElement("small", null, "Average wait"),
                    React.createElement("strong", null, result.averageWaiting.toFixed(2))),
                React.createElement("div", null,
                    React.createElement("small", null, "Average turnaround"),
                    React.createElement("strong", null, result.averageTurnaround.toFixed(2)))),
            React.createElement("div", { className: "panel" },
                React.createElement("b", null, "Compare identical inputs"),
                ['FCFS', 'SJF', 'RR', 'Priority'].map(a => React.createElement("p", { key: a },
                    a,
                    ": ",
                    schedule(this.procs, a, this.quantum).averageWaiting.toFixed(2),
                    " average waiting units")))),
        React.createElement("details", null,
            React.createElement("summary", null, "Algorithm notes and pseudocode"),
            React.createElement("p", null, "FCFS: select earliest arrival; SJF: select shortest ready burst; Priority: select lowest priority number; RR: execute at most quantum, admit arrivals, append unfinished process to FIFO queue. CPU idles until next arrival."),
            React.createElement("p", null, "Turnaround = completion \u2212 arrival; waiting = turnaround \u2212 burst; response = first execution \u2212 arrival."),
            React.createElement("p", null, "Starvation occurs when higher priority jobs repeatedly precede a waiting job. Aging gradually raises the waiting job's priority.")),
        React.createElement("h2", null, "Memory allocator"),
        React.createElement("p", null, "SIMULATED \u00B7 24 fixed blocks \u00D7 64 bytes. First free blocks are allocated; the last block may contain unused bytes."),
        React.createElement("div", { className: "memory" }, this.blocks.map(b => React.createElement("div", { key: b.id, className: b.owner ? 'used' : '' }, b.owner || b.id))),
        React.createElement("div", { className: "toolbar" },
            React.createElement("input", { placeholder: "Process ID", value: this.memId, onChange: (e) => { this.memId = e.target.value; this.refresh(); } }),
            React.createElement("input", { type: "number", min: "1", value: this.memBytes, onChange: (e) => { this.memBytes = number(e); this.refresh(); } }),
            this.button('Allocate', () => { try {
                const a = allocate(this.blocks, this.memId, this.memBytes);
                this.blocks = a.blocks;
                this.frag[this.memId] = a.fragmentation;
                this.status = 'Allocated';
            }
            catch (e) {
                this.status = String(e);
            } this.refresh(); }),
            this.button('Release', () => { this.blocks = release(this.blocks, this.memId); delete this.frag[this.memId]; this.refresh(); }),
            this.button('Reset', () => { this.blocks = this.blocks.map(b => ({ ...b, owner: null })); this.frag = {}; this.refresh(); })),
        React.createElement("p", null,
            "Used ",
            this.blocks.filter(b => b.owner).length,
            "/24 \u00B7 Internal fragmentation ",
            Object.values(this.frag).reduce((a, b) => a + b, 0),
            " bytes"),
        React.createElement("p", null, this.status)); }
    diagnostics() { const graph = this.deadlocked ? { P1: ['P2'], P2: ['P1'] } : { P1: ['P2'], P2: [] }; return React.createElement(Fragment, null,
        this.heading('SYSTEM / SIMULATED', 'Diagnostics center', 'Reproducible, bounded resource scenarios — never stress physical hardware.'),
        React.createElement("div", { className: "stats" },
            React.createElement("div", null,
                React.createElement("small", null, "Wait-for graph"),
                React.createElement("strong", null, hasCycle(graph) ? 'DEADLOCK' : 'Safe')),
            React.createElement("div", null,
                React.createElement("small", null, "Buffer occupancy"),
                React.createElement("strong", null,
                    this.buffer.length,
                    "/",
                    this.capacity)),
            React.createElement("div", null,
                React.createElement("small", null, "Warnings"),
                React.createElement("strong", null, this.logs.filter(l => l.severity !== 'INFO').length))),
        React.createElement("div", { className: "toolbar" },
            this.button('Deadlock scenario', () => { this.deadlocked = true; this.log('P1 holds audio A, waits B; P2 holds B, waits A.', 'SIMULATED', 'CRITICAL', 'Cancel P2 and release B'); }, 'primary'),
            this.button('Recover / safe ordering', () => { this.deadlocked = false; this.log('Resources released; acquire A before B.'); }),
            this.button('RUN SYSTEM STRESS TEST', () => { this.deadlocked = true; this.log('Priority starvation: P3 waits behind repeated higher-priority arrivals.', 'SIMULATED', 'HIGH', 'Apply aging'); this.log('Audio resources in circular wait.', 'SIMULATED', 'CRITICAL', 'Release resource'); this.buffer = []; this.capacity = 4; this.produce = 1; this.consume = 5; this.bufferTick(); this.log('Resource contention: limited buffer.', 'SIMULATED', 'HIGH', 'Adjust capacity and rates'); })),
        React.createElement("div", { className: "graph" },
            React.createElement("div", null, "P1 \u00B7 holds A"),
            React.createElement("strong", null, "\u2192 waits for \u2192"),
            React.createElement("div", null,
                "P2 \u00B7 ",
                this.deadlocked ? 'holds B' : 'releases B'),
            this.deadlocked && React.createElement("p", null, "\u2190 waits for P1 \u2190")),
        React.createElement("p", null, "Mutual exclusion \u00B7 hold and wait \u00B7 no preemption \u00B7 circular wait. DFS detects a cycle in this single-instance model."),
        React.createElement("h2", null, "FIFO producer\u2013consumer buffer"),
        React.createElement("div", { className: "toolbar" },
            [['Capacity', 'capacity'], ['Produce', 'produce'], ['Consume', 'consume']].map(([label, k]) => React.createElement("label", { key: k },
                label,
                React.createElement("input", { type: "number", min: k === 'capacity' ? 1 : 0, max: "100", value: this[k], onChange: (e) => { this[k] = number(e); if (k === 'capacity')
                        this.buffer = []; this.refresh(); } }))),
            this.button('Step', () => this.bufferTick(), 'primary'),
            this.button('Reset', () => { this.buffer = []; this.under = 0; this.over = 0; this.nextToken = 1; this.refresh(); })),
        React.createElement("div", { className: "memory" }, Array.from({ length: Math.max(0, Math.min(100, this.capacity)) }, (_, i) => React.createElement("div", { key: i, className: i < this.buffer.length ? 'used' : '' }, this.buffer[i] ?? '–'))),
        React.createElement("p", null,
            "Underruns: ",
            this.under,
            " \u00B7 Overruns: ",
            this.over,
            ". Producer appends, consumer removes oldest."),
        React.createElement("h2", null, "Event history"),
        React.createElement("div", { className: "toolbar" },
            this.button('Run check', () => this.log('Browser ' + (navigator.onLine ? 'online' : 'offline') + '; active windows ' + this.wins.length, 'REAL', 'INFO', 'No kernel inspection')),
            this.button('Clear log', () => { this.logs = []; this.refresh(); })),
        this.logs.map((l, i) => React.createElement("div", { className: "log", key: i },
            React.createElement("span", { className: "tag" },
                l.type,
                " \u00B7 ",
                l.severity),
            React.createElement("small", null, l.time),
            React.createElement("b", null, l.message),
            React.createElement("p", null, l.action)))); }
    bufferTick() { try {
        const r = bufferStep(this.buffer, this.capacity, this.produce, this.consume, this.nextToken);
        this.buffer = r.queue;
        this.nextToken = r.next;
        this.over += r.over;
        this.under += r.under;
        if (r.over || r.under)
            this.log(`Buffer: ${r.over} overrun, ${r.under} underrun`, 'SIMULATED', 'MEDIUM', 'Balance producer and consumer');
    }
    catch (e) {
        this.status = String(e);
        this.log(this.status, 'SIMULATED', 'LOW', 'Correct input');
    } this.refresh(); }
    monitor() { return React.createElement(Fragment, null,
        this.heading('SYSTEM / TASK MANAGER', 'Resource overview', 'Real application state, browser storage estimate and explicit simulated memory.'),
        React.createElement("div", { className: "stats" },
            React.createElement("div", null,
                React.createElement("small", null, "Running windows \u00B7 REAL"),
                React.createElement("strong", null, this.wins.length)),
            React.createElement("div", null,
                React.createElement("small", null, "Browser uptime \u00B7 REAL"),
                React.createElement("strong", null, fmt((Date.now() - this.start) / 1000))),
            React.createElement("div", null,
                React.createElement("small", null, "Origin storage \u00B7 ESTIMATED"),
                React.createElement("strong", null, this.storage ? (this.storage.usage / 1048576).toFixed(2) + ' MB' : '—')),
            React.createElement("div", null,
                React.createElement("small", null, "Logical cores \u00B7 reported"),
                React.createElement("strong", null, navigator.hardwareConcurrency || '—'))),
        React.createElement("p", null,
            "CPU utilization: UNAVAILABLE \u00B7 Physical RAM and disk usage: UNAVAILABLE. Reported device memory: ",
            navigator.deviceMemory ? `≈ ${navigator.deviceMemory} GB (ESTIMATED)` : 'UNAVAILABLE',
            ". Origin quota: ",
            this.storage ? (this.storage.quota / 1048576).toFixed(0) + ' MB' : 'UNAVAILABLE',
            "."),
        React.createElement("div", { className: "panel" },
            React.createElement("small", null, "SIMULATED allocated RAM"),
            React.createElement("div", { className: "progress" },
                React.createElement("i", { style: { width: this.blocks.filter(b => b.owner).length / 24 * 100 + '%' } })),
            React.createElement("p", null,
                this.blocks.filter(b => b.owner).length * 64,
                " / 1536 bytes \u00B7 use OS Lab to change")),
        React.createElement("table", null,
            React.createElement("thead", null,
                React.createElement("tr", null,
                    React.createElement("th", null, "App"),
                    React.createElement("th", null, "Status"),
                    React.createElement("th", null, "Actions"))),
            React.createElement("tbody", null, this.wins.map(w => React.createElement("tr", { key: w.id },
                React.createElement("td", null, w.id),
                React.createElement("td", null, w.min ? 'Minimized' : 'Open'),
                React.createElement("td", null,
                    this.button('Focus', () => this.open(w.id)),
                    " ",
                    this.button('Close', () => this.close(w.id))))))),
        React.createElement("p", null,
            "Background audio: ",
            player.status,
            ". Closing music window does not stop playback.")); }
    async startRecord() { if (this.guest)
        return; try {
        if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
            throw Error('Microphone API unavailable');
        this.recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        this.chunks = [];
        this.rec = new MediaRecorder(this.recStream);
        this.rec.ondataavailable = e => { if (e.data.size)
            this.chunks.push(e.data); };
        this.rec.onstop = async () => { const blob = new Blob(this.chunks, { type: this.rec.mimeType }), key = id(); try {
            await blobs('readwrite', key, blob);
            this.data.tracks.push({ id: key, title: this.recName + '.' + (blob.type.includes('webm') ? 'webm' : blob.type.includes('ogg') ? 'ogg' : 'm4a'), artist: 'Recording Studio', album: 'Recordings', kind: 'local', source: 'idb', size: blob.size });
            this.recordStatus = 'Saved to library';
            this.save();
        }
        catch (e) {
            this.recordStatus = String(e);
        }
        finally {
            this.recStream?.getTracks().forEach(t => t.stop());
            this.refresh();
        } };
        this.rec.start();
        this.recordStatus = 'Recording';
        this.refresh();
    }
    catch (e) {
        this.recordStatus = String(e);
        this.log(this.recordStatus, 'REAL', 'LOW', 'Grant microphone access or use local audio');
    } }
    studio() { return React.createElement(Fragment, null,
        this.heading('RECORDING / REAL MICROPHONE', 'Studio sessions', 'Record your own audio with browser permission. Saved takes appear in Music and File Manager.'),
        React.createElement("div", { className: "hero" },
            React.createElement("div", null,
                React.createElement("span", { className: "eyebrow" }, "SESSION 01"),
                React.createElement("h2", null, this.recordStatus),
                React.createElement("p", null, "Local-only audio storage")),
            React.createElement("span", { className: 'record-dot ' + (this.rec?.state === 'recording' ? 'active' : '') })),
        React.createElement("input", { value: this.recName, placeholder: "Recording name", onChange: (e) => { this.recName = e.target.value; this.refresh(); } }),
        React.createElement("div", { className: "toolbar" },
            this.rec?.state === 'recording' ? this.button('Pause', () => { this.rec.pause(); this.recordStatus = 'Paused'; this.refresh(); }) : this.rec?.state === 'paused' ? this.button('Resume', () => { this.rec.resume(); this.recordStatus = 'Recording'; this.refresh(); }) : this.button('● Record', () => this.startRecord(), 'primary'),
            this.rec && this.rec.state !== 'inactive' && this.button('■ Stop & save', () => { this.rec.stop(); this.recordStatus = 'Saving'; this.refresh(); })),
        React.createElement("h3", null, "Recorded takes"),
        this.tracks.filter(t => t.artist === 'Recording Studio').map(this.trackRow),
        React.createElement("p", null, "Multitrack overdubbing and MIDI note editor: unavailable in this edition. Export supports non-destructive start/end trimming.")); }
    mixer() { return React.createElement(Fragment, null,
        this.heading('AUDIO ENGINE / REAL LOCAL SIGNAL', 'Mixing desk', 'Gain, stereo pan and three-band EQ applied to local playback only.'),
        React.createElement("div", { className: "hero" },
            React.createElement("div", null,
                React.createElement("span", { className: "eyebrow" }, "SIGNAL CHAIN"),
                React.createElement("h2", null, player.track?.title || 'No active source'),
                React.createElement("p", null, "Source \u2192 EQ \u2192 gain \u2192 pan \u2192 analyser \u2192 output"),
                this.button('Play test audio', () => this.play(catalog[0]), 'primary')),
            this.spectrum()),
        React.createElement("div", { className: "mixer" },
            [['Bass', 0], ['Mid', 1], ['Treble', 2]].map(([l, i]) => React.createElement("div", { className: "channel", key: l },
                React.createElement("b", null, l),
                React.createElement("input", { type: "range", min: "-12", max: "12", step: "1", value: this.eq[i], onChange: (e) => { this.eq[i] = number(e); if (player.eq[i])
                        player.eq[i].gain.value = this.eq[i]; this.refresh(); } }),
                React.createElement("strong", null,
                    this.eq[i],
                    " dB"))),
            React.createElement("div", { className: "channel" },
                React.createElement("b", null, "Gain"),
                React.createElement("input", { type: "range", min: "0", max: "1", step: ".01", value: this.gain, onChange: (e) => { this.gain = number(e); if (player.gain)
                        player.gain.gain.value = this.gain; this.refresh(); } }),
                React.createElement("strong", null,
                    Math.round(this.gain * 100),
                    "%")),
            React.createElement("div", { className: "channel" },
                React.createElement("b", null, "Pan"),
                React.createElement("input", { type: "range", min: "-1", max: "1", step: ".01", value: this.pan, onChange: (e) => { this.pan = number(e); if (player.pan)
                        player.pan.pan.value = this.pan; this.refresh(); } }),
                React.createElement("strong", null, this.pan.toFixed(2)))),
        React.createElement("div", { className: "toolbar" },
            this.button('Flat / bypass', () => { this.eq = [0, 0, 0]; player.eq.forEach(n => n.gain.value = 0); this.refresh(); }),
            this.button('Warm preset', () => { this.eq = [4, 0, -2]; player.eq.forEach((n, i) => n.gain.value = this.eq[i]); this.refresh(); }),
            this.button('Mute / unmute', () => { this.gain = this.gain ? 0 : 1; if (player.gain)
                player.gain.gain.value = this.gain; this.refresh(); })),
        React.createElement("p", null,
            "Actual AudioContext sample rate: ",
            player.context?.sampleRate || 'Not initialized',
            " Hz \u00B7 Reverb, multitrack mix, bit-perfect output and hardware buffer control unavailable.")); }
    files() { return React.createElement(Fragment, null,
        this.heading('STORAGE / LOCAL', 'File manager', 'Virtual library · imported files and recordings stay in IndexedDB.'),
        React.createElement("label", { className: "button primary" },
            "Import audio",
            React.createElement("input", { type: "file", multiple: true, hidden: true, accept: "audio/*", onChange: (e) => this.importFiles(e.target.files) })),
        React.createElement("div", { className: "toolbar" },
            React.createElement("input", { placeholder: "Search library", value: this.query, onChange: (e) => { this.query = e.target.value; this.refresh(); } }),
            this.button('Sort A–Z', () => { this.data.tracks.sort((a, b) => a.title.localeCompare(b.title)); this.save(); })),
        React.createElement("table", null,
            React.createElement("thead", null,
                React.createElement("tr", null,
                    React.createElement("th", null, "Name"),
                    React.createElement("th", null, "Folder"),
                    React.createElement("th", null, "Size"),
                    React.createElement("th", null, "Actions"))),
            React.createElement("tbody", null, this.tracks.filter(t => t.kind === 'local' && t.title.toLowerCase().includes(this.query.toLowerCase())).map(t => React.createElement("tr", { key: t.id },
                React.createElement("td", null, t.title),
                React.createElement("td", null, t.album),
                React.createElement("td", null, t.size ? (t.size / 1024).toFixed(1) + ' KB' : 'Bundled'),
                React.createElement("td", null,
                    this.button('Play', () => this.play(t)),
                    " ",
                    t.id !== 'test' && React.createElement(Fragment, null,
                        this.button('Rename', () => { const n = prompt('File name', t.title); if (n?.trim()) {
                            t.title = n;
                            this.save();
                        } }),
                        " ",
                        this.button('Trash', () => { if (this.guest)
                            return; if (player.track?.id === t.id)
                            player.stop(); this.data.trash.push(t); this.data.tracks = this.data.tracks.filter(x => x.id !== t.id); this.save(); }))))))),
        React.createElement("h3", null, "Recycle bin"),
        this.data.trash.map(t => React.createElement("div", { className: "line", key: t.id },
            t.title,
            this.button('Restore', () => { this.data.trash = this.data.trash.filter(x => x.id !== t.id); this.data.tracks.push(t); this.save(); }),
            this.button('Delete forever', async () => { if (!this.guest && confirm('Permanently delete this internal audio file?')) {
                await blobs('readwrite', t.id);
                this.data.trash = this.data.trash.filter(x => x.id !== t.id);
                this.save();
            } }))),
        React.createElement("h3", null, "Export history"),
        React.createElement("p", null, this.data.exports.join(' · ') || 'No exports yet')); }
    analytics() { let r; try {
        r = revenue(this.streams, this.rate, this.share);
    }
    catch (e) {
        r = { error: String(e) };
    } return React.createElement(Fragment, null,
        this.heading('ANALYTICS / ESTIMATED', 'Music economics', 'No verified artist stream totals available. Calculate transparent royalty scenarios using your own assumptions.'),
        React.createElement("div", { className: "stats" },
            React.createElement("div", null,
                React.createElement("small", null, "Streams \u00B7 user input"),
                React.createElement("strong", null, this.streams.toLocaleString())),
            React.createElement("div", null,
                React.createElement("small", null, "Estimated gross"),
                React.createElement("strong", null, r.error ? '—' : `${this.currency} ${r.gross.toFixed(2)}`)),
            React.createElement("div", null,
                React.createElement("small", null, "Estimated net"),
                React.createElement("strong", null, r.error ? '—' : `${this.currency} ${r.net.toFixed(2)}`))),
        React.createElement("div", { className: "formgrid" },
            [['Streams', 'streams', 1], ['Rate per stream', 'rate', .0001], ['Revenue share %', 'share', 1]].map(([label, k, step]) => React.createElement("label", { key: k },
                label,
                React.createElement("input", { type: "number", min: "0", step: step, value: this[k], onChange: (e) => { this[k] = number(e); this.refresh(); } }))),
            React.createElement("label", null,
                "Currency of entered rate",
                React.createElement("select", { value: this.currency, onChange: (e) => { this.currency = e.target.value; this.refresh(); } }, ['USD', 'EUR', 'VND'].map(c => React.createElement("option", { key: c }, c))))),
        r.error ? React.createElement("p", { className: "warning" }, r.error) : React.createElement(Fragment, null,
            React.createElement("div", { className: "panel" },
                React.createElement("b", null, "Revenue scenarios"),
                [.5, 1, 1.5].map(m => React.createElement("div", { className: "bar-row", key: m },
                    React.createElement("span", null,
                        m,
                        "\u00D7 rate"),
                    React.createElement("div", null,
                        React.createElement("i", { style: { width: m / 1.5 * 100 + '%' } })),
                    React.createElement("b", null, (r.net * m).toFixed(2))))),
            this.button('Export CSV', () => download(new Blob([`streams,rate,share,currency,gross,net,source\n${this.streams},${this.rate},${this.share},${this.currency},${r.gross},${r.net},user estimate\n`], { type: 'text/csv' }), 'revenue.csv'), 'primary')),
        React.createElement("p", null, "Gross = streams \u00D7 rate. Net = gross \u00D7 share / 100. Actual royalties depend on territory, contracts and platform. Changing currency changes the assumed unit, not the exchange rate."),
        React.createElement("h3", null, "Verified platform statistics"),
        React.createElement("table", null,
            React.createElement("tbody", null, artists.map(a => React.createElement("tr", { key: a },
                React.createElement("td", null, a),
                React.createElement("td", null, "UNAVAILABLE")))))); }
    async getWeather() { this.weatherStatus = 'Loading…'; this.weather = null; this.refresh(); try {
        const g = await fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(this.city) + '&count=1').then(r => { if (!r.ok)
            throw Error('Geocoding failed'); return r.json(); });
        if (!g.results?.length)
            throw Error('City not found');
        const a = g.results[0], w = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${a.latitude}&longitude=${a.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto`).then(r => { if (!r.ok)
            throw Error('Forecast failed'); return r.json(); });
        this.weather = { ...w, city: a.name + ', ' + a.country };
        this.weatherStatus = 'REAL · fetched ' + new Date().toLocaleTimeString();
    }
    catch (e) {
        this.weatherStatus = 'UNAVAILABLE · ' + String(e);
    } this.refresh(); }
    weatherTime() { return React.createElement(Fragment, null,
        this.heading('WORLD / LIVE CLOCK', 'Weather & time', Intl.DateTimeFormat().resolvedOptions().timeZone),
        React.createElement("div", { className: "hero" },
            React.createElement("div", null,
                React.createElement("h2", null, new Date().toLocaleTimeString()),
                React.createElement("p", null, new Date().toLocaleDateString(undefined, { dateStyle: 'full' }))),
            React.createElement("div", null, ['Asia/Seoul', 'Europe/London', 'America/New_York'].map(z => React.createElement("p", { key: z },
                z,
                " \u00B7 ",
                new Date().toLocaleTimeString('en', { timeZone: z, hour: '2-digit', minute: '2-digit' }))))),
        React.createElement("div", { className: "toolbar" },
            React.createElement("input", { value: this.city, onChange: (e) => { this.city = e.target.value; this.refresh(); } }),
            this.button('Get weather', () => this.getWeather(), 'primary')),
        React.createElement("p", null, this.weatherStatus),
        this.weather && React.createElement(Fragment, null,
            React.createElement("div", { className: "stats" },
                React.createElement("div", null,
                    React.createElement("small", null, this.weather.city),
                    React.createElement("strong", null,
                        this.weather.current.temperature_2m,
                        " \u00B0C")),
                React.createElement("div", null,
                    React.createElement("small", null, "Humidity"),
                    React.createElement("strong", null,
                        this.weather.current.relative_humidity_2m,
                        "%")),
                React.createElement("div", null,
                    React.createElement("small", null, "Wind"),
                    React.createElement("strong", null,
                        this.weather.current.wind_speed_10m,
                        " km/h"))),
            React.createElement("table", null,
                React.createElement("thead", null,
                    React.createElement("tr", null,
                        React.createElement("th", null, "Day"),
                        React.createElement("th", null, "Low / high"),
                        React.createElement("th", null, "Rain %"))),
                React.createElement("tbody", null, this.weather.daily.time.map((d, i) => React.createElement("tr", { key: d },
                    React.createElement("td", null, d),
                    React.createElement("td", null,
                        this.weather.daily.temperature_2m_min[i],
                        " / ",
                        this.weather.daily.temperature_2m_max[i],
                        " \u00B0C"),
                    React.createElement("td", null, this.weather.daily.precipitation_probability_max[i]))))),
            React.createElement("small", null, "Open-Meteo")),
        React.createElement("h3", null,
            "Stopwatch \u00B7 ",
            fmt((this.stopwatch + (this.swStart ? Date.now() - this.swStart : 0)) / 1000)),
        React.createElement("div", { className: "toolbar" },
            this.button(this.swStart ? 'Pause' : 'Start', () => { if (this.swStart) {
                this.stopwatch += Date.now() - this.swStart;
                this.swStart = 0;
            }
            else
                this.swStart = Date.now(); this.refresh(); }),
            this.button('Reset', () => { this.swStart = 0; this.stopwatch = 0; this.refresh(); })),
        React.createElement("h3", null,
            "Countdown \u00B7 ",
            this.endTime ? fmt(Math.max(0, (this.endTime - Date.now()) / 1000)) : this.alarm ? 'Finished' : 'Ready'),
        React.createElement("div", { className: "toolbar" },
            React.createElement("input", { type: "number", min: "1", value: this.countdown, onChange: (e) => { this.countdown = number(e); this.refresh(); } }),
            this.button('Start seconds', () => { if (this.countdown > 0 && Number.isFinite(this.countdown)) {
                this.endTime = Date.now() + this.countdown * 1000;
                this.alarm = false;
                this.refresh();
            } }),
            this.button('Cancel', () => { this.endTime = 0; this.alarm = false; this.refresh(); }))); }
    exportAudio() { return React.createElement(Fragment, null,
        this.heading('EXPORT / REAL PCM WAV', 'Audio export', 'Export local or recorded audio only. No copyrighted streaming downloads.'),
        React.createElement("div", { className: "formgrid" },
            React.createElement("label", null,
                "Source",
                React.createElement("select", { value: this.selectedExport, onChange: (e) => { this.selectedExport = e.target.value; this.refresh(); } }, this.tracks.filter(t => t.kind === 'local').map(t => React.createElement("option", { key: t.id, value: t.id }, t.title)))),
            React.createElement("label", null,
                "Start (seconds)",
                React.createElement("input", { type: "number", min: "0", step: ".1", value: this.clipStart, onChange: (e) => { this.clipStart = number(e); this.refresh(); } })),
            React.createElement("label", null,
                "End (seconds)",
                React.createElement("input", { type: "number", min: ".1", step: ".1", value: this.clipEnd, onChange: (e) => { this.clipEnd = number(e); this.refresh(); } }))),
        React.createElement("div", { className: "panel" },
            React.createElement("h2", null, "WAV \u00B7 16-bit PCM"),
            React.createElement("p", null, "Original decoded channel count and browser-decoded sample rate. MP3 and AIFF encoders unavailable."),
            this.button('Generate & download WAV', async () => { try {
                const t = this.getTrack(this.selectedExport);
                if (!t)
                    throw Error('Source missing');
                const b = await player.wav(t, this.clipStart, this.clipEnd);
                const name = t.title.replace(/[^\w .-]/g, '_') + '.wav';
                download(b, name);
                this.data.exports.push(name);
                this.status = `Exported ${b.size.toLocaleString()} bytes`;
                this.save();
            }
            catch (e) {
                this.status = String(e);
                this.refresh();
            } }, 'primary'),
            React.createElement("p", null, this.status))); }
    async connectMidi() { try {
        if (!navigator.requestMIDIAccess)
            throw Error('Web MIDI unavailable');
        const access = await navigator.requestMIDIAccess();
        const update = () => { this.midi = Array.from(access.inputs.values()).map((i) => { i.onmidimessage = (e) => { this.midiEvents.unshift(Array.from(e.data).join(' · ')); this.midiEvents = this.midiEvents.slice(0, 20); this.refresh(); }; return i.name; }).join(', ') || 'No input devices'; this.refresh(); };
        access.onstatechange = update;
        update();
    }
    catch (e) {
        this.midi = String(e);
        this.refresh();
    } }
    midiPanel() { return React.createElement(Fragment, null,
        this.heading('DEVICES / CAPABILITY-DEPENDENT', 'MIDI & plugins', 'MIDI permission and compatible devices required.'),
        React.createElement("p", null, this.midi),
        this.button('Connect MIDI', () => this.connectMidi(), 'primary'),
        React.createElement("h3", null, "Activity \u00B7 status, note, velocity bytes"),
        this.midiEvents.map((s, i) => React.createElement("p", { key: i }, s)),
        React.createElement("h3", null, "Processing plugins"),
        React.createElement("p", null, "Functional: three-band EQ, gain, stereo pan. Open Mixer."),
        this.button('Open Mixer', () => this.open('Mixer')),
        React.createElement("p", null, "Compressor, reverb, delay and instruments are not implemented; no inactive demo knobs.")); }
    settings() { return React.createElement(Fragment, null,
        this.heading('PREFERENCES / LOCAL', 'Settings & security', 'Desktop customization, application permissions and versioned backup.'),
        React.createElement("div", { className: "formgrid" },
            React.createElement("label", null,
                "Appearance",
                React.createElement("select", { value: this.data.theme, onChange: (e) => { this.data.theme = e.target.value; this.save(); } },
                    React.createElement("option", null, "dark"),
                    React.createElement("option", null, "light"))),
            React.createElement("label", null,
                "Accent",
                React.createElement("input", { type: "color", value: this.data.accent, onChange: (e) => { this.data.accent = e.target.value; this.save(); } })),
            React.createElement("label", null,
                "System profile",
                React.createElement("select", { value: this.data.profile, onChange: (e) => { this.data.profile = e.target.value; this.save(); if (this.data.profile === 'Home Hi-Fi')
                        this.open('Music'); } }, ['Standard Desktop', 'Home Hi-Fi', 'Low Resource'].map(x => React.createElement("option", { key: x }, x)))),
            React.createElement("label", null,
                "Application profile",
                React.createElement("select", { value: this.guest ? 'Guest' : 'Administrator', onChange: (e) => { this.guest = e.target.value === 'Guest'; this.refresh(); } },
                    React.createElement("option", null, "Administrator"),
                    React.createElement("option", null, "Guest")))),
        React.createElement("p", null, "Guest is a simulated profile (recording and permanent deletion restricted), not secure authentication."),
        React.createElement("h3", null, "Audio capabilities"),
        React.createElement("p", null,
            "Actual sample rate: ",
            player.context?.sampleRate || 'Not initialized',
            " \u00B7 Base latency: ",
            player.context ? Math.round(player.context.baseLatency * 1000) + ' ms' : 'UNAVAILABLE',
            " \u00B7 Output devices: browser default."),
        React.createElement("h3", null, "Data backup"),
        React.createElement("p", null, "JSON includes settings, favorites, playlists and metadata only; audio blobs are not included. Use Audio Export for individual recordings."),
        React.createElement("div", { className: "toolbar" },
            this.button('Download JSON', () => download(new Blob([JSON.stringify(this.data, null, 2)], { type: 'application/json' }), 'jisoo-backup.json'), 'primary'),
            React.createElement("label", { className: "button" },
                "Restore JSON",
                React.createElement("input", { type: "file", accept: "application/json", hidden: true, onChange: async (e) => { try {
                        if (this.guest)
                            throw Error('Guest restrictions');
                        const d = JSON.parse(await e.target.files[0].text());
                        if (d.version !== 1 || !Array.isArray(d.playlists) || !Array.isArray(d.favorites) || !Array.isArray(d.queue) || !d.playlists.every(p => typeof p.name === 'string' && Array.isArray(p.ids) && p.ids.every(x => typeof x === 'string')) || ![...d.favorites, ...d.queue].every(x => typeof x === 'string'))
                            throw Error('Invalid backup');
                        if (confirm('Restore playlists and appearance? Local audio remains unchanged.')) {
                            this.data = { ...this.data, playlists: d.playlists, favorites: d.favorites, queue: d.queue, theme: d.theme === 'light' ? 'light' : 'dark', accent: /^#[\da-f]{6}$/i.test(d.accent) ? d.accent : '#d6b15e' };
                            this.save();
                            this.status = 'Restored';
                        }
                    }
                    catch (err) {
                        this.status = String(err);
                        this.refresh();
                    } } }))),
        React.createElement("p", null, this.status),
        React.createElement("h3", null, "External services"),
        React.createElement("p", null, "YouTube official embed requires network. Open-Meteo weather requires network. No credentials or cloud storage. MPD, NAS and DAC control are optional future extensions.")); }
    content(id) { switch (id) {
        case 'Music': return this.music();
        case 'Lab': return this.lab();
        case 'Diagnostics': return this.diagnostics();
        case 'Monitor': return this.monitor();
        case 'Studio': return this.studio();
        case 'Mixer': return this.mixer();
        case 'Files': return this.files();
        case 'Analytics': return this.analytics();
        case 'Weather': return this.weatherTime();
        case 'Export': return this.exportAudio();
        case 'MIDI': return this.midiPanel();
        case 'Settings': return this.settings();
    } }
    render() { const time = new Date(); return React.createElement("div", { className: 'os ' + this.data.theme + (this.data.profile === 'Low Resource' ? ' low' : ''), style: { '--accent': this.data.accent } }, !this.entered ? React.createElement("div", { className: "welcome" },
        React.createElement("div", { className: "orb" },
            React.createElement("img", { src: "https://ygfamily.com/contents/images/2026/02/JISOO.jpg", alt: "Jisoo of BLACKPINK" })),
        React.createElement("span", { className: "eyebrow" }, "MUSIC OPERATING SYSTEM / 2.0"),
        React.createElement("h1", null,
            "JISOO",
            React.createElement("span", null, " MUSIC")),
        React.createElement("p", null, "A space for sound, systems and discovery."),
        this.button('ENTER JISOO OS →', () => { this.entered = true; this.open('Music'); }, 'primary enter'),
        React.createElement("small", null, "IBDP YEAR 1 \u00B7 EDUCATIONAL WEB OS \u00B7 LOCAL FIRST")) : React.createElement(Fragment, null,
        React.createElement("header", { className: "menubar" },
            React.createElement("b", null, "\u25C8 JISOO MUSIC APP"),
            this.button('Applications', () => { this.launcher = !this.launcher; this.refresh(); }),
            this.button('Show desktop', () => { this.wins.forEach(w => w.min = true); this.refresh(); }),
            React.createElement("span", { className: "spacer" }),
            React.createElement("span", { className: "desktop-only" },
                navigator.onLine ? '● Online' : '○ Offline',
                " \u00B7 ",
                this.wins.length,
                " apps"),
            this.button('⚙', () => this.open('Settings')),
            this.button('♧ ' + this.logs.length, () => { this.notifications = !this.notifications; this.refresh(); }),
            React.createElement("span", null,
                time.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
                " \u00B7 ",
                time.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }))),
        React.createElement("main", { className: "desktop" },
            React.createElement("div", { className: "wall" },
                React.createElement("div", { className: "wall-ring" }),
                React.createElement("div", { className: "wall-text" },
                    React.createElement("span", { className: "eyebrow" }, "JISOO MUSIC APP"),
                    React.createElement("h1", null,
                        "Listen.",
                        React.createElement("br", null),
                        "Create.",
                        React.createElement("br", null),
                        "Understand."),
                    React.createElement("p", null, "THE SOUND OF SYSTEMS"))),
            React.createElement("div", { className: "shortcuts" }, apps.slice(0, 6).map(([id, icon, label]) => React.createElement("button", { key: id, onClick: () => this.open(id) },
                React.createElement("span", null, icon),
                React.createElement("small", null, label))))),
        this.wins.map(w => React.createElement("section", { key: w.id, className: 'window ' + (w.max ? 'max' : ''), style: { left: w.x, top: w.y, width: w.w, height: w.h, zIndex: w.z + 10, display: w.min ? 'none' : 'flex' }, onMouseDown: () => { if (this.wins.some(x => x.z > w.z && !x.min))
                this.focus(w.id); } },
            React.createElement("div", { className: "windowbar", onMouseDown: (e) => this.drag(e, w), onDoubleClick: () => { w.max = !w.max; this.refresh(); } },
                React.createElement("div", { className: "traffic", onMouseDown: (e) => e.stopPropagation() },
                    this.button('×', () => this.close(w.id), 'close'),
                    this.button('−', () => { w.min = true; this.refresh(); }, 'min'),
                    this.button('□', () => { w.max = !w.max; this.refresh(); }, 'maxbtn')),
                React.createElement("b", null, apps.find(a => a[0] === w.id)?.[2]),
                React.createElement("span", { className: "spacer" }),
                this.button('◧', () => { w.max = false; w.x = 6; w.y = 42; w.w = window.innerWidth / 2 - 9; w.h = window.innerHeight - 145; this.refresh(); }, 'snap'),
                this.button('◨', () => { w.max = false; w.x = window.innerWidth / 2 + 3; w.y = 42; w.w = window.innerWidth / 2 - 9; w.h = window.innerHeight - 145; this.refresh(); }, 'snap')),
            React.createElement("div", { className: "windowbody" }, this.content(w.id)),
            React.createElement("div", { className: "resize", onMouseDown: (e) => this.drag(e, w, true) }))),
        this.launcher && React.createElement("div", { className: "launcher" },
            React.createElement("h2", null, "Applications"),
            React.createElement("input", { placeholder: "Find an application", value: this.search, onChange: (e) => { this.search = e.target.value; this.refresh(); } }),
            React.createElement("div", { className: "appgrid" }, apps.filter(a => a[2].toLowerCase().includes(this.search.toLowerCase())).map(([id, icon, label]) => React.createElement("button", { key: id, onClick: () => this.open(id) },
                React.createElement("span", null, icon),
                label)))),
        this.notifications && React.createElement("div", { className: "notification" },
            React.createElement("h3", null, "Notification center"),
            React.createElement("p", null,
                player.track?.title || 'No track',
                " \u00B7 ",
                player.status),
            React.createElement("p", null,
                "Studio: ",
                this.recordStatus),
            this.logs.slice(0, 6).map((l, i) => React.createElement("p", { key: i },
                l.severity,
                " \u00B7 ",
                l.message))),
        React.createElement("div", { className: "miniplayer" },
            React.createElement("div", { className: "mini-title" },
                React.createElement("span", { className: "mini-art" }, "\u266B"),
                React.createElement("div", null,
                    React.createElement("b", null, player.track?.title || 'Ready to listen'),
                    React.createElement("small", null, player.status))),
            React.createElement("div", { className: "transport" },
                this.button('⏮', () => this.prev()),
                this.button(player.status === 'Playing' ? 'Ⅱ' : '▶', () => player.track ? player.toggle() : this.play(catalog[0]), 'primary'),
                this.button('⏭', () => this.next()),
                this.button(this.shuffle ? 'Shuffle ✓' : 'Shuffle', () => { this.shuffle = !this.shuffle; this.refresh(); }, 'desktop-only'),
                this.button(this.repeat ? 'Repeat ✓' : 'Repeat', () => { this.repeat = !this.repeat; this.refresh(); }, 'desktop-only')),
            React.createElement("div", { className: "seek" },
                React.createElement("small", null, fmt(player.time)),
                React.createElement("input", { "aria-label": "Seek", type: "range", min: "0", max: player.duration || 1, step: ".1", value: player.time, disabled: !player.duration, onChange: (e) => player.seek(number(e)) }),
                React.createElement("small", null, fmt(player.duration))),
            React.createElement("div", { className: "volume" },
                React.createElement("span", null, "\u25D6"),
                React.createElement("input", { "aria-label": "Volume", type: "range", min: "0", max: "1", step: ".01", value: player.volume, onChange: (e) => { player.setVolume(number(e)); this.data.volume = player.volume; this.save(); } }))),
        React.createElement("footer", { className: "dock" }, apps.map(([id, icon, label]) => React.createElement("button", { title: label, "aria-label": label, key: id, onClick: () => this.open(id), className: this.wins.some(w => w.id === id) ? 'running' : '' },
            React.createElement("span", null, icon),
            React.createElement("small", null, id)))))); }
}
class DesktopErrorBoundary extends React.Component {
    state = { error: '' };
    componentDidCatch(error) { console.error('JISOO OS desktop error', error); this.setState({ error: String(error) }); }
    render() { return this.state.error ? React.createElement("div", { className: "welcome" },
        React.createElement("h1", null, "Desktop error"),
        React.createElement("p", null, this.state.error),
        React.createElement("button", { className: "primary", onClick: () => location.reload() }, "Reload Jisoo Music App"),
        React.createElement("p", null, "Open the browser console for details. Your saved data has not been deleted.")) : this.props.children; }
}
ReactDOM.render(React.createElement(DesktopErrorBoundary, null,
    React.createElement(OS, null)), document.getElementById('root'));
