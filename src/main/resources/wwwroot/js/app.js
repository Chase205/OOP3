const API_URL = 'http://localhost:8080';
const API_BASE = `${API_URL}/api`;

let garages = [];
let notificationTimeout = null;

const carConstructors = [
    {
        name: 'Конструктор 1: Базовый',
        description: 'Car(name, engineType, doors) + выбор гаража',
        fields: [
            { name: 'name', label: 'Название', type: 'text', required: true },
            { name: 'engineType', label: 'Тип двигателя', type: 'text', required: true },
            { name: 'doors', label: 'Кол-во дверей', type: 'number', required: true, min: 1 }
        ],
        endpoint: '/create'
    },
    {
        name: 'Конструктор 2: Полный',
        description: 'Car(name, maxSpeed, enabled, engineType, year, doors, country) + выбор гаража',
        fields: [
            { name: 'name', label: 'Название', type: 'text', required: true },
            { name: 'maxSpeed', label: 'Макс. скорость', type: 'number', required: true },
            { name: 'enabled', label: 'Включен', type: 'checkbox' },
            { name: 'engineType', label: 'Тип двигателя', type: 'text', required: true },
            { name: 'year', label: 'Год выпуска', type: 'text', required: true },
            { name: 'doors', label: 'Кол-во дверей', type: 'number', required: true, min: 1 },
            { name: 'country', label: 'Страна', type: 'text', required: true }
        ],
        endpoint: '/create-full'
    },
    {
        name: 'Конструктор 3: Пустой',
        description: 'Car() - пустой конструктор (default: engineType="Unknown", doors=0, year="2024")',
        fields: [
            { name: 'name', label: 'Название', type: 'text', required: true }
        ],
        endpoint: '/create-empty'
    }
];

const airplaneConstructors = [
    {
        name: 'Конструктор 1: Базовый',
        description: 'Airplane(name, engineType, flightRange) + выбор гаража',
        fields: [
            { name: 'name', label: 'Название', type: 'text', required: true },
            { name: 'engineType', label: 'Тип двигателя', type: 'text', required: true },
            { name: 'flightRange', label: 'Дальность (км)', type: 'number', required: true, min: 1 }
        ],
        endpoint: '/create'
    },
    {
        name: 'Конструктор 2: Полный',
        description: 'Airplane(name, maxSpeed, enabled, engineType, year, flightRange, fuelCapacity) + выбор гаража',
        fields: [
            { name: 'name', label: 'Название', type: 'text', required: true },
            { name: 'maxSpeed', label: 'Макс. скорость', type: 'number', required: true },
            { name: 'enabled', label: 'Включен', type: 'checkbox' },
            { name: 'engineType', label: 'Тип двигателя', type: 'text', required: true },
            { name: 'year', label: 'Год выпуска', type: 'text', required: true },
            { name: 'flightRange', label: 'Дальность (км)', type: 'number', required: true, min: 1 },
            { name: 'fuelCapacity', label: 'Ёмкость топлива', type: 'text', required: true }
        ],
        endpoint: '/create-full'
    },
    {
        name: 'Конструктор 3: Пустой',
        description: 'Airplane() - пустой конструктор (default: engineType="Unknown", flightRange=0, year="2024")',
        fields: [
            { name: 'name', label: 'Название', type: 'text', required: true }
        ],
        endpoint: '/create-empty'
    }
];

const bicycleConstructors = [
    {
        name: 'Конструктор 1: Базовый',
        description: 'Bicycle(name, bicycleType, gearCount) + выбор гаража',
        fields: [
            { name: 'name', label: 'Название', type: 'text', required: true },
            { name: 'bicycleType', label: 'Тип велосипеда', type: 'text', required: true },
            { name: 'gearCount', label: 'Кол-во передач', type: 'number', required: true, min: 1 }
        ],
        endpoint: '/create'
    },
    {
        name: 'Конструктор 2: Полный',
        description: 'Bicycle(name, maxSpeed, enabled, humanPowered, bicycleType, gearCount, country) + выбор гаража',
        fields: [
            { name: 'name', label: 'Название', type: 'text', required: true },
            { name: 'maxSpeed', label: 'Макс. скорость', type: 'number', required: true },
            { name: 'enabled', label: 'Включен', type: 'checkbox' },
            { name: 'humanPowered', label: 'Мыш. сила', type: 'checkbox' },
            { name: 'bicycleType', label: 'Тип велосипеда', type: 'text', required: true },
            { name: 'gearCount', label: 'Кол-во передач', type: 'number', required: true, min: 1 },
            { name: 'country', label: 'Страна', type: 'text', required: true }
        ],
        endpoint: '/create-full'
    },
    {
        name: 'Конструктор 3: Пустой',
        description: 'Bicycle() - пустой конструктор (default: bicycleType="Unknown", gearCount=0, humanPowered=false)',
        fields: [
            { name: 'name', label: 'Название', type: 'text', required: true }
        ],
        endpoint: '/create-empty'
    }
];

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

async function initializeApp() {
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.addEventListener('click', () => switchTab(tab.dataset.tab));
    });
    document.getElementById('refreshBtn')?.addEventListener('click', () => loadAllData());
    document.getElementById('createGarageBtn')?.addEventListener('click', () => createGarage());
    await loadAllData();
    renderCarConstructors();
    renderAirplaneConstructors();
    renderBicycleConstructors();
}

function switchTab(tabId) {
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.tab === tabId);
    });
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `${tabId}Tab`);
    });
}

async function loadAllData() {
    showLoading(true);
    try {
        await Promise.all([
            loadGarages(),
            loadBaseEntities(),
            loadCars(),
            loadAirplanes(),
            loadBicycles()
        ]);
        showNotification('All data loaded', 'success', false);
    } catch (error) {
        console.error('Error loading data:', error);
        showError('Error loading data');
    } finally {
        showLoading(false);
    }
}

async function loadGarages() {
    try {
        const response = await fetch(`${API_BASE}/garage/all`);
        if (!response.ok) throw new Error('Failed to fetch garages');
        garages = await response.json();
        displayGarages();
        document.getElementById('garageCount').textContent = garages.length;
        renderCarConstructors();
        renderAirplaneConstructors();
        renderBicycleConstructors();
    } catch (error) {
        console.error('Error loading garages:', error);
    }
}

