<template>
    <div class="page-container">
        <header class="page-header">
            <h2>VESTA // LOGÍSTICA DE INSUMOS</h2>
            <div class="header-actions">
                <div class="tabs-container">
                    <button class="t-btn" :class="activeTab === 'dash' ? 't-btn-primary' : 't-btn-outline'"
                        @click="activeTab = 'dash'">
                        VISÃO GERAL
                    </button>
                    <button class="t-btn" :class="activeTab === 'manage' ? 't-btn-primary' : 't-btn-outline'"
                        @click="activeTab = 'manage'">
                        OPERAÇÃO DE MALHA
                    </button>
                </div>
            </div>
        </header>

        <div v-if="error" class="error-msg">{{ error }}</div>

        <div v-if="activeTab === 'dash'" class="content-viewport">
            <div class="dashboard-grid">
                <div class="t-panel chart-panel">
                    <h3 class="panel-title">DISTRIBUIÇÃO POR CATEGORIA</h3>
                    <div class="chart-container">
                        <Doughnut v-if="chartDataReady" :key="chartRenderKey" :data="categoryChartData"
                            :options="chartOptions" />
                        <div v-else class="loading-text">Coletando telemetria...</div>
                    </div>
                </div>

                <div class="kpi-column">
                    <div class="t-panel dash-card">
                        <h3>TIPOS DE PRODUTOS</h3>
                        <div class="dash-value">{{ inventory.length }}</div>
                    </div>

                    <div class="t-panel dash-card warning-card">
                        <h3>ALERTA DE ESTOQUE (CRÍTICO)</h3>
                        <div class="dash-value critical-text">{{ criticalItems.length }}</div>
                    </div>

                    <div class="t-panel dash-card">
                        <h3>VOLUME FÍSICO ESTOCADO</h3>
                        <div class="dash-value">{{ totalStockedUnits }} <span class="unit-text">UNIDADES/KG/L</span>
                        </div>
                    </div>
                </div>

                <div class="t-panel full-width">
                    <h3 class="panel-title">ITENS EXIGINDO REPOSIÇÃO IMEDIATA</h3>
                    <table class="t-table" v-if="criticalItems.length > 0">
                        <thead>
                            <tr>
                                <th>Insumo</th>
                                <th class="text-right">Qtd Atual</th>
                                <th class="text-right">Mínimo Exigido</th>
                                <th class="text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="item in criticalItems" :key="item.id">
                                <td class="item-name">{{ item.name }}</td>
                                <td class="qtd-cell text-right">{{ parseFloat(item.current_quantity).toFixed(2) }} {{
                                    getUnitSymbol(item.unit_id) }}</td>
                                <td class="qtd-cell text-right">{{ parseFloat(item.min_quantity).toFixed(2) }} {{
                                    getUnitSymbol(item.unit_id) }}</td>
                                <td class="text-center"><span class="status-badge critical">CRÍTICO</span></td>
                            </tr>
                        </tbody>
                    </table>
                    <p v-else class="nominal-text">Todos os níveis de estoque estão dentro da margem de segurança.</p>
                </div>
            </div>
        </div>

        <div v-if="activeTab === 'manage'" class="content-viewport">
            <form @submit.prevent="addOrUpdateItem" class="t-form-inline">
                <input type="text" v-model="form.name" class="t-input" placeholder="Novo Insumo (ou existente)"
                    required />

                <select v-model="form.category_id" class="t-input" required>
                    <option value="" disabled>Categoria</option>
                    <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
                </select>

                <select v-model="form.unit_id" class="t-input" required style="max-width: 120px;">
                    <option value="" disabled>Unidade</option>
                    <option v-for="unit in units" :key="unit.id" :value="unit.id">{{ unit.symbol }}</option>
                </select>

                <input type="number" step="0.01" v-model="form.current_quantity" class="t-input"
                    placeholder="Carga Inicial" required style="max-width: 130px;" />
                <input type="number" step="0.01" v-model="form.min_quantity" class="t-input"
                    placeholder="Min. Segurança" required style="max-width: 150px;" />

                <button type="submit" class="t-btn t-btn-primary" :disabled="isLoading">+ REGISTRAR / FUNDIR</button>
            </form>

            <div class="t-table-container t-panel">
                <table class="t-table">
                    <thead>
                        <tr>
                            <th @click="sortBy('id')" class="sortable" :class="{ active: sortKey === 'id' }">
                                ID <span class="sort-icon" v-if="sortKey === 'id'">{{ sortOrder > 0 ? '▲' : '▼'
                                }}</span>
                            </th>
                            <th @click="sortBy('name')" class="sortable" :class="{ active: sortKey === 'name' }">
                                Nome do Insumo <span class="sort-icon" v-if="sortKey === 'name'">{{ sortOrder > 0 ? '▲'
                                    : '▼' }}</span>
                            </th>
                            <th @click="sortBy('category_id')" class="sortable"
                                :class="{ active: sortKey === 'category_id' }">
                                Categoria <span class="sort-icon" v-if="sortKey === 'category_id'">{{ sortOrder > 0 ?
                                    '▲' : '▼' }}</span>
                            </th>
                            <th @click="sortBy('current_quantity')" class="sortable text-right"
                                :class="{ active: sortKey === 'current_quantity' }">
                                Qtd Atual <span class="sort-icon" v-if="sortKey === 'current_quantity'">{{ sortOrder > 0
                                    ? '▲' : '▼' }}</span>
                            </th>
                            <th @click="sortBy('min_quantity')" class="sortable text-right"
                                :class="{ active: sortKey === 'min_quantity' }">
                                Min. Segurança <span class="sort-icon" v-if="sortKey === 'min_quantity'">{{ sortOrder >
                                    0 ? '▲' : '▼' }}</span>
                            </th>
                            <th class="text-center">Status</th>
                            <th class="text-center">Ações Táticas</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="item in sortedInventory" :key="item.id">
                            <td class="id-cell">#{{ item.id }}</td>
                            <td class="item-name">{{ item.name }}</td>
                            <td>{{ getCategoryName(item.category_id) }}</td>
                            <td class="qtd-cell text-right">
                                {{ parseFloat(item.current_quantity).toFixed(2) }} <span class="unit-text-table">{{
                                    getUnitSymbol(item.unit_id) }}</span>
                            </td>
                            <td class="qtd-cell text-right text-muted">
                                {{ parseFloat(item.min_quantity).toFixed(2) }} <span class="unit-text-table">{{
                                    getUnitSymbol(item.unit_id) }}</span>
                            </td>
                            <td class="text-center">
                                <span :class="['status-badge', getStatusClass(item)]">
                                    {{ getStatusText(item) }}
                                </span>
                            </td>
                            <td>
                                <div class="action-cell">
                                    <button @click="handleMovement(item.id, 'add')" class="btn-move add"
                                        title="Adicionar Entrada">+</button>
                                    <button @click="handleMovement(item.id, 'remove')" class="btn-move remove"
                                        title="Registrar Saída">-</button>
                                    <span class="action-divider">|</span>
                                    <button @click="deleteItem(item.id, item.name)" class="btn-move delete"
                                        title="Apagar Registro do Banco">X</button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import api from '../../api';

