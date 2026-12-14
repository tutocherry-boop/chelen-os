export function schedule(input, algorithm, quantum = 2) {
    if (!['FCFS', 'SJF', 'RR', 'Priority'].includes(algorithm) || !Number.isInteger(quantum) || quantum < 1 || quantum > 100 || !input.length || input.length > 30 || new Set(input.map(p => p.id)).size !== input.length || input.some(p => !p.id.trim() || !Number.isInteger(p.arrival) || p.arrival < 0 || p.arrival > 1000 || !Number.isInteger(p.burst) || p.burst < 1 || p.burst > 1000 || !Number.isFinite(p.priority)))
        throw Error('Invalid process table or quantum (1–100).');
    const pending = input.map((p, i) => ({ ...p, i, left: p.burst, first: -1, completion: 0 })).sort((a, b) => a.arrival - b.arrival || a.i - b.i), all = [...pending], ready = [], segments = [];
    let t = 0;
    const admit = () => { while (pending.length && pending[0].arrival <= t)
        ready.push(pending.shift()); };
    while (pending.length || ready.length) {
        admit();
        if (!ready.length) {
            const end = pending[0].arrival;
            segments.push({ id: 'Idle', start: t, end });
            t = end;
            admit();
        }
        if (algorithm === 'SJF')
            ready.sort((a, b) => a.burst - b.burst || a.arrival - b.arrival || a.i - b.i);
        if (algorithm === 'Priority')
            ready.sort((a, b) => a.priority - b.priority || a.arrival - b.arrival || a.i - b.i);
        const p = ready.shift();
        if (p.first < 0)
            p.first = t;
        const duration = algorithm === 'RR' ? Math.min(p.left, quantum) : p.left;
        segments.push({ id: p.id, start: t, end: t + duration });
        t += duration;
        p.left -= duration;
        admit();
        if (p.left)
            ready.push(p);
        else
            p.completion = t;
    }
    const metrics = all.sort((a, b) => a.i - b.i).map(p => ({ id: p.id, completion: p.completion, turnaround: p.completion - p.arrival, waiting: p.completion - p.arrival - p.burst, response: p.first - p.arrival }));
    return { segments, metrics, averageWaiting: metrics.reduce((s, p) => s + p.waiting, 0) / metrics.length, averageTurnaround: metrics.reduce((s, p) => s + p.turnaround, 0) / metrics.length };
}
export function allocate(blocks, id, bytes, blockSize = 64) { if (!id || !Number.isInteger(bytes) || bytes <= 0 || !Number.isInteger(blockSize) || blockSize <= 0 || blocks.some(b => b.owner === id))
    throw Error('Invalid allocation'); const n = Math.ceil(bytes / blockSize); if (blocks.filter(b => !b.owner).length < n)
    throw Error('Insufficient free blocks'); let left = n; return { blocks: blocks.map(b => !b.owner && left > 0 ? (left--, { ...b, owner: id }) : b), fragmentation: n * blockSize - bytes }; }
export function release(blocks, id) { return blocks.map(b => b.owner === id ? { ...b, owner: null } : b); }
export function hasCycle(graph) { const visiting = new Set(), done = new Set(); function dfs(n) { if (visiting.has(n))
    return true; if (done.has(n))
    return false; visiting.add(n); for (const m of graph[n] || [])
    if (dfs(m))
        return true; visiting.delete(n); done.add(n); return false; } return Object.keys(graph).some(dfs); }
export function bufferStep(queue, capacity, produce, consume, next) { if (![capacity, produce, consume, next].every(Number.isInteger) || capacity < 1 || capacity > 100 || produce < 0 || consume < 0 || produce > 100 || consume > 100 || queue.length > capacity)
    throw Error('Invalid buffer parameters'); const q = [...queue]; let over = 0, under = 0; for (let i = 0; i < produce; i++) {
    if (q.length < capacity)
        q.push(next++);
    else
        over++;
} const consumed = []; for (let i = 0; i < consume; i++) {
    if (q.length)
        consumed.push(q.shift());
    else
        under++;
} return { queue: q, next, over, under, consumed }; }
export function revenue(streams, rate, share) { if (![streams, rate, share].every(Number.isFinite) || streams < 0 || !Number.isInteger(streams) || rate < 0 || share < 0 || share > 100)
    throw Error('Invalid revenue assumptions'); return { gross: streams * rate, net: streams * rate * share / 100 }; }
export function addTrack(p, id) { return { ...p, ids: p.ids.includes(id) ? [...p.ids] : [...p.ids, id] }; }
export function moveTrack(p, index, delta) { const ids = [...p.ids], to = index + delta; if (index >= 0 && index < ids.length && to >= 0 && to < ids.length)
    [ids[index], ids[to]] = [ids[to], ids[index]]; return { ...p, ids }; }
