export const artists = ['JISOO', 'JENNIE', 'ROSÉ', 'LISA', 'BLACKPINK'];
export const catalog = [{ id: 'test', title: 'Studio Test — Original ambient', artist: 'JISOO OS Lab', album: 'Test audio', kind: 'local', source: '/music/test.wav' }, ...[
        ['JISOO', 'FLOWER', 'ME', 'YudHcBIxlYw'], ['JENNIE', 'SOLO', 'SOLO', 'b73BI9eUkjM'], ['ROSÉ', 'On The Ground', 'R', 'CKZvWhCqx1s'], ['LISA', 'LALISA', 'LALISA', 'awkkyBH2zEo'], ['BLACKPINK', 'DDU-DU DDU-DU', 'SQUARE UP', 'IHNzOHi8sJs']
    ].map(([artist, title, album, source]) => ({ id: source, artist, title, album, kind: 'youtube', source }))];
export function download(blob, name) { const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 3000); }
function db() { return new Promise((resolve, reject) => { const r = indexedDB.open('jisoo-os', 1); r.onupgradeneeded = () => r.result.createObjectStore('audio'); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); }); }
export async function blobs(mode, id, value) { const d = await db(); return new Promise((resolve, reject) => { const t = d.transaction('audio', mode), s = t.objectStore('audio'); const r = mode === 'readonly' ? s.get(id) : value ? s.put(value, id) : s.delete(id); t.oncomplete = () => { d.close(); resolve(r.result); }; t.onerror = () => { d.close(); reject(t.error); }; }); }
export class Player {
    audio = new Audio();
    context;
    gain;
    pan;
    eq = [];
    analyser;
    yt;
    track;
    status = 'Ready';
    volume = .75;
    onChange = () => { };
    onEnded = () => { };
    url = '';
    token = 0;
    api;
    timer = 0;
    providerReady = false;
    constructor() { this.audio.preload = 'metadata'; this.audio.volume = this.volume; for (const e of ['play', 'pause', 'ended', 'error', 'loadedmetadata', 'timeupdate', 'waiting'])
        this.audio.addEventListener(e, () => { if (this.track?.kind !== 'local')
            return; this.status = e === 'error' ? 'Playback failed' : e === 'play' ? 'Playing' : e === 'pause' ? 'Paused' : e === 'waiting' ? 'Buffering' : e === 'ended' ? 'Ended' : this.status; this.onChange(); if (e === 'ended')
            this.onEnded(); }); document.getElementById('provider-stop').onclick = () => this.stop(); }
    initAudio() { if (!this.context) {
        this.context = new AudioContext();
        const source = this.context.createMediaElementSource(this.audio);
        this.gain = this.context.createGain();
        this.pan = this.context.createStereoPanner();
        this.analyser = this.context.createAnalyser();
        this.analyser.fftSize = 256;
        this.eq = [['lowshelf', 200], ['peaking', 1000], ['highshelf', 5000]].map(([type, f]) => { const n = this.context.createBiquadFilter(); n.type = type; n.frequency.value = Number(f); return n; });
        source.connect(this.eq[0]);
        this.eq[0].connect(this.eq[1]);
        this.eq[1].connect(this.eq[2]);
        this.eq[2].connect(this.gain);
        this.gain.connect(this.pan);
        this.pan.connect(this.analyser);
        this.analyser.connect(this.context.destination);
    } return this.context.resume(); }
    stop() { this.token++; this.track = undefined; this.audio.pause(); this.audio.removeAttribute('src'); this.audio.load(); if (this.url)
        URL.revokeObjectURL(this.url); this.url = ''; clearInterval(this.timer); if (this.yt) {
        try {
            this.yt.destroy();
        }
        catch { }
        this.yt = null;
    } this.providerReady = false; document.getElementById('provider').hidden = true; this.track = undefined; this.status = 'Stopped'; this.onChange(); }
    async play(t) { this.stop(); this.track = t; this.status = 'Loading'; const token = this.token; this.onChange(); try {
        if (t.kind === 'local') {
            await this.initAudio();
            const b = t.source === 'idb' ? await blobs('readonly', t.id) : null;
            if (token !== this.token)
                return;
            if (t.source === 'idb' && !b)
                throw Error('Stored file missing');
            this.url = b ? URL.createObjectURL(b) : '';
            this.audio.src = this.url || t.source;
            await this.audio.play();
        }
        else {
            const panel = document.getElementById('provider');
            panel.hidden = false;
            document.getElementById('official-link').href = 'https://www.youtube.com/watch?v=' + t.source;
            await this.loadAPI();
            if (token !== this.token)
                return;
            document.getElementById('youtube-target')?.remove();
            const target = document.createElement('div');
            target.id = 'youtube-target';
            panel.insertBefore(target, document.getElementById('official-link'));
            this.yt = new window.YT.Player(target, { width: '320', height: '200', videoId: t.source, playerVars: { origin: location.origin, playsinline: 1 }, events: { onReady: () => { if (token !== this.token)
                        return; this.providerReady = true; this.yt.setVolume(this.volume * 100); this.status = 'Press Play on official player'; this.onChange(); }, onStateChange: (e) => { if (token !== this.token)
                        return; this.status = { 0: 'Ended', 1: 'Playing', 2: 'Paused', 3: 'Buffering', 5: 'Ready' }[e.data] || 'Ready'; this.onChange(); if (e.data === 0)
                        this.onEnded(); }, onError: () => { this.status = 'Embed unavailable — open official link'; this.onChange(); } } });
            this.timer = window.setInterval(() => { if (this.providerReady)
                this.onChange(); }, 500);
        }
    }
    catch (e) {
        if (token === this.token) {
            this.status = t.kind === 'youtube' ? 'Provider unavailable — open official link' : String(e);
            this.onChange();
        }
    } }
    loadAPI() { if (window.YT?.Player)
        return Promise.resolve(); if (!this.api)
        this.api = new Promise((resolve, reject) => { const timeout = setTimeout(() => { this.api = undefined; reject(Error('Provider timeout')); }, 9000); window.onYouTubeIframeAPIReady = () => { clearTimeout(timeout); resolve(); }; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { clearTimeout(timeout); s.remove(); this.api = undefined; reject(Error('Network error')); }; document.head.append(s); }); return this.api; }
    toggle() { if (this.track?.kind === 'local') {
        if (this.audio.paused) {
            this.initAudio();
            this.audio.play().catch(e => { this.status = String(e); this.onChange(); });
        }
        else
            this.audio.pause();
    }
    else if (this.providerReady) {
        this.status === 'Playing' ? this.yt.pauseVideo() : this.yt.playVideo();
    } }
    get time() { return this.track?.kind === 'local' ? this.audio.currentTime : this.providerReady ? this.yt.getCurrentTime() || 0 : 0; }
    get duration() { return this.track?.kind === 'local' ? (Number.isFinite(this.audio.duration) ? this.audio.duration : 0) : this.providerReady ? this.yt.getDuration() || 0 : 0; }
    seek(n) { if (this.track?.kind === 'local')
        this.audio.currentTime = n;
    else if (this.providerReady)
        this.yt.seekTo(n, true); }
    setVolume(v) { this.volume = v; this.audio.volume = v; if (this.providerReady)
        this.yt.setVolume(v * 100); this.onChange(); }
    async source(t) { if (t.kind !== 'local')
        throw Error('Only local audio can be exported'); return t.source === 'idb' ? await blobs('readonly', t.id) : await (await fetch(t.source)).blob(); }
    async wav(t, start = 0, end = Infinity) { const b = await this.source(t), ctx = new AudioContext(); try {
        const a = await ctx.decodeAudioData(await b.arrayBuffer()), first = Math.min(a.length, Math.max(0, Math.floor(start * a.sampleRate))), last = Math.min(a.length, Math.floor(end * a.sampleRate)), frames = last - first;
        if (frames <= 0)
            throw Error('Invalid clip range');
        const ch = a.numberOfChannels, data = new ArrayBuffer(44 + frames * ch * 2), v = new DataView(data);
        const text = (i, s) => [...s].forEach((c, k) => v.setUint8(i + k, c.charCodeAt(0)));
        text(0, 'RIFF');
        v.setUint32(4, data.byteLength - 8, true);
        text(8, 'WAVE');
        text(12, 'fmt ');
        v.setUint32(16, 16, true);
        v.setUint16(20, 1, true);
        v.setUint16(22, ch, true);
        v.setUint32(24, a.sampleRate, true);
        v.setUint32(28, a.sampleRate * ch * 2, true);
        v.setUint16(32, ch * 2, true);
        v.setUint16(34, 16, true);
        text(36, 'data');
        v.setUint32(40, data.byteLength - 44, true);
        let offset = 44;
        for (let i = first; i < last; i++)
            for (let c = 0; c < ch; c++) {
                v.setInt16(offset, Math.round(Math.max(-1, Math.min(1, a.getChannelData(c)[i])) * 32767), true);
                offset += 2;
            }
        return new Blob([data], { type: 'audio/wav' });
    }
    finally {
        await ctx.close();
    } }
}