// Configuração do Chart.js
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'vue-chartjs';
ChartJS.register(ArcElement, Tooltip, Legend);

const activeTab = ref('dash');
const inventory = ref([]);
const categories = ref([]);
const units = ref([]);

const form = ref({ name: '', category_id: '', unit_id: '', current_quantity: '', min_quantity: '' });
const isLoading = ref(false);
const error = ref('');
const chartDataReady = ref(false);

// Gatilho para forçar a animação do gráfico sempre que a aba for aberta
const chartRenderKey = ref(0);

watch(activeTab, (newTab) => {
    if (newTab === 'dash') {
        chartRenderKey.value += 1; // Força a re-renderização e a animação
    }
});

// --- LÓGICA DE ORDENAÇÃO (SORTING) ---
const sortKey = ref('name');
const sortOrder = ref(1);

const sortBy = (key) => {
    if (sortKey.value === key) {
        sortOrder.value *= -1;
    } else {
        sortKey.value = key;
        sortOrder.value = 1;
    }
};

const sortedInventory = computed(() => {
    return [...inventory.value].sort((a, b) => {
        let valA = a[sortKey.value];
        let valB = b[sortKey.value];

        if (sortKey.value === 'category_id') {
            valA = getCategoryName(valA);
            valB = getCategoryName(valB);
        }

        if (sortKey.value === 'current_quantity' || sortKey.value === 'min_quantity' || sortKey.value === 'id') {
            valA = Number(valA);
            valB = Number(valB);
        } else {
            valA = String(valA).toLowerCase();
            valB = String(valB).toLowerCase();
        }

        if (valA < valB) return -1 * sortOrder.value;
        if (valA > valB) return 1 * sortOrder.value;
        return 0;
    });
});

// --- GRÁFICO: CÁLCULO DE PROPORÇÃO E UNIDADES ---
const categoryUnitsMap = ref({}); // Guarda a unidade de medida de cada categoria

