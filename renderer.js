let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

const modal = new bootstrap.Modal(document.getElementById("newTaskModal"));

document.getElementById("addTaskBtn").onclick = () => modal.show();

document.getElementById("saveTask").onclick = () => {
    const task = {
        id: Date.now(),
        name: taskName.value,
        category: taskCategory.value,
        priority: taskPriority.value,
        deadline: taskDeadline.value,
        done: false
    };

    tasks.push(task);
    save();
    modal.hide();
    render();
};

function save() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function isLate(task) {
    return task.deadline && !task.done && new Date(task.deadline) < new Date();
}

function getPriorityBadge(p) {
    const map = {
        high: "danger",
        medium: "warning",
        low: "success"
    };
    return `<span class="badge bg-${map[p]} badge-priority">${p}</span>`;
}

function render() {
    const list = document.getElementById("taskList");
    list.innerHTML = "";

    const search = searchInput.value.toLowerCase();
    const filter = filterStatus.value;

    let filtered = tasks.filter(t => t.name.toLowerCase().includes(search));

    if (filter === "pending") filtered = filtered.filter(t => !t.done);
    if (filter === "done") filtered = filtered.filter(t => t.done);
    if (filter === "late") filtered = filtered.filter(t => isLate(t));

    filtered.forEach(task => {
        const div = document.createElement("div");

        div.className = `task-item ${task.priority} ${isLate(task) ? 'late' : ''}`;

        div.innerHTML = `
            <div>
                <strong style="${task.done ? 'text-decoration:line-through' : ''}">
                    ${task.name}
                </strong>
                <div class="text-muted small">${task.category}</div>
                <small>📅 ${task.deadline || 'Sem prazo'}</small>
                <div class="mt-1">${getPriorityBadge(task.priority)}</div>
            </div>

            <div class="d-flex gap-2">
                <button class="btn btn-success btn-sm">✔</button>
                <button class="btn btn-danger btn-sm">✖</button>
            </div>
        `;

        div.querySelector(".btn-success").onclick = () => {
            task.done = !task.done;
            save();
            render();
        };

        div.querySelector(".btn-danger").onclick = () => {
            tasks = tasks.filter(t => t.id !== task.id);
            save();
            render();
        };

        list.appendChild(div);
    });

    updateProgress();
    updateChart();
}

function updateProgress() {
    const done = tasks.filter(t => t.done).length;
    const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
    progressPercent.innerText = percent + "%";
}

let chart;

function updateChart() {
    const done = tasks.filter(t => t.done).length;
    const pending = tasks.length - done;

    const data = {
        labels: ["Concluídas", "Pendentes"],
        datasets: [{
            label: "Tarefas",
            data: [done, pending]
        }]
    };

    if (chart) {
        chart.data = data;
        chart.update();
        return;
    }

    chart = new Chart(document.getElementById("tasksChart"), {
        type: "bar",
        data,
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            }
        }
    });
}

// eventos
searchInput.oninput = render;
filterStatus.onchange = render;

toggleTheme.onclick = () => {
    document.body.classList.toggle("dark-mode");
};

render();