function displayGarages() {
    const grid = document.getElementById('garagesGrid');
    if (!grid) return;
    if (garages.length === 0) {
        grid.innerHTML = '<div style="text-align: center; padding: 40px; grid-column: 1/-1;">No garages created</div>';
        return;
    }
    grid.innerHTML = garages.map(garage => {
        const transportCount = garage.transports ? garage.transports.length : 0;
        return `
        <div class="shop-card">
            <h4>Garage: ${escapeHtml(garage.name || 'No name')}</h4>
            <p>ID: <strong>${garage.id}</strong> | Address: ${escapeHtml(garage.address || '—')} | Transports: <strong>${transportCount}</strong></p>
            <div class="shop-card-buttons">
                <button class="btn btn-sm btn-info" onclick="viewGarageTransports(${garage.id}, '${escapeHtml(garage.name || 'No name')}')">Show transports</button>
                <button class="btn btn-sm btn-warning" onclick="editGarage(${garage.id}, '${escapeHtml(garage.name || '')}', '${escapeHtml(garage.address || '')}')">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deleteGarage(${garage.id})">Delete</button>
            </div>
        </div>
        `;
    }).join('');
}

async function viewGarageTransports(garageId, garageName) {
    showLoading(true);
    try {
        const response = await fetch(`${API_BASE}/garage/${garageId}/transports`);
        if (!response.ok) throw new Error('Failed to fetch garage transports');
        const transports = await response.json();

        document.getElementById('garageTransportsModalTitle').textContent = `Transports in garage: ${garageName}`;
        const content = document.getElementById('garageTransportsContent');

        if (!transports || transports.length === 0) {
            content.innerHTML = '<p style="text-align: center; padding: 40px; color: #999;">No transports in this garage</p>';
        } else {
            content.innerHTML = `
                <div class="table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Type</th>
                                <th>Name</th>
                                <th>Max Speed</th>
                                <th>Enabled</th>
                                <th>Details</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${transports.map(t => {
                let specs = '';
                let typeIcon = '?';
                if (t.type === 'car') { typeIcon = 'Car'; specs = `Engine: ${escapeHtml(t.engineType || '-')}, Doors: ${t.doors || '-'}`; }
                else if (t.type === 'airplane') { typeIcon = 'Airplane'; specs = `Engine: ${escapeHtml(t.engineType || '-')}, Range: ${t.flightRange || '-'} km`; }
                else if (t.type === 'bicycle') { typeIcon = 'Bicycle'; specs = `Type: ${escapeHtml(t.bicycleType || '-')}, Gears: ${t.gearCount || '-'}`; }
                return `
                                <tr>
                                    <td>${t.id || '-'}</td>
                                    <td>${typeIcon}</td>
                                    <td>${escapeHtml(t.name || '-')}</td>
                                    <td>${t.maxSpeed || '-'}</td>
                                    <td>${t.enabled ? 'Yes' : 'No'}</td>
                                    <td>${specs}</td>
                                    <td class="action-buttons">
                                        <button class="delete-btn" onclick="removeFromGarage(${garageId}, ${t.id})">Remove</button>
                                    </td>
                                </tr>
                                `;
            }).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        }
        document.getElementById('garageTransportsModal').style.display = 'block';
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error loading garage transports', 'error');
    } finally {
        showLoading(false);
    }
}

function closeGarageTransportsModal() {
    document.getElementById('garageTransportsModal').style.display = 'none';
}

async function removeFromGarage(garageId, transportId) {
    if (!confirm('Remove this transport from garage?')) return;
    showLoading(true);
    try {
        const response = await fetch(`${API_BASE}/garage/${garageId}/remove-transport/${transportId}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to remove');
        showNotification('Transport removed from garage', 'success');
        await loadAllData();
        const modal = document.getElementById('garageTransportsModal');
        if (modal.style.display === 'block') {
            const title = document.getElementById('garageTransportsModalTitle').textContent;
            const name = title.replace('Transports in garage: ', '');
            await viewGarageTransports(garageId, name);
        }
    } catch (error) {
        showNotification('Error removing transport from garage', 'error');
    } finally {
        showLoading(false);
    }
}

async function createGarage() {
    const nameInput = document.getElementById('garageNameInput');
    const addressInput = document.getElementById('garageAddressInput');
    const name = nameInput.value.trim();
    const address = addressInput.value.trim();
    if (!name) { showNotification('Enter garage name', 'error'); return; }
    showLoading(true);
    try {
        const response = await fetch(`${API_BASE}/garage/create?name=${encodeURIComponent(name)}&address=${encodeURIComponent(address)}`, { method: 'POST' });
        if (!response.ok) throw new Error('Failed to create garage');
        showNotification(`Garage "${name}" created`, 'success');
        nameInput.value = '';
        addressInput.value = '';
        await loadGarages();
    } catch (error) {
        showNotification('Error creating garage', 'error');
    } finally {
        showLoading(false);
    }
}

async function editGarage(id, currentName, currentAddress) {
    const newName = prompt('Enter new garage name:', currentName);
    if (!newName || newName === currentName) return;
    const newAddress = prompt('Enter new address:', currentAddress) || '';
    showLoading(true);
    try {
        const response = await fetch(`${API_BASE}/garage/${id}?name=${encodeURIComponent(newName)}&address=${encodeURIComponent(newAddress)}`, { method: 'PUT' });
        if (!response.ok) throw new Error('Failed to update garage');
        showNotification('Garage updated', 'success');
        await loadGarages();
    } catch (error) {
        showNotification('Error updating garage', 'error');
    } finally {
        showLoading(false);
    }
}

async function deleteGarage(id) {
    if (!confirm('Delete garage? All transports in it will also be deleted!')) return;
    showLoading(true);
    try {
        const response = await fetch(`${API_BASE}/garage/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to delete garage');
        showNotification('Garage deleted', 'success');
        await loadAllData();
    } catch (error) {
        showNotification('Error deleting garage', 'error');
    } finally {
        showLoading(false);
    }
}

window.addEventListener('click', (event) => {
    const modal = document.getElementById('garageTransportsModal');
    if (event.target === modal) closeGarageTransportsModal();
});

async function loadBaseEntities() {
    try {
        const response = await fetch(`${API_BASE}/transport`);
        if (!response.ok) throw new Error('Failed to fetch transports');
        const entities = await response.json();
        displayBaseEntities(entities);
        document.getElementById('entityCount').textContent = entities.length;
    } catch (error) {
        console.error('Error loading transports:', error);
    }
}

function displayBaseEntities(entities) {
    const tbody = document.getElementById('baseTableBody');
    if (!tbody) return;
    if (entities.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No data</td></tr>';
        return;
    }
    tbody.innerHTML = entities.map(entity => `
        <tr>
            <td>${entity.id || '-'}</td>
            <td>${escapeHtml(entity.name || '-')}</td>
            <td>${entity.maxSpeed || '-'}</td>
            <td>${entity.enabled ? 'Yes' : 'No'}</td>
            <td>${escapeHtml(entity.garageName || '—')}</td>
            <td class="action-buttons">
                <button class="method-btn" onclick="callMethod('transport', ${entity.id}, 'displayInfo')">Info</button>
                <button class="method-btn" onclick="callMethod('transport', ${entity.id}, 'calculateFuelConsumption')">Fuel</button>
                <button class="method-btn" onclick="callMethod('transport', ${entity.id}, 'switchDevice')">On/Off</button>
                <button class="method-btn" onclick="callMethod('transport', ${entity.id}, 'move')">Move</button>
                <button class="method-btn" onclick="callMethod('transport', ${entity.id}, 'stop')">Stop</button>
                <button class="delete-btn" onclick="deleteBaseEntity(${entity.id})">Delete</button>
                <button class="edit-btn" onclick='showEditTransportModal(${entity.id}, "${escapeHtml(entity.name || '')}", ${entity.maxSpeed || 0}, ${entity.enabled}, ${entity.garageId || 'null'})'>Edit</button>
            </td>
        </tr>
    `).join('');
}

async function deleteBaseEntity(id) {
    if (!confirm('Delete record?')) return;
    try {
        await fetch(`${API_BASE}/transport/${id}`, { method: 'DELETE' });
        showNotification('Record deleted', 'success');
        await loadAllData();
    } catch (error) {
        showNotification('Error deleting', 'error');
    }
}

async function loadCars() {
    try {
        const response = await fetch(`${API_BASE}/car`);
        if (!response.ok) throw new Error('Failed to fetch cars');
        const cars = await response.json();
        displayCars(cars);
    } catch (error) {
        console.error('Error loading cars:', error);
    }
}

function displayCars(cars) {
    const tbody = document.getElementById('carTableBody');
    if (!tbody) return;
    if (!cars || cars.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No data</td></tr>';
        return;
    }
    tbody.innerHTML = cars.map(car => `
        <tr>
            <td>${car.id || '-'}</td>
            <td>${escapeHtml(car.name || '-')}</td>
            <td>${escapeHtml(car.engineType || '-')}</td>
            <td>${car.doors || '-'}</td>
            <td>${escapeHtml(car.country || '-')}</td>
            <td class="action-buttons">
                <button class="method-btn" onclick="callMethod('car', ${car.id}, 'displayInfo')">Info</button>
                <button class="method-btn" onclick="callMethod('car', ${car.id}, 'calculateFuelConsumption')">Fuel</button>
                <button class="method-btn" onclick="callMethod('car', ${car.id}, 'switchDevice')">On/Off</button>
                <button class="method-btn" onclick="callMethod('car', ${car.id}, 'openDoors')">Open doors</button>
                <button class="method-btn" onclick="callMethod('car', ${car.id}, 'playMusic')">Music</button>
                <button class="method-btn" onclick="showUpgradeEngineModal(${car.id})">Upgrade engine</button>
                <button class="delete-btn" onclick="deleteCar(${car.id})">Delete</button>
                <button class="edit-btn" onclick="editCarById(${car.id})">Edit</button>
            </td>
        </tr>
    `).join('');
}

async function deleteCar(id) {
    if (!confirm('Delete car?')) return;
    try {
        await fetch(`${API_BASE}/car/${id}`, { method: 'DELETE' });
        showNotification('Car deleted', 'success');
        await loadAllData();
    } catch (error) {
        showNotification('Error deleting', 'error');
    }
}

function showUpgradeEngineModal(id) {
    const modal = document.createElement('div');
    modal.id = 'inputModal';
    modal.style.cssText = `position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,0.2); z-index: 10000; width: 350px; max-width: 90%;`;
    modal.innerHTML = `
        <div style="background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); color: white; padding: 15px 20px; border-radius: 12px 12px 0 0;">
            <strong>Upgrade Engine</strong>
            <button onclick="closeInputModal()" style="float: right; background: none; border: none; color: white; font-size: 24px; cursor: pointer;">&times;</button>
        </div>
        <div style="padding: 20px;">
            <label style="display: block; margin-bottom: 8px; font-weight: bold;">New engine type:</label>
            <input type="text" id="newEngineInput" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;" placeholder="e.g. V8">
        </div>
        <div style="padding: 12px 20px; border-top: 1px solid #e0e0e0; text-align: right;">
            <button onclick="closeInputModal()" style="background: #999; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; margin-right: 8px;">Cancel</button>
            <button onclick="upgradeEngine(${id})" style="background: #e74c3c; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">Upgrade</button>
        </div>`;
    const overlay = createOverlay();
    document.body.appendChild(overlay);
    document.body.appendChild(modal);
}

function showExtendFlightRangeModal(id) {
    const modal = document.createElement('div');
    modal.id = 'inputModal';
    modal.style.cssText = `position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,0.2); z-index: 10000; width: 350px; max-width: 90%;`;
    modal.innerHTML = `
        <div style="background: linear-gradient(135deg, #9b59b6 0%, #8e44ad 100%); color: white; padding: 15px 20px; border-radius: 12px 12px 0 0;">
            <strong>Extend Flight Range</strong>
            <button onclick="closeInputModal()" style="float: right; background: none; border: none; color: white; font-size: 24px; cursor: pointer;">&times;</button>
        </div>
        <div style="padding: 20px;">
            <label style="display: block; margin-bottom: 8px; font-weight: bold;">Additional range (km):</label>
            <input type="number" id="newRangeInput" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;" placeholder="1000" min="1">
        </div>
        <div style="padding: 12px 20px; border-top: 1px solid #e0e0e0; text-align: right;">
            <button onclick="closeInputModal()" style="background: #999; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; margin-right: 8px;">Cancel</button>
            <button onclick="extendFlightRange(${id})" style="background: #9b59b6; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">Extend</button>
        </div>`;
    const overlay = createOverlay();
    document.body.appendChild(overlay);
    document.body.appendChild(modal);
}

function showAdjustGearsModal(id) {
    const modal = document.createElement('div');
    modal.id = 'inputModal';
    modal.style.cssText = `position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,0.2); z-index: 10000; width: 350px; max-width: 90%;`;
    modal.innerHTML = `
        <div style="background: linear-gradient(135deg, #27ae60 0%, #1e8449 100%); color: white; padding: 15px 20px; border-radius: 12px 12px 0 0;">
            <strong>Adjust Gears</strong>
            <button onclick="closeInputModal()" style="float: right; background: none; border: none; color: white; font-size: 24px; cursor: pointer;">&times;</button>
        </div>
        <div style="padding: 20px;">
            <label style="display: block; margin-bottom: 8px; font-weight: bold;">New gear count:</label>
            <input type="number" id="newGearInput" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;" placeholder="21" min="1">
        </div>
        <div style="padding: 12px 20px; border-top: 1px solid #e0e0e0; text-align: right;">
            <button onclick="closeInputModal()" style="background: #999; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; margin-right: 8px;">Cancel</button>
            <button onclick="adjustGears(${id})" style="background: #27ae60; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">Adjust</button>
        </div>`;
    const overlay = createOverlay();
    document.body.appendChild(overlay);
    document.body.appendChild(modal);
}

function createOverlay() {
    const overlay = document.createElement('div');
    overlay.id = 'inputModalOverlay';
    overlay.style.cssText = `position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 9999;`;
    overlay.onclick = closeInputModal;
    return overlay;
}

function closeInputModal() {
    const m = document.getElementById('inputModal');
    const o = document.getElementById('inputModalOverlay');
    if (m) m.remove();
    if (o) o.remove();
}

async function upgradeEngine(id) {
    const input = document.getElementById('newEngineInput');
    const newEngine = input?.value.trim();
    if (!newEngine) { showNotification('Enter engine type!', 'error'); return; }
    showLoading(true);
    try {
        const response = await fetch(`${API_BASE}/car/call_method/upgradeEngine`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, newEngineType: newEngine, methodInfo: { methodName: 'upgradeEngine' } })
        });
        const result = await response.json();
        closeInputModal();
        if (result.status === 'success') {
            showNotificationWithOutput('Upgrade Engine', result.message);
            await loadAllData();
        } else {
            showNotification(result.message || 'Error', 'error');
        }
    } catch (error) {
        showNotification('Error upgrading engine', 'error');
    } finally {
        showLoading(false);
    }
}

async function extendFlightRange(id) {
    const input = document.getElementById('newRangeInput');
    const newRange = parseInt(input?.value);
    if (!newRange || newRange < 1) { showNotification('Enter valid range!', 'error'); return; }
    showLoading(true);
    try {
        const response = await fetch(`${API_BASE}/airplane/call_method/extendFlightRange`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, additionalRange: newRange, methodInfo: { methodName: 'extendFlightRange' } })
        });
        const result = await response.json();
        closeInputModal();
        if (result.status === 'success') {
            showNotificationWithOutput('Extend Range', result.message);
            await loadAllData();
        } else {
            showNotification(result.message || 'Error', 'error');
        }
    } catch (error) {
        showNotification('Error extending range', 'error');
    } finally {
        showLoading(false);
    }
}

async function adjustGears(id) {
    const input = document.getElementById('newGearInput');
    const newGearCount = parseInt(input?.value);
    if (!newGearCount || newGearCount < 1) { showNotification('Enter valid gear count!', 'error'); return; }
    showLoading(true);
    try {
        const response = await fetch(`${API_BASE}/bicycle/call_method/adjustGears`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, newGearCount, methodInfo: { methodName: 'adjustGears' } })
        });
        const result = await response.json();
        closeInputModal();
        if (result.status === 'success') {
            showNotificationWithOutput('Adjust Gears', result.message);
            await loadAllData();
        } else {
            showNotification(result.message || 'Error', 'error');
        }
    } catch (error) {
        showNotification('Error adjusting gears', 'error');
    } finally {
        showLoading(false);
    }
}

async function loadAirplanes() {
    try {
        const response = await fetch(`${API_BASE}/airplane`);
        if (!response.ok) throw new Error('Failed to fetch airplanes');
        const airplanes = await response.json();
        displayAirplanes(airplanes);
    } catch (error) {
        console.error('Error loading airplanes:', error);
    }
}

function displayAirplanes(airplanes) {
    const tbody = document.getElementById('airplaneTableBody');
    if (!tbody) return;
    if (!airplanes || airplanes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No data</td></tr>';
        return;
    }
    tbody.innerHTML = airplanes.map(a => `
        <tr>
            <td>${a.id || '-'}</td>
            <td>${escapeHtml(a.name || '-')}</td>
            <td>${escapeHtml(a.engineType || '-')}</td>
            <td>${a.flightRange || '-'}</td>
            <td class="action-buttons">
                <button class="method-btn" onclick="callMethod('airplane', ${a.id}, 'displayInfo')">Info</button>
                <button class="method-btn" onclick="callMethod('airplane', ${a.id}, 'calculateFuelConsumption')">Fuel</button>
                <button class="method-btn" onclick="callMethod('airplane', ${a.id}, 'switchDevice')">On/Off</button>
                <button class="method-btn" onclick="callMethod('airplane', ${a.id}, 'takeoff')">Takeoff</button>
                <button class="method-btn" onclick="callMethod('airplane', ${a.id}, 'land')">Land</button>
                <button class="method-btn" onclick="showExtendFlightRangeModal(${a.id})">Extend range</button>
                <button class="delete-btn" onclick="deleteAirplane(${a.id})">Delete</button>
                <button class="edit-btn" onclick="editAirplaneById(${a.id})">Edit</button>
            </td>
        </tr>
    `).join('');
}

async function deleteAirplane(id) {
    if (!confirm('Delete airplane?')) return;
    try {
        await fetch(`${API_BASE}/airplane/${id}`, { method: 'DELETE' });
        showNotification('Airplane deleted', 'success');
        await loadAllData();
    } catch (error) {
        showNotification('Error deleting', 'error');
    }
}

async function loadBicycles() {
    try {
        const response = await fetch(`${API_BASE}/bicycle`);
        if (!response.ok) throw new Error('Failed to fetch bicycles');
        const bicycles = await response.json();
        displayBicycles(bicycles);
    } catch (error) {
        console.error('Error loading bicycles:', error);
    }
}

function displayBicycles(bicycles) {
    const tbody = document.getElementById('bicycleTableBody');
    if (!tbody) return;
    if (!bicycles || bicycles.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No data</td></tr>';
        return;
    }
    tbody.innerHTML = bicycles.map(b => `
        <tr>
            <td>${b.id || '-'}</td>
            <td>${escapeHtml(b.name || '-')}</td>
            <td>${escapeHtml(b.bicycleType || '-')}</td>
            <td>${b.gearCount || '-'}</td>
            <td class="action-buttons">
                <button class="method-btn" onclick="callMethod('bicycle', ${b.id}, 'displayInfo')">Info</button>
                <button class="method-btn" onclick="callMethod('bicycle', ${b.id}, 'switchDevice')">On/Off</button>
                <button class="method-btn" onclick="callMethod('bicycle', ${b.id}, 'ringBell')">Ring bell</button>
                <button class="method-btn" onclick="showAdjustGearsModal(${b.id})">Adjust gears</button>
                <button class="delete-btn" onclick="deleteBicycle(${b.id})">Delete</button>
                <button class="edit-btn" onclick="editBicycleById(${b.id})">Edit</button>
            </td>
        </tr>
    `).join('');
}

async function deleteBicycle(id) {
    if (!confirm('Delete bicycle?')) return;
    try {
        await fetch(`${API_BASE}/bicycle/${id}`, { method: 'DELETE' });
        showNotification('Bicycle deleted', 'success');
        await loadAllData();
    } catch (error) {
        showNotification('Error deleting', 'error');
    }
}

async function callMethod(type, id, methodName) {
    showLoading(true);
    try {
        const response = await fetch(`${API_BASE}/${type}/call_method`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, methodInfo: { methodName } })
        });
        const result = await response.json();
        if (methodName === 'displayInfo') {
            if (result.data) showDisplayInfoResult(methodName, result.data);
            else showNotificationWithOutput(methodName, result.message || 'No data');
        } else if (methodName === 'calculateFuelConsumption') {
            if (result.data !== undefined) showNotificationWithOutput(methodName, `Fuel consumption: ${result.data}`);
            else showNotificationWithOutput(methodName, result.message || 'Done');
        } else if (methodName === 'switchDevice') {
            showNotification(result.message || 'Done', 'success');
            await loadAllData();
        } else {
            showNotificationWithOutput(methodName, result.message || 'Method executed');
            if (methodName === 'takeoff' || methodName === 'land' || methodName === 'openDoors' || methodName === 'playMusic' || methodName === 'ringBell') {
                await loadAllData();
            }
        }
    } catch (error) {
        showNotification(`Error calling ${methodName}`, 'error');
    } finally {
        showLoading(false);
    }
}

function showDisplayInfoResult(methodName, data) {
    const notification = document.getElementById('notification');
    if (!notification) return;
    if (notificationTimeout) clearTimeout(notificationTimeout);

    let html = `<strong>${methodName}</strong><br><div style="margin-top: 8px;">`;
    const fieldNames = {
        'name': 'Name', 'maxSpeed': 'Max Speed', 'enabled': 'Enabled',
        'engineType': 'Engine Type', 'year': 'Year', 'doors': 'Doors', 'country': 'Country',
        'flightRange': 'Flight Range', 'fuelCapacity': 'Fuel Capacity',
        'bicycleType': 'Bicycle Type', 'gearCount': 'Gears', 'humanPowered': 'Human Powered',
        'type': 'Type', 'id': 'ID'
    };
    const excluded = ['status'];
    for (const [key, value] of Object.entries(data)) {
        if (excluded.includes(key)) continue;
        const label = fieldNames[key] || key;
        let displayValue = value;
        if (typeof displayValue === 'boolean') displayValue = displayValue ? 'Yes' : 'No';
        html += `<div style="margin: 4px 0;"><span style="font-weight: bold;">${label}:</span> ${escapeHtml(String(displayValue))}</div>`;
    }
    html += `</div>`;

    notification.innerHTML = html;
    notification.className = 'notification success show';
    notificationTimeout = setTimeout(() => {
        notification.classList.remove('show');
        notificationTimeout = null;
    }, 8000);
}

function renderCarConstructors() {
    const container = document.getElementById('carConstructorsContainer');
    if (!container) return;
    container.innerHTML = carConstructors.map((c, idx) => `
        <div class="constructor-card">
            <h4>${c.name}</h4>
            <p class="constructor-desc" style="color: #666; font-size: 0.85rem; margin-bottom: 10px;">${c.description}</p>
            <div class="constructor-fields">
                ${c.fields.map(f => f.type === 'checkbox'
                    ? `<div class="field-group checkbox"><label>${f.label}:</label><input type="checkbox" id="${f.name}_car_${idx}"></div>`
                    : `<div class="field-group"><label>${f.label}:</label><input type="${f.type}" id="${f.name}_car_${idx}" ${f.min ? `min="${f.min}"` : ''}></div>`
                ).join('')}
                <div class="field-group">
                    <label>Garage:</label>
                    <select id="garage_select_car_${idx}" class="shop-select">
                        <option value="">-- Select garage --</option>
                        ${garages.map(g => `<option value="${g.id}">${escapeHtml(g.name)} (ID: ${g.id})</option>`).join('')}
                    </select>
                </div>
            </div>
            <button class="btn btn-primary" onclick="createCar(${idx})">Create</button>
        </div>
    `).join('');
}

function renderAirplaneConstructors() {
    const container = document.getElementById('airplaneConstructorsContainer');
    if (!container) return;
    container.innerHTML = airplaneConstructors.map((c, idx) => `
        <div class="constructor-card">
            <h4>${c.name}</h4>
            <p class="constructor-desc" style="color: #666; font-size: 0.85rem; margin-bottom: 10px;">${c.description}</p>
            <div class="constructor-fields">
                ${c.fields.map(f => f.type === 'checkbox'
                    ? `<div class="field-group checkbox"><label>${f.label}:</label><input type="checkbox" id="${f.name}_airplane_${idx}"></div>`
                    : `<div class="field-group"><label>${f.label}:</label><input type="${f.type}" id="${f.name}_airplane_${idx}" ${f.min ? `min="${f.min}"` : ''}></div>`
                ).join('')}
                <div class="field-group">
                    <label>Garage:</label>
                    <select id="garage_select_airplane_${idx}">
                        <option value="">-- Select garage --</option>
                        ${garages.map(g => `<option value="${g.id}">${escapeHtml(g.name)} (ID: ${g.id})</option>`).join('')}
                    </select>
                </div>
            </div>
            <button class="btn btn-primary" onclick="createAirplane(${idx})">Create</button>
        </div>
    `).join('');
}

function renderBicycleConstructors() {
    const container = document.getElementById('bicycleConstructorsContainer');
    if (!container) return;
    container.innerHTML = bicycleConstructors.map((c, idx) => `
        <div class="constructor-card">
            <h4>${c.name}</h4>
            <p class="constructor-desc" style="color: #666; font-size: 0.85rem; margin-bottom: 10px;">${c.description}</p>
            <div class="constructor-fields">
                ${c.fields.map(f => f.type === 'checkbox'
                    ? `<div class="field-group checkbox"><label>${f.label}:</label><input type="checkbox" id="${f.name}_bicycle_${idx}"></div>`
                    : `<div class="field-group"><label>${f.label}:</label><input type="${f.type}" id="${f.name}_bicycle_${idx}" ${f.min ? `min="${f.min}"` : ''}></div>`
                ).join('')}
                <div class="field-group">
                    <label>Garage:</label>
                    <select id="garage_select_bicycle_${idx}">
                        <option value="">-- Select garage --</option>
                        ${garages.map(g => `<option value="${g.id}">${escapeHtml(g.name)} (ID: ${g.id})</option>`).join('')}
                    </select>
                </div>
            </div>
            <button class="btn btn-primary" onclick="createBicycle(${idx})">Create</button>
        </div>
    `).join('');
}

async function createCar(idx) {
    const c = carConstructors[idx];
    const data = {};
    for (const field of c.fields) {
        const el = document.getElementById(`${field.name}_car_${idx}`);
        if (el) data[field.name] = field.type === 'checkbox' ? el.checked : (field.type === 'number' ? parseInt(el.value) : el.value);
    }
    const sel = document.getElementById(`garage_select_car_${idx}`);
    if (sel && sel.value) data.garageId = parseInt(sel.value);
    else { showNotification('Select a garage!', 'error'); return; }

    showLoading(true);
    try {
        const response = await fetch(`${API_BASE}/car${c.endpoint}`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Failed');
        showNotification('Car created', 'success');
        await loadAllData();
        c.fields.forEach(f => { const el = document.getElementById(`${f.name}_car_${idx}`); if (el) { if (f.type === 'checkbox') el.checked = false; else el.value = ''; } });
        if (sel) sel.value = '';
    } catch (error) {
        showNotification('Error creating car', 'error');
    } finally {
        showLoading(false);
    }
}

async function createAirplane(idx) {
    const c = airplaneConstructors[idx];
    const data = {};
    for (const field of c.fields) {
        const el = document.getElementById(`${field.name}_airplane_${idx}`);
        if (el) data[field.name] = field.type === 'checkbox' ? el.checked : (field.type === 'number' ? parseInt(el.value) : el.value);
    }
    const sel = document.getElementById(`garage_select_airplane_${idx}`);
    if (sel && sel.value) data.garageId = parseInt(sel.value);
    else { showNotification('Select a garage!', 'error'); return; }

    showLoading(true);
    try {
        const response = await fetch(`${API_BASE}/airplane${c.endpoint}`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Failed');
        showNotification('Airplane created', 'success');
        await loadAllData();
        c.fields.forEach(f => { const el = document.getElementById(`${f.name}_airplane_${idx}`); if (el) { if (f.type === 'checkbox') el.checked = false; else el.value = ''; } });
        if (sel) sel.value = '';
    } catch (error) {
        showNotification('Error creating airplane', 'error');
    } finally {
        showLoading(false);
    }
}

async function createBicycle(idx) {
    const c = bicycleConstructors[idx];
    const data = {};
    for (const field of c.fields) {
        const el = document.getElementById(`${field.name}_bicycle_${idx}`);
        if (el) data[field.name] = field.type === 'checkbox' ? el.checked : (field.type === 'number' ? parseInt(el.value) : el.value);
    }
    const sel = document.getElementById(`garage_select_bicycle_${idx}`);
    if (sel && sel.value) data.garageId = parseInt(sel.value);
    else { showNotification('Select a garage!', 'error'); return; }

    showLoading(true);
    try {
        const response = await fetch(`${API_BASE}/bicycle${c.endpoint}`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Failed');
        showNotification('Bicycle created', 'success');
        await loadAllData();
        c.fields.forEach(f => { const el = document.getElementById(`${f.name}_bicycle_${idx}`); if (el) { if (f.type === 'checkbox') el.checked = false; else el.value = ''; } });
        if (sel) sel.value = '';
    } catch (error) {
        showNotification('Error creating bicycle', 'error');
    } finally {
        showLoading(false);
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const d = document.createElement('div');
    d.textContent = text;
    return d.innerHTML;
}

function showLoading(show) {
    const loader = document.getElementById('loadingIndicator');
    if (loader) loader.style.display = show ? 'block' : 'none';
}

function showError(message) {
    const errorMsg = document.getElementById('errorMessage');
    if (errorMsg) {
        errorMsg.textContent = message;
        errorMsg.style.display = 'block';
        setTimeout(() => errorMsg.style.display = 'none', 5000);
    }
}

function showNotification(message, type = 'info', isMethodResult = true) {
    const notification = document.getElementById('notification');
    if (!notification) return;
    if (notificationTimeout) clearTimeout(notificationTimeout);
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    const duration = isMethodResult ? 5000 : 3000;
    notificationTimeout = setTimeout(() => {
        notification.classList.remove('show');
        notificationTimeout = null;
    }, duration);
}

function showNotificationWithOutput(methodName, output) {
    const notification = document.getElementById('notification');
    if (!notification) return;
    if (notificationTimeout) clearTimeout(notificationTimeout);
    let formattedOutput = output;
    if (typeof output === 'string' && output.includes('\n')) formattedOutput = output.replace(/\n/g, '<br>');
    notification.innerHTML = `<strong>${methodName}</strong><br><div style="font-family: monospace; font-size: 12px; margin-top: 8px;">${formattedOutput}</div>`;
    notification.className = 'notification success show';
    notificationTimeout = setTimeout(() => {
        notification.classList.remove('show');
        notificationTimeout = null;
    }, 5000);
}

function showEditTransportModal(id, currentName, currentMaxSpeed, currentEnabled, currentGarageId) {
    const modal = document.createElement('div');
    modal.id = 'editModal';
    modal.style.cssText = `position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,0.2); z-index: 10000; width: 400px; max-width: 90%;`;
    modal.innerHTML = `
        <div style="background: linear-gradient(135deg, #2196F3 0%, #1976D2 100%); color: white; padding: 15px 20px; border-radius: 12px 12px 0 0;">
            <strong>Edit Transport</strong>
            <button onclick="closeEditModal()" style="float: right; background: none; border: none; color: white; font-size: 24px; cursor: pointer;">&times;</button>
        </div>
        <div style="padding: 20px;">
            <div class="field-group" style="margin-bottom: 15px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">Name:</label>
                <input type="text" id="edit_name" value="${escapeHtml(currentName)}" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
            </div>
            <div class="field-group" style="margin-bottom: 15px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">Max Speed:</label>
                <input type="number" id="edit_maxSpeed" value="${currentMaxSpeed}" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
            </div>
            <div class="field-group checkbox" style="margin-bottom: 15px;">
                <label style="display: flex; align-items: center; gap: 8px;">
                    <input type="checkbox" id="edit_enabled" ${currentEnabled ? 'checked' : ''}> Enabled
                </label>
            </div>
            <div class="field-group" style="margin-bottom: 15px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">Garage:</label>
                <select id="edit_garageId" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
                    <option value="">-- No garage --</option>
                    ${garages.map(g => `<option value="${g.id}" ${currentGarageId == g.id ? 'selected' : ''}>${escapeHtml(g.name)} (ID: ${g.id})</option>`).join('')}
                </select>
            </div>
        </div>
        <div style="padding: 12px 20px; border-top: 1px solid #e0e0e0; text-align: right;">
            <button onclick="closeEditModal()" style="background: #999; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; margin-right: 8px;">Cancel</button>
            <button onclick="updateTransport(${id})" style="background: #2196F3; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">Save</button>
        </div>`;
    const overlay = createEditOverlay();
    document.body.appendChild(overlay);
    document.body.appendChild(modal);
}

function createEditOverlay() {
    const overlay = document.createElement('div');
    overlay.id = 'editModalOverlay';
    overlay.style.cssText = `position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 9999;`;
    overlay.onclick = closeEditModal;
    return overlay;
}

function closeEditModal() {
    const m = document.getElementById('editModal');
    const o = document.getElementById('editModalOverlay');
    if (m) m.remove();
    if (o) o.remove();
}

async function updateTransport(id) {
    const name = document.getElementById('edit_name')?.value.trim();
    const maxSpeed = parseInt(document.getElementById('edit_maxSpeed')?.value) || 0;
    const enabled = document.getElementById('edit_enabled')?.checked || false;
    const garageId = document.getElementById('edit_garageId')?.value;

    showLoading(true);
    try {
        const updates = { name, maxSpeed, enabled };
        if (garageId) updates.garageId = parseInt(garageId);
        else updates.garageId = null;

        const response = await fetch(`${API_BASE}/transport/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates)
        });
        if (!response.ok) throw new Error('Failed');
        closeEditModal();
        showNotification('Transport updated', 'success');
        await loadAllData();
    } catch (error) {
        showNotification('Error updating', 'error');
    } finally {
        showLoading(false);
    }
}

async function editCarById(id) {
    const response = await fetch(`${API_BASE}/car/${id}`);
    const car = await response.json();
    if (!car || car.id === undefined) { showNotification('Car not found', 'error'); return; }

    const modal = document.createElement('div');
    modal.id = 'editModal';
    modal.style.cssText = `position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,0.2); z-index: 10000; width: 450px; max-width: 90%;`;
    modal.innerHTML = `
        <div style="background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); color: white; padding: 15px 20px; border-radius: 12px 12px 0 0;">
            <strong>Edit Car</strong>
            <button onclick="closeEditModal()" style="float: right; background: none; border: none; color: white; font-size: 24px; cursor: pointer;">&times;</button>
        </div>
        <div style="padding: 20px;">
            <input type="text" id="edit_name" value="${escapeHtml(car.name || '')}" placeholder="Name" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
            <input type="number" id="edit_maxSpeed" value="${car.maxSpeed || 0}" placeholder="Max Speed" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
            <input type="text" id="edit_engineType" value="${escapeHtml(car.engineType || '')}" placeholder="Engine Type" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
            <input type="text" id="edit_year" value="${escapeHtml(car.year || '')}" placeholder="Year" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
            <input type="number" id="edit_doors" value="${car.doors || 4}" placeholder="Doors" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
            <input type="text" id="edit_country" value="${escapeHtml(car.country || '')}" placeholder="Country" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
            <label style="display: flex; align-items: center; gap: 8px; margin-bottom: 10px;"><input type="checkbox" id="edit_enabled" ${car.enabled ? 'checked' : ''}> Enabled</label>
            <select id="edit_garageId" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
                <option value="">-- No garage --</option>
                ${garages.map(g => `<option value="${g.id}" ${(car.garage && car.garage.id == g.id) ? 'selected' : ''}>${escapeHtml(g.name)}</option>`).join('')}
            </select>
        </div>
        <div style="padding: 12px 20px; border-top: 1px solid #e0e0e0; text-align: right;">
            <button onclick="closeEditModal()" style="background: #999; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; margin-right: 8px;">Cancel</button>
            <button onclick="updateCar(${id})" style="background: #e74c3c; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">Save</button>
        </div>`;
    const overlay = createEditOverlay();
    document.body.appendChild(overlay);
    document.body.appendChild(modal);
}