const categoryChartData = computed(() => {
    if (inventory.value.length === 0 || categories.value.length === 0) return null;

    const totals = {};
    const unitsMap = {};

    inventory.value.forEach(item => {
        const catName = getCategoryName(item.category_id);
        const itemQuantity = parseFloat(item.current_quantity) || 0;

        totals[catName] = (totals[catName] || 0) + itemQuantity;

        // Salva o símbolo da unidade para ser usado no Tooltip depois
        if (!unitsMap[catName]) {
            unitsMap[catName] = getUnitSymbol(item.unit_id);
        }
    });

    categoryUnitsMap.value = unitsMap; // Atualiza a referência global

    const labels = Object.keys(totals).filter(k => totals[k] > 0);
    const data = labels.map(k => totals[k]);
    const bgColors = ['#00ff41', '#333333', '#ffb000', '#ff003c', '#0055ff', '#008f11'];

    return {
        labels,
        datasets: [{
            data,
            backgroundColor: bgColors.slice(0, labels.length),
            borderColor: '#111111',
            borderWidth: 2,
            hoverOffset: 6
        }]
    };
});

// Opções do Gráfico como Computed para acessar o categoryUnitsMap atualizado
const chartOptions = computed(() => ({
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%',
    animation: {
        animateScale: true,
        animateRotate: true,
        duration: 1500,
        easing: 'easeOutQuart'
    },
    plugins: {
        legend: {
            position: 'right',
            labels: { color: '#e0e0e0', font: { family: 'Courier New', size: 12 } }
        },
        tooltip: {
            backgroundColor: 'rgba(0,0,0,0.9)',
            titleFont: { family: 'Courier New' },
            bodyFont: { family: 'Courier New', size: 13 },
            borderColor: '#00ff41',
            borderWidth: 1,
            callbacks: {
                label: function(context) {
                    let label = context.label || '';
                    if (label) { label += ': '; }
                    if (context.parsed !== null) {
                        // Busca a unidade correta mapeada para esta categoria
                        const unit = categoryUnitsMap.value[context.label] || '';
                        label += parseFloat(context.parsed).toFixed(2) + ' ' + unit;
                    }
                    return label;
                }
            }
        }
    }
}));

const fetchSupportData = async () => {
    try {
        const [catRes, unitRes] = await Promise.all([api.get('/vesta/categories'), api.get('/vesta/units')]);
        categories.value = catRes.data.data;
        units.value = unitRes.data.data;
    } catch (err) {
        error.value = 'Falha de comunicação com o banco de categorias.';
    }
};

const fetchInventory = async () => {
    try {
        const response = await api.get('/vesta/inventory');
        inventory.value = response.data.data;
        chartDataReady.value = true;
        chartRenderKey.value += 1; // Dispara animação na primeira carga
    } catch (err) {
        error.value = 'Falha ao sincronizar a malha de estoque.';
    }
};

const criticalItems = computed(() => inventory.value.filter(item => Number(item.current_quantity) <= Number(item.min_quantity)));
const totalStockedUnits = computed(() => inventory.value.reduce((acc, item) => acc + Number(item.current_quantity), 0).toFixed(2));

const addOrUpdateItem = async () => {
    isLoading.value = true;
    error.value = '';
    try {
        await api.post('/vesta/inventory', form.value);
        form.value = { name: '', category_id: '', unit_id: '', current_quantity: '', min_quantity: '' };
        await fetchInventory();
        if (activeTab.value === 'dash') activeTab.value = 'manage';
    } catch (err) {
        error.value = err.response?.data?.message || 'Erro na operação de registro.';
    } finally {
        isLoading.value = false;
    }
};

const handleMovement = async (itemId, type) => {
    const amountStr = window.prompt(`Operação de ${type === 'add' ? 'ENTRADA' : 'SAÍDA'}.\nDigite a quantidade exata:`);
    if (!amountStr) return;

    let amount = parseFloat(amountStr.replace(',', '.'));
    if (isNaN(amount) || amount <= 0) return alert('Quantidade inválida.');

    const delta = type === 'add' ? amount : -Math.abs(amount);

    try {
        await api.post(`/vesta/inventory/${itemId}/move`, { delta });
        await fetchInventory();
    } catch (err) {
        alert('Erro ao confirmar movimentação tática com o Mainframe.');
    }
};

const deleteItem = async (itemId, itemName) => {
    const confirm = window.confirm(`[AVISO DE EXCLUSÃO]\nVocê está prestes a apagar o registro "${itemName}" do Mainframe.\nConfirma a operação?`);
    if (!confirm) return;

    try {
        await api.delete(`/vesta/inventory/${itemId}`);
        await fetchInventory();
    } catch (err) {
        alert('Falha ao tentar excluir o item. Verifique as permissões de acesso.');
    }
};

const getCategoryName = (id) => categories.value.find(c => c.id === id)?.name || 'N/A';
const getUnitSymbol = (id) => units.value.find(u => u.id === id)?.symbol || '';

