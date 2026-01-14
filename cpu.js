class Process {
    constructor(name, bt, at, prt) {
        this.name = name;
        this.bt = bt;
        this.at = at;
        this.prt = prt;
        this.wt = 0;
        this.ta = 0;
        this.rt = bt;
        this.ct = 0;
        this.completed = false;
    }
}

function bSortByArrival(processes) {
    return processes.sort((a, b) => a.at - b.at);
}

function FCFS(processes) {
    const temp = [...processes];
    bSortByArrival(temp);

    temp[0].wt = 0;
    temp[0].ta = temp[0].bt;

    for (let i = 1; i < temp.length; i++) {
        temp[i].wt = (temp[i - 1].bt + temp[i - 1].at + temp[i - 1].wt) - temp[i].at;
        if (temp[i].wt < 0) temp[i].wt = 0;
        temp[i].ta = temp[i].wt + temp[i].bt;
    }

    const avgwt = temp.reduce((acc, p) => acc + p.wt, 0) / temp.length;
    const avgta = temp.reduce((acc, p) => acc + p.ta, 0) / temp.length;

    return { schedule: temp, avgwt, avgta };
}

function SJF(processes) {
    const n = processes.length;
    const completed = [];
    let currentTime = 0;

    while (completed.length < n) {
        let readyQueue = processes.filter(p => p.at <= currentTime && !p.completed);
        if (readyQueue.length === 0) {
            currentTime++;
            continue;
        }
        readyQueue.sort((a, b) => a.bt - b.bt);
        const current = readyQueue[0];
        current.wt = currentTime - current.at;
        currentTime += current.bt;
        current.ta = currentTime - current.at;
        current.completed = true;
        completed.push(current);
    }

    const avgwt = completed.reduce((acc, p) => acc + p.wt, 0) / n;
    const avgta = completed.reduce((acc, p) => acc + p.ta, 0) / n;

    return { schedule: completed, avgwt, avgta };
}

function PriorityScheduling(processes) {
    const n = processes.length;
    const completed = [];
    let currentTime = 0;

    while (completed.length < n) {
        let readyQueue = processes.filter(p => p.at <= currentTime && !p.completed);
        if (readyQueue.length === 0) {
            currentTime++;
            continue;
        }
        readyQueue.sort((a, b) => a.prt - b.prt);
        const current = readyQueue[0];
        current.wt = currentTime - current.at;
        currentTime += current.bt;
        current.ta = currentTime - current.at;
        current.completed = true;
        completed.push(current);
    }

    const avgwt = completed.reduce((acc, p) => acc + p.wt, 0) / n;
    const avgta = completed.reduce((acc, p) => acc + p.ta, 0) / n;

    return { schedule: completed, avgwt, avgta };
}

function RoundRobin(processes, quantum) {
    const n = processes.length;
    const queue = [];
    let currentTime = 0;
    const completed = [];
    const pList = [...processes];

    while (completed.length < n) {
        let executed = false;
        for (let i = 0; i < pList.length; i++) {
            const p = pList[i];
            if (p.rt > 0 && p.at <= currentTime) {
                executed = true;
                if (p.rt > quantum) {
                    currentTime += quantum;
                    p.rt -= quantum;
                } else {
                    currentTime += p.rt;
                    p.wt = currentTime - p.bt - p.at;
                    p.ta = currentTime - p.at;
                    p.rt = 0;
                    completed.push(p);
                }
            }
        }
        if (!executed) currentTime++;
    }

    const avgwt = completed.reduce((acc, p) => acc + p.wt, 0) / n;
    const avgta = completed.reduce((acc, p) => acc + p.ta, 0) / n;

    return { schedule: completed, avgwt, avgta };
}

function renderResults(result) {
    const output = document.getElementById('output');
    if (!output) return;
    output.innerHTML = '';

    const table = document.createElement('table');
    table.className = 'result-table';

    const header = `
        <thead><tr><th>Process</th><th>BT</th><th>AT</th><th>WT</th><th>TAT</th><th>Priority</th></tr></thead>
    `;
    const body = `
        <tbody>
            ${result.schedule.map(p => `<tr><td>${p.name}</td><td>${p.bt}</td><td>${p.at}</td><td>${p.wt}</td><td>${p.ta}</td><td>${p.prt}</td></tr>`).join('')}
        </tbody>
    `;

    table.innerHTML = header + body;
    output.appendChild(table);

    const summary = document.createElement('p');
    summary.innerText = `Average Waiting Time: ${result.avgwt.toFixed(2)}, Average Turnaround Time: ${result.avgta.toFixed(2)}`;
    output.appendChild(summary);
}

function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const names = formData.getAll('name');
    const bts = formData.getAll('bt').map(Number);
    const ats = formData.getAll('at').map(Number);
    const prts = formData.getAll('prt').map(Number);
    const algo = formData.get('algo');
    const quantum = parseInt(formData.get('quantum') || '2');
    const processes = names.map((name, i) => new Process(name, bts[i], ats[i], prts[i]));

    let result;
    switch (algo) {
        case 'fcfs':
            result = FCFS(processes);
            break;
        case 'sjf':
            result = SJF(processes);
            break;
        case 'priority':
            result = PriorityScheduling(processes);
            break;
        case 'rr':
            result = RoundRobin(processes, quantum);
            break;
        default:
            result = FCFS(processes);
    }

    renderResults(result);
}

// ------------------------------
// Add Dynamic Input UI Function
// ------------------------------
function addProcessInput() {
    const inputArea = document.getElementById('input-area');
    const div = document.createElement('div');
    div.classList.add('process-row');
    div.innerHTML = `
        <input type="text" name="name" placeholder="Process Name" required>
        <input type="number" name="bt" placeholder="Burst Time" required>
        <input type="number" name="at" placeholder="Arrival Time" required>
        <input type="number" name="prt" placeholder="Priority" required>
    `;
    inputArea.appendChild(div);
}

// Initialize on load
window.onload = function () {
    document.getElementById('add-process-btn').addEventListener('click', addProcessInput);
    document.getElementById('main-form').addEventListener('submit', handleSubmit);
};