async function updateCar(id) {
    const data = {
        name: document.getElementById('edit_name')?.value,
        maxSpeed: parseInt(document.getElementById('edit_maxSpeed')?.value) || 0,
        enabled: document.getElementById('edit_enabled')?.checked || false,
        engineType: document.getElementById('edit_engineType')?.value,
        year: document.getElementById('edit_year')?.value,
        doors: parseInt(document.getElementById('edit_doors')?.value) || 4,
        country: document.getElementById('edit_country')?.value,
        garageId: document.getElementById('edit_garageId')?.value ? parseInt(document.getElementById('edit_garageId').value) : null
    };
    showLoading(true);
    try {
        await fetch(`${API_BASE}/car/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        closeEditModal();
        showNotification('Car updated', 'success');
        await loadAllData();
    } catch (error) {
        showNotification('Error updating', 'error');
    } finally { showLoading(false); }
}

async function editAirplaneById(id) {
    const response = await fetch(`${API_BASE}/airplane/${id}`);
    const airplane = await response.json();
    if (!airplane || airplane.id === undefined) { showNotification('Airplane not found', 'error'); return; }

    const modal = document.createElement('div');
    modal.id = 'editModal';
    modal.style.cssText = `position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,0.2); z-index: 10000; width: 450px; max-width: 90%;`;
    modal.innerHTML = `
        <div style="background: linear-gradient(135deg, #9b59b6 0%, #8e44ad 100%); color: white; padding: 15px 20px; border-radius: 12px 12px 0 0;">
            <strong>Edit Airplane</strong>
            <button onclick="closeEditModal()" style="float: right; background: none; border: none; color: white; font-size: 24px; cursor: pointer;">&times;</button>
        </div>
        <div style="padding: 20px;">
            <input type="text" id="edit_name" value="${escapeHtml(airplane.name || '')}" placeholder="Name" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
            <input type="number" id="edit_maxSpeed" value="${airplane.maxSpeed || 0}" placeholder="Max Speed" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
            <input type="text" id="edit_engineType" value="${escapeHtml(airplane.engineType || '')}" placeholder="Engine Type" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
            <input type="text" id="edit_year" value="${escapeHtml(airplane.year || '')}" placeholder="Year" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
            <input type="number" id="edit_flightRange" value="${airplane.flightRange || 0}" placeholder="Flight Range" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
            <input type="text" id="edit_fuelCapacity" value="${escapeHtml(airplane.fuelCapacity || '')}" placeholder="Fuel Capacity" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
            <label style="display: flex; align-items: center; gap: 8px; margin-bottom: 10px;"><input type="checkbox" id="edit_enabled" ${airplane.enabled ? 'checked' : ''}> Enabled</label>
            <select id="edit_garageId" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
                <option value="">-- No garage --</option>
                ${garages.map(g => `<option value="${g.id}" ${(airplane.garage && airplane.garage.id == g.id) ? 'selected' : ''}>${escapeHtml(g.name)}</option>`).join('')}
            </select>
        </div>
        <div style="padding: 12px 20px; border-top: 1px solid #e0e0e0; text-align: right;">
            <button onclick="closeEditModal()" style="background: #999; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; margin-right: 8px;">Cancel</button>
            <button onclick="updateAirplane(${id})" style="background: #9b59b6; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">Save</button>
        </div>`;
    const overlay = createEditOverlay();
    document.body.appendChild(overlay);
    document.body.appendChild(modal);
}

async function updateAirplane(id) {
    const data = {
        name: document.getElementById('edit_name')?.value,
        maxSpeed: parseInt(document.getElementById('edit_maxSpeed')?.value) || 0,
        enabled: document.getElementById('edit_enabled')?.checked || false,
        engineType: document.getElementById('edit_engineType')?.value,
        year: document.getElementById('edit_year')?.value,
        flightRange: parseInt(document.getElementById('edit_flightRange')?.value) || 0,
        fuelCapacity: document.getElementById('edit_fuelCapacity')?.value,
        garageId: document.getElementById('edit_garageId')?.value ? parseInt(document.getElementById('edit_garageId').value) : null
    };
    showLoading(true);
    try {
        await fetch(`${API_BASE}/airplane/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        closeEditModal();
        showNotification('Airplane updated', 'success');
        await loadAllData();
    } catch (error) {
        showNotification('Error updating', 'error');
    } finally { showLoading(false); }
}

