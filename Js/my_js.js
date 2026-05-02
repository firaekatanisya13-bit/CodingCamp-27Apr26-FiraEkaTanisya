let myChart = null;

document.addEventListener("DOMContentLoaded", function () {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light") {
        document.body.classList.add("light-mode");
        updateToggleUI(true);
    } else {
        updateToggleUI(false);
    }

    renderCategory();
    renderData();

    document.getElementById("transaction_form").addEventListener("submit", handleAddTransaction);
});

function getData() {
    return JSON.parse(localStorage.getItem("transactions")) || [];
}

function getCategory() {
    return JSON.parse(localStorage.getItem("categories")) || [];
}

function saveData(data) {
    localStorage.setItem("transactions", JSON.stringify(data));
}

function saveCategory(data) {
    localStorage.setItem("categories", JSON.stringify(data));
}

function handleAddTransaction(e) {
    e.preventDefault();

    const item_name = document.getElementById("item_name_txt").value.trim();
    const amount    = parseFloat(document.getElementById("amount_txt").value);
    const category  = document.getElementById("category_select").value;

    if (!item_name || isNaN(amount) || !category) return;

    const data = getData();
    data.push({ item_name, amount, category });
    saveData(data);

    renderData();
    this.reset();
}

function deleteList(index) {
    const data = getData();
    data.splice(index, 1);
    saveData(data);
    renderData();
}

function renderData() {
    const tbody     = document.getElementById("transaction_body");
    const filterCat = document.getElementById("sort_category").value;

    tbody.innerHTML = "";

    const data  = getData();
    let   total = 0;

    data.forEach(function (item, index) {
        total += parseFloat(item.amount) || 0;

        if (filterCat !== "all" && item.category !== filterCat) return;

        const row = document.createElement("tr");
        row.className = "border-b border-white/10 hover:bg-white/5 transition";
        row.innerHTML =
            '<td class="p-4">' +
                '<p class="font-bold text-base">' + item.item_name + '</p>' +
                '<p class="text-emerald-400 font-semibold mt-1">$' + parseFloat(item.amount).toLocaleString() + '</p>' +
                '<span class="inline-block bg-white/20 rounded-full px-3 py-0.5 text-xs mt-1">' + item.category + '</span>' +
            '</td>' +
            '<td class="p-4 text-right">' +
                '<button onclick="deleteList(' + index + ')" ' +
                    'class="bg-pink-700 hover:bg-pink-800 px-4 py-2 rounded-lg font-bold text-white text-sm transition">' +
                    'Delete' +
                '</button>' +
            '</td>';

        tbody.appendChild(row);
    });

    document.getElementById("total_balance").innerText =
        "$" + total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    startCharts();
}

function renderCategory() {
    const select     = document.getElementById("category_select");
    const sortSelect = document.getElementById("sort_category");
    const data       = getCategory();

    const currentSort = sortSelect.value;

    select.innerHTML = data.length === 0
        ? '<option value="">— No categories yet —</option>'
        : "";

    data.forEach(function (item) {
        const opt = document.createElement("option");
        opt.value       = item.category;
        opt.textContent = item.category;
        select.appendChild(opt);
    });

    sortSelect.innerHTML = '<option value="all">All Categories</option>';
    data.forEach(function (item) {
        const opt = document.createElement("option");
        opt.value       = item.category;
        opt.textContent = item.category;
        sortSelect.appendChild(opt);
    });

    const stillExists = [...sortSelect.options].some(function (o) {
        return o.value === currentSort;
    });
    sortSelect.value = stillExists ? currentSort : "all";
}

function renderCategoryTable() {
    const cat_body = document.getElementById("cat_table_body");
    if (!cat_body) return;

    cat_body.innerHTML = "";
    const data = getCategory();

    if (data.length === 0) {
        cat_body.innerHTML =
            '<tr><td colspan="2" class="p-3 text-center text-slate-400 text-sm">No categories yet</td></tr>';
        return;
    }

    data.forEach(function (item, index) {
        const row = document.createElement("tr");
        row.className = "border-t border-slate-700";
        row.innerHTML =
            '<td class="p-3 text-slate-200">' + item.category + '</td>' +
            '<td class="p-3 text-center">' +
                '<button onclick="deleteCategory(' + index + ')" ' +
                    'class="bg-pink-700 hover:bg-pink-800 px-3 py-1 rounded text-white text-sm transition">' +
                    'Delete' +
                '</button>' +
            '</td>';
        cat_body.appendChild(row);
    });
}

function deleteCategory(index) {
    const data = getCategory();
    data.splice(index, 1);
    saveCategory(data);

    renderCategory();
    renderCategoryTable();
    renderData();
}

