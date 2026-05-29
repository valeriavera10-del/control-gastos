// Gestor de gastos - app.js
// Estructura de gasto: {id, description, amount, date (ISO), category}

const form = document.getElementById('expense-form');
const descInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const dateInput = document.getElementById('date');
const categoryInput = document.getElementById('category');
const addBtn = document.getElementById('add-btn');
const clearBtn = document.getElementById('clear-btn');

const listEl = document.getElementById('expenses-list');
const totalValueEl = document.getElementById('total-value');

// Charts
const lineCtx = document.getElementById('line-chart').getContext('2d');
const pieCtx = document.getElementById('pie-chart').getContext('2d');
let lineChart, pieChart;

const STORAGE_KEY = 'expenses_v1';

function readExpenses(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  }catch(e){
    console.error('readExpenses', e);
    return [];
  }
}

function saveExpenses(items){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function formatCurrency(v){
  return new Intl.NumberFormat('es-ES', {style:'currency', currency:'EUR'}).format(v);
}

function renderList(){
  const items = readExpenses();
  listEl.innerHTML = '';
  if(items.length === 0){
    listEl.innerHTML = '<li class="meta">No hay gastos todavía</li>';
    totalValueEl.textContent = formatCurrency(0);
    updateCharts(items);
    return;
  }

  items.forEach(it => {
    const li = document.createElement('li');
    const left = document.createElement('div');
    left.innerHTML = `<div><strong>${escapeHtml(it.description)}</strong></div><div class="meta">${new Date(it.date).toLocaleDateString()} · <span class="cat">${escapeHtml(it.category)}</span></div>`;
    const right = document.createElement('div');
    right.innerHTML = `<div><strong>${formatCurrency(it.amount)}</strong></div><div class="expense-actions"><button class="edit-btn" data-id="${it.id}">Editar</button><button class="small-btn" data-id="${it.id}">Eliminar</button></div>`;
    li.appendChild(left);
    li.appendChild(right);
    listEl.appendChild(li);
  });

  // total
  const total = items.reduce((s,i)=>s + Number(i.amount), 0);
  totalValueEl.textContent = formatCurrency(total);

  // delete handlers
  listEl.querySelectorAll('.small-btn').forEach(btn => {
    btn.addEventListener('click', (e)=>{
      const id = e.currentTarget.dataset.id;
      deleteExpense(id);
    });
  });

  // edit handlers
  listEl.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', (e)=>{
      const id = e.currentTarget.dataset.id;
      startEdit(id);
    });
  });

  updateCharts(items);
}

function escapeHtml(s){
  return String(s)
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'","&#39;");
}

function addExpense(exp){
  const items = readExpenses();
  items.push(exp);
  saveExpenses(items);
  renderList();
}

function startEdit(id){
  const items = readExpenses();
  const item = items.find(i=>i.id === id);
  if(!item) return;
  // fill form
  descInput.value = item.description;
  amountInput.value = item.amount;
  dateInput.value = new Date(item.date).toISOString().slice(0,10);
  categoryInput.value = item.category;
  document.getElementById('editing-id').value = id;
  // show cancel and change button text
  document.getElementById('cancel-btn').style.display = 'inline-block';
  addBtn.textContent = 'Guardar cambios';
}

function finishEdit(id, data){
  let items = readExpenses();
  items = items.map(i=> i.id === id ? Object.assign({}, i, data) : i);
  saveExpenses(items);
  // reset form state
  document.getElementById('editing-id').value = '';
  document.getElementById('cancel-btn').style.display = 'none';
  addBtn.textContent = 'Añadir gasto';
  renderList();
}

function cancelEdit(){
  document.getElementById('editing-id').value = '';
  document.getElementById('cancel-btn').style.display = 'none';
  addBtn.textContent = 'Añadir gasto';
  // reset form inputs
  descInput.value = '';
  amountInput.value = '';
  dateInput.value = new Date().toISOString().slice(0,10);
  categoryInput.value = 'Comida';
}

function deleteExpense(id){
  let items = readExpenses();
  items = items.filter(i=>i.id !== id);
  saveExpenses(items);
  renderList();
}

function clearAll(){
  if(!confirm('¿Vaciar todos los gastos?')) return;
  localStorage.removeItem(STORAGE_KEY);
  renderList();
}

function updateCharts(items){
  // Line chart: suma por día (ordenado por fecha asc)
  const byDay = {};
  items.forEach(it => {
    const d = new Date(it.date);
    // date key YYYY-MM-DD
    const k = d.toISOString().slice(0,10);
    byDay[k] = (byDay[k] || 0) + Number(it.amount);
  });

  const dayKeys = Object.keys(byDay).sort();
  const lineLabels = dayKeys;
  const lineData = dayKeys.map(k=>byDay[k]);

  if(!lineChart){
    lineChart = new Chart(lineCtx, {
      type: 'line',
      data: {
        labels: lineLabels.length ? lineLabels : [''],
        datasets: [{
          label: 'Gasto diario',
          data: lineData.length ? lineData : [0],
          fill: true,
          backgroundColor: 'rgba(37,99,235,0.12)',
          borderColor: 'rgba(37,99,235,1)',
          tension: 0.2
        }]
      },
      options: {responsive:true, maintainAspectRatio:false}
    });
  }else{
    lineChart.data.labels = lineLabels;
    lineChart.data.datasets[0].data = lineData;
    lineChart.update();
  }

  // Pie chart: gasto por categoría
  const byCat = {};
  items.forEach(it=>{
    byCat[it.category] = (byCat[it.category]||0) + Number(it.amount);
  });
  const catLabels = Object.keys(byCat);
  const catData = catLabels.map(l=>byCat[l]);

  const colors = [
    '#60a5fa','#34d399','#fbbf24','#fb7185','#a78bfa','#f97316'
  ];

  if(!pieChart){
    pieChart = new Chart(pieCtx, {
      type: 'doughnut',
      data: {
        labels: catLabels,
        datasets: [{data:catData, backgroundColor: colors.slice(0,catLabels.length)}]
      },
      options: {responsive:true, maintainAspectRatio:false}
    });
  }else{
    pieChart.data.labels = catLabels;
    pieChart.data.datasets[0].data = catData;
    pieChart.data.datasets[0].backgroundColor = colors.slice(0,catLabels.length);
    pieChart.update();
  }
}

// Init
(function(){
  // set default date to today
  dateInput.value = new Date().toISOString().slice(0,10);

  form.addEventListener('submit', (ev)=>{
    ev.preventDefault();
    const desc = descInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const date = dateInput.value || new Date().toISOString().slice(0,10);
    const category = categoryInput.value;

    if(!desc || isNaN(amount) || amount <= 0){
      alert('Por favor, añade descripción y una cantidad válida');
      return;
    }

    const editingId = document.getElementById('editing-id').value;
    const expenseData = {
      description: desc,
      amount: Number(amount.toFixed(2)),
      date: new Date(date).toISOString(),
      category
    };

    if(editingId){
      finishEdit(editingId, expenseData);
    }else{
      const expense = Object.assign({id: String(Date.now()) + Math.random().toString(36).slice(2,8)}, expenseData);
      addExpense(expense);
    }

    // reset form
    descInput.value = '';
    amountInput.value = '';
    dateInput.value = new Date().toISOString().slice(0,10);
    categoryInput.value = 'Comida';
  });

  clearBtn.addEventListener('click', clearAll);
  document.getElementById('cancel-btn').addEventListener('click', cancelEdit);

  // initial render
  renderList();
})();