async function editBicycleById(id) {
    const response = await fetch(`${API_BASE}/bicycle/${id}`);
    const bicycle = await response.json();
    if (!bicycle || bicycle.id === undefined) { showNotification('Bicycle not found', 'error'); return; }

    const modal = document.createElement('div');
    modal.id = 'editModal';
    modal.style.cssText = `position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,0.2); z-index: 10000; width: 450px; max-width: 90%;`;
    modal.innerHTML = `
        <div style="background: linear-gradient(135deg, #27ae60 0%, #1e8449 100%); color: white; padding: 15px 20px; border-radius: 12px 12px 0 0;">
            <strong>Edit Bicycle</strong>
            <button onclick="closeEditModal()" style="float: right; background: none; border: none; color: white; font-size: 24px; cursor: pointer;">&times;</button>
        </div>
        <div style="padding: 20px;">
            <input type="text" id="edit_name" value="${escapeHtml(bicycle.name || '')}" placeholder="Name" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
            <input type="number" id="edit_maxSpeed" value="${bicycle.maxSpeed || 0}" placeholder="Max Speed" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
            <input type="text" id="edit_bicycleType" value="${escapeHtml(bicycle.bicycleType || '')}" placeholder="Bicycle Type" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
            <input type="number" id="edit_gearCount" value="${bicycle.gearCount || 1}" placeholder="Gear Count" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
            <input type="text" id="edit_country" value="${escapeHtml(bicycle.country || '')}" placeholder="Country" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
            <label style="display: flex; align-items: center; gap: 8px; margin-bottom: 10px;"><input type="checkbox" id="edit_humanPowered" ${bicycle.humanPowered ? 'checked' : ''}> Human Powered</label>
            <label style="display: flex; align-items: center; gap: 8px; margin-bottom: 10px;"><input type="checkbox" id="edit_enabled" ${bicycle.enabled ? 'checked' : ''}> Enabled</label>
            <select id="edit_garageId" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
                <option value="">-- No garage --</option>
                ${garages.map(g => `<option value="${g.id}" ${(bicycle.garage && bicycle.garage.id == g.id) ? 'selected' : ''}>${escapeHtml(g.name)}</option>`).join('')}
            </select>
        </div>
        <div style="padding: 12px 20px; border-top: 1px solid #e0e0e0; text-align: right;">
            <button onclick="closeEditModal()" style="background: #999; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; margin-right: 8px;">Cancel</button>
            <button onclick="updateBicycle(${id})" style="background: #27ae60; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">Save</button>
        </div>`;
    const overlay = createEditOverlay();
    document.body.appendChild(overlay);
    document.body.appendChild(modal);
}

async function updateBicycle(id) {
    const data = {
        name: document.getElementById('edit_name')?.value,
        maxSpeed: parseInt(document.getElementById('edit_maxSpeed')?.value) || 0,
        enabled: document.getElementById('edit_enabled')?.checked || false,
        humanPowered: document.getElementById('edit_humanPowered')?.checked || false,
        bicycleType: document.getElementById('edit_bicycleType')?.value,
        gearCount: parseInt(document.getElementById('edit_gearCount')?.value) || 1,
        country: document.getElementById('edit_country')?.value,
        garageId: document.getElementById('edit_garageId')?.value ? parseInt(document.getElementById('edit_garageId').value) : null
    };
    showLoading(true);
    try {
        await fetch(`${API_BASE}/bicycle/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        closeEditModal();
        showNotification('Bicycle updated', 'success');
        await loadAllData();
    } catch (error) {
        showNotification('Error updating', 'error');
    } finally { showLoading(false); }
}
