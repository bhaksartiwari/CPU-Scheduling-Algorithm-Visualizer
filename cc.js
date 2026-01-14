// cpu.js
let processes = [];

function addProcess() {
    const id = document.getElementById("processId").value;
    const at = parseInt(document.getElementById("arrivalTime").value);
    const bt = parseInt(document.getElementById("burstTime").value);
    const pr = parseInt(document.getElementById("priority").value) || 0;
    processes.push({ id, arrivalTime: at, burstTime: bt, remainingTime: bt, priority: pr });
    renderProcessTable();
    clearForm();
}

function clearForm() {
    document.getElementById("processId").value = "";
    document.getElementById("arrivalTime").value = "";
    document.getElementById("burstTime").value = "";
    document.getElementById("priority").value = "";
}

function renderProcessTable() {
    const tbody = document.querySelector("#processTable tbody");
    tbody.innerHTML = "";
    processes.forEach((p, i) => {
        const row = `<tr><td>${p.id}</td><td>${p.arrivalTime}</td><td>${p.burstTime}</td><td>${p.priority}</td>
            <td><button onclick="editProcess(${i})">Edit</button><button onclick="deleteProcess(${i})">Delete</button></td></tr>`;
        tbody.innerHTML += row;
    });
}

function editProcess(i) {
    const p = processes[i];
    document.getElementById("processId").value = p.id;
    document.getElementById("arrivalTime").value = p.arrivalTime;
    document.getElementById("burstTime").value = p.burstTime;
    document.getElementById("priority").value = p.priority;
    processes.splice(i, 1);
    renderProcessTable();
}

function deleteProcess(i) {
    processes.splice(i, 1);
    renderProcessTable();
}

function startSimulation() {
    const algo = document.getElementById("algorithm").value;
    const q = parseInt(document.getElementById("quantum").value) || 2;
    let scheduled;
    switch (algo) {
        case "fcfs": scheduled = fcfs(); break;
        case "sjfnp": scheduled = sjf(false); break;
        case "sjfp": scheduled = sjf(true); break;
        case "prioritynp": scheduled = priority(false); break;
        case "priorityp": scheduled = priority(true); break;
        case "rr": scheduled = roundRobin(q); break;
        default: alert("Choose valid algorithm"); return;
    }
    const metrics = calculateMetrics(scheduled);
    renderResultsTable(metrics);
    renderChart(metrics);
}

function fcfs() {
    return [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
}

function sjf(preemptive) {
    const p = JSON.parse(JSON.stringify(processes));
    let t = 0, completed = 0, n = p.length, result = [];
    while (completed < n) {
        let idx = -1;
        let min = Infinity;
        for (let i = 0; i < n; i++) {
            if (p[i].arrivalTime <= t && p[i].remainingTime > 0) {
                if (p[i].remainingTime < min || (!preemptive && p[i].arrivalTime < p[idx]?.arrivalTime)) {
                    min = p[i].remainingTime;
                    idx = i;
                }
            }
        }
        if (idx !== -1) {
            result.push({ ...p[idx], execTime: t });
            p[idx].remainingTime--;
            if (p[idx].remainingTime === 0) completed++;
            t++;
        } else t++;
    }
    return result;
}

function priority(preemptive) {
    const p = JSON.parse(JSON.stringify(processes));
    let t = 0, completed = 0, n = p.length, result = [];
    while (completed < n) {
        let idx = -1;
        let prio = Infinity;
        for (let i = 0; i < n; i++) {
            if (p[i].arrivalTime <= t && p[i].remainingTime > 0) {
                if (p[i].priority < prio || (!preemptive && p[i].arrivalTime < p[idx]?.arrivalTime)) {
                    prio = p[i].priority;
                    idx = i;
                }
            }
        }
        if (idx !== -1) {
            result.push({ ...p[idx], execTime: t });
            p[idx].remainingTime--;
            if (p[idx].remainingTime === 0) completed++;
            t++;
        } else t++;
    }
    return result;
}

function roundRobin(quantum) {
    const p = JSON.parse(JSON.stringify(processes));
    let queue = [], t = 0, result = [];
    while (p.some(proc => proc.remainingTime > 0)) {
        p.filter(proc => proc.arrivalTime <= t && proc.remainingTime > 0 && !queue.includes(proc)).forEach(proc => queue.push(proc));
        if (queue.length === 0) { t++; continue; }
        const curr = queue.shift();
        const exec = Math.min(quantum, curr.remainingTime);
        result.push({ ...curr, execTime: t, run: exec });
        curr.remainingTime -= exec;
        t += exec;
        p.filter(proc => proc.arrivalTime <= t && proc.remainingTime > 0 && !queue.includes(proc)).forEach(proc => queue.push(proc));
        if (curr.remainingTime > 0) queue.push(curr);
    }
    return result;
}

function calculateMetrics(schedule) {
    const metrics = {};
    schedule.forEach(({ id, arrivalTime, burstTime = 0, execTime, run = 1 }) => {
        if (!metrics[id]) metrics[id] = { id, arrivalTime, burstTime: 0, completion: 0 };
        metrics[id].burstTime += run;
        metrics[id].completion = execTime + run;
    });
    return Object.values(metrics).map(p => ({
        ...p,
        turnaroundTime: p.completion - p.arrivalTime,
        waitingTime: p.completion - p.arrivalTime - p.burstTime
    }));
}

function renderResultsTable(metrics) {
    const tbody = document.querySelector("#resultsTable tbody");
    tbody.innerHTML = "";
    metrics.forEach(m => {
        const row = `<tr><td>${m.id}</td><td>${m.arrivalTime}</td><td>${m.burstTime}</td><td>${m.waitingTime}</td><td>${m.turnaroundTime}</td></tr>`;
        tbody.innerHTML += row;
    });
}

function renderChart(metrics) {
    const ctx = document.getElementById("lineChart").getContext("2d");
    new Chart(ctx, {
        type: "line",
        data: {
            labels: metrics.map(m => m.id),
            datasets: [
                { label: "Waiting Time", data: metrics.map(m => m.waitingTime), borderColor: "blue", fill: false },
                { label: "Turnaround Time", data: metrics.map(m => m.turnaroundTime), borderColor: "green", fill: false }
            ]
        },
        options: {
            responsive: true,
            scales: { y: { beginAtZero: true } }
        }
    });
}

document.getElementById("algorithm").addEventListener("change", function () {
    const showQuantum = this.value === "rr";
    document.getElementById("quantum").style.display = showQuantum ? "inline" : "none";
    document.getElementById("quantumLabel").style.display = showQuantum ? "inline" : "none";
});