const getStatusClass = (item) => {
    const current = Number(item.current_quantity), min = Number(item.min_quantity);
    if (current <= 0) return 'critical';
    if (current <= min) return 'warning';
    return 'nominal';
};

const getStatusText = (item) => {
    const current = Number(item.current_quantity), min = Number(item.min_quantity);
    if (current <= 0) return 'ESGOTADO';
    if (current <= min) return 'CRÍTICO';
    return 'NOMINAL';
};

onMounted(async () => {
    await fetchSupportData();
    await fetchInventory();
});
</script>

<style scoped>
.tabs-container {
    display: flex;
    gap: 10px;
}

.dashboard-grid {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 20px;
    align-content: start;
}

.chart-panel {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 300px;
}

.chart-container {
    position: relative;
    width: 100%;
    height: 250px;
    display: flex;
    justify-content: center;
    align-items: center;
}

.kpi-column {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.dash-card {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 25px;
    border-top: 3px solid var(--color-nominal);
    flex: 1;
}

.warning-card {
    border-top-color: var(--color-critical);
    background: rgba(255, 0, 60, 0.05);
}

.dash-card h3 {
    font-family: var(--font-mono);
    font-size: 0.8rem;
    color: var(--color-text-muted);
    margin-bottom: 5px;
    text-transform: uppercase;
    text-align: center;
}

.dash-value {
    font-family: var(--font-sans);
    font-size: 2.2rem;
    font-weight: bold;
    color: var(--color-text-main);
}

.critical-text {
    color: var(--color-critical);
}

.unit-text {
    font-size: 0.7rem;
    color: var(--color-text-muted);
}

.full-width {
    grid-column: 1 / -1;
}

.panel-title {
    font-family: var(--font-mono);
    color: var(--color-alert);
    margin-bottom: 15px;
    font-size: 1rem;
    border-bottom: 1px solid var(--bg-panel-border);
    padding-bottom: 10px;
}

.nominal-text {
    color: var(--color-nominal);
    font-family: var(--font-mono);
}

.error-msg {
    background: rgba(255, 0, 60, 0.1);
    border: 1px solid var(--color-critical);
    color: var(--color-critical);
    padding: 10px;
    margin-bottom: 15px;
    font-family: var(--font-mono);
    font-size: 0.9rem;
}

/* --- AJUSTES DO GRID DA TABELA --- */
.t-table td {
    vertical-align: middle;
    /* Alinha o texto e botões no centro horizontal da linha */
}

.id-cell {
    color: var(--color-text-muted);
    font-size: 0.85rem;
}

.item-name {
    color: var(--color-text-main);
    font-weight: bold;
}

.qtd-cell {
    font-weight: bold;
}

.unit-text-table {
    font-size: 0.75rem;
    color: var(--color-text-muted);
    font-weight: normal;
    margin-left: 2px;
}

.text-right {
    text-align: right !important;
}

.text-center {
    text-align: center !important;
}

/* Cabeçalhos Ordenáveis */
th.sortable {
    cursor: pointer;
    user-select: none;
    transition: color 0.2s;
}

th.sortable:hover {
    color: var(--color-nominal);
}

th.active {
    color: var(--color-nominal);
}

.sort-icon {
    font-size: 0.7rem;
    margin-left: 5px;
    opacity: 0.8;
}

/* Bloco de Ações Alinhado */
.action-cell {
    display: flex;
    gap: 8px;
    align-items: center;
    justify-content: center;
    /* Centraliza tudo no meio da coluna */
}

.action-divider {
    color: var(--bg-panel-border);
    font-size: 1.2rem;
}

.btn-move {
    width: 30px;
    height: 30px;
    font-weight: bold;
    font-family: var(--font-mono);
    cursor: pointer;
    border: none;
    font-size: 1.1rem;
    border-radius: 3px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.1s, opacity 0.2s;
}

.btn-move:active {
    transform: scale(0.95);
}

.btn-move.add {
    background: var(--color-nominal);
    color: var(--bg-dark);
}

.btn-move.remove {
    background: var(--color-alert);
    color: var(--bg-dark);
}

.btn-move.delete {
    background: transparent;
    color: var(--color-critical);
    border: 1px solid var(--color-critical);
    font-size: 0.9rem;
}

.btn-move:hover {
    opacity: 0.8;
}

.btn-move.delete:hover {
    background: var(--color-critical);
    color: var(--bg-dark);
}

.loading-text {
    font-family: var(--font-mono);
    color: var(--color-text-muted);
    animation: pulse 1.5s infinite;
}

@media (max-width: 1024px) {
    .dashboard-grid {
        grid-template-columns: 1fr;
    }

    .kpi-column {
        flex-direction: row;
        flex-wrap: wrap;
    }

    .dash-card {
        min-width: 200px;
    }
}
</style>