function showAddCategory() {
    const container = document.getElementById("new_category_form");
    const existing  = document.getElementById("add_category_form");

    if (existing) {
        existing.classList.remove("hidden");
        document.getElementById("cat_list").classList.remove("hidden");
        return;
    }

    container.innerHTML = `
        <div id="add_category_form" class="bg-slate-700/80 backdrop-blur-sm rounded-xl p-4 mt-4 shadow-md">
            <p class="font-bold text-slate-100 mb-3">Add New Category</p>

            <input id="add_category_txt"
                type="text"
                placeholder="Category name"
                class="w-full bg-slate-600 text-white placeholder-slate-400 rounded-lg p-2 mb-3 focus:outline-none focus:ring-2 focus:ring-emerald-500">

            <div class="grid grid-cols-2 gap-3">
                <button id="add_category_btn"
                    class="bg-emerald-500 hover:bg-emerald-600 rounded-lg p-2 font-bold text-white transition">
                    Submit
                </button>
                <button onclick="hideAddCategory()"
                    class="bg-pink-700 hover:bg-pink-800 rounded-lg p-2 font-bold text-white transition">
                    Cancel
                </button>
            </div>
        </div>

        <div id="cat_list" class="bg-slate-700/80 backdrop-blur-sm rounded-xl mt-3 shadow-md max-h-52 overflow-auto">
            <table class="w-full text-sm">
                <thead class="bg-slate-800 sticky top-0">
                    <tr>
                        <th class="p-3 text-left text-slate-300">Category</th>
                        <th class="p-3 text-center text-slate-300">Action</th>
                    </tr>
                </thead>
                <tbody id="cat_table_body"></tbody>
            </table>
        </div>
    `;

    renderCategoryTable();

    document.getElementById("add_category_btn").addEventListener("click", function () {
        const input    = document.getElementById("add_category_txt");
        const category = input.value.trim();

        if (!category) return;

        const data = getCategory();

        const isDuplicate = data.some(function (d) {
            return d.category.toLowerCase() === category.toLowerCase();
        });
        if (isDuplicate) {
            input.style.outline = "2px solid #f43f5e";
            setTimeout(function () { input.style.outline = ""; }, 1500);
            return;
        }

        data.push({ category });
        saveCategory(data);

        renderCategory();
        renderCategoryTable();
        input.value = "";
    });
}

function hideAddCategory() {
    const form     = document.getElementById("add_category_form");
    const cat_list = document.getElementById("cat_list");
    if (form)     form.classList.add("hidden");
    if (cat_list) cat_list.classList.add("hidden");
}

function toggleTheme() {
    const isLight = document.body.classList.toggle("light-mode");
    localStorage.setItem("theme", isLight ? "light" : "dark");
    updateToggleUI(isLight);
    if (myChart) startCharts();
}

function updateToggleUI(isLight) {
    const icon  = document.getElementById("theme_icon");
    const label = document.getElementById("theme_label");
    if (!icon || !label) return;
    icon.textContent  = isLight ? "🌙" : "☀️";
    label.textContent = isLight ? "Dark Mode" : "Light Mode";
}

function startCharts() {
    const ctx          = document.getElementById("myChart");
    const transactions = getData();
    const categories   = getCategory();

    const totals = {};
    categories.forEach(function (c) {
        totals[c.category] = 0;
    });
    transactions.forEach(function (item) {
        if (totals[item.category] === undefined) totals[item.category] = 0;
        totals[item.category] += parseFloat(item.amount) || 0;
    });

    const labels = Object.keys(totals).filter(function (k) { return totals[k] > 0; });
    const values = labels.map(function (k) { return totals[k]; });

    const isLight     = document.body.classList.contains("light-mode");
    const legendColor = isLight ? "#1e293b" : "#ffffff";

    if (myChart) {
        myChart.destroy();
        myChart = null;
    }

    if (labels.length === 0) return;

    myChart = new window.Chart(ctx, {
        type: "pie",
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: generateColors(labels.length),
                borderWidth: 2,
                borderColor: isLight ? "#f1f5f9" : "#1e293b"
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        color: legendColor,
                        padding: 16,
                        font: { size: 13 }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            const val = context.parsed;
                            return " $" + val.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2
                            });
                        }
                    }
                }
            }
        }
    });
}

function generateColors(count) {
    const colors = [];
    for (let i = 0; i < count; i++) {
        const hue = Math.round((360 / count) * i);
        colors.push("hsl(" + hue + ", 55%, 60%)");
    }
    return colors;
}
