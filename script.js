// State Variables
let ecoPoints = 0;
let co2Emissions = 4.2;
let greenActions = [
    { id: 1, text: "Took public transit/biked (+30 pts)", completed: false, points: 30 },
    { id: 2, text: "Used reusable container/bag (+15 pts)", completed: false, points: 15 },
    { id: 3, text: "Shut down unused electronics (+15 pts)", completed: false, points: 15 },
    { id: 4, text: "Enjoyed a full vegetarian meal (+20 pts)", completed: false, points: 20 },
    { id: 5, text: "Bought local organic bulk goods (+20 pts)", completed: false, points: 20 }
];

const dailyTips = [
    "Switching to cold water washing for your clothes reduces washer energy consumption by up to 75%.",
    "Replacing standard incandescent bulbs with LED alternatives uses 80% less electricity.",
    "Unplugging electronics when on vacation eliminates standby phantom energy drains.",
    "Reducing beef intake even once a week makes a significant impact on agricultural methane reductions.",
    "Line-drying garments instead of using mechanical hot tumble dryers saves 2kg of CO2 per load."
];

// DOM references
const inputTravel = document.getElementById('inputTravel');
const inputElectricity = document.getElementById('inputElectricity');
const inputDiet = document.getElementById('inputDiet');
const inputShopping = document.getElementById('inputShopping');

const travelLabel = document.getElementById('travelLabel');
const electricityLabel = document.getElementById('electricityLabel');
const dietLabel = document.getElementById('dietLabel');
const shoppingLabel = document.getElementById('shoppingLabel');

const co2OutputVal = document.getElementById('co2OutputVal');
const co2StatusText = document.getElementById('co2StatusText');
const ecoPointsVal = document.getElementById('ecoPointsVal');
const ecoActionsList = document.getElementById('ecoActionsList');
const milestoneBadges = document.getElementById('milestoneBadges');
const emissionsSvgChart = document.getElementById('emissionsSvgChart');
const greenTipText = document.getElementById('greenTipText');

// Initial Setup
document.addEventListener("DOMContentLoaded", () => {
    loadState();
    setupEventHandlers();
    updateSlidersUI();
    renderActions();
    calculateFootprint(false); // Draw initial chart without alert
    loadGreenTip();
});

function setupEventHandlers() {
    // Slider triggers
    inputTravel.addEventListener('input', () => {
        travelLabel.innerText = `${inputTravel.value} km`;
    });
    inputElectricity.addEventListener('input', () => {
        electricityLabel.innerText = `${inputElectricity.value} kWh`;
    });
    inputDiet.addEventListener('change', () => {
        const text = inputDiet.options[inputDiet.selectedIndex].text.split(' ')[0];
        dietLabel.innerText = text;
    });
    inputShopping.addEventListener('change', () => {
        const text = inputShopping.options[inputShopping.selectedIndex].text.split(' ')[0];
        shoppingLabel.innerText = text;
    });

    // Reset daily logs (2-click inline confirm)
    const btnResetDay = document.getElementById('btnResetDay');
    let resetArmed = false;
    btnResetDay.addEventListener('click', () => {
        if (!resetArmed) {
            resetArmed = true;
            btnResetDay.dataset.orig = btnResetDay.innerHTML;
            btnResetDay.innerHTML = '<i class="fa-solid fa-triangle-exclamation me-1"></i> Confirm Reset';
            setTimeout(() => {
                resetArmed = false;
                if (btnResetDay.dataset.orig) btnResetDay.innerHTML = btnResetDay.dataset.orig;
            }, 3500);
            return;
        }
        resetArmed = false;
        if (btnResetDay.dataset.orig) btnResetDay.innerHTML = btnResetDay.dataset.orig;
        ecoPoints = 0;
        co2Emissions = 5.0;
        greenActions.forEach(a => a.completed = false);

        inputTravel.value = 150;
        inputElectricity.value = 200;
        inputDiet.value = 'moderate';
        inputShopping.value = 'average';

        saveState();
        updateSlidersUI();
        renderActions();
        calculateFootprint(false);
    });

    // Calculate footprints
    document.getElementById('btnCalculateEco').addEventListener('click', () => {
        calculateFootprint(true);
    });
}

function updateSlidersUI() {
    travelLabel.innerText = `${inputTravel.value} km`;
    electricityLabel.innerText = `${inputElectricity.value} kWh`;
    dietLabel.innerText = inputDiet.options[inputDiet.selectedIndex].text.split(' ')[0];
    shoppingLabel.innerText = inputShopping.options[inputShopping.selectedIndex].text.split(' ')[0];
}

// Local Storage Sync pipelines
function saveState() {
    localStorage.setItem('eco_points', ecoPoints);
    localStorage.setItem('eco_co2', co2Emissions);
    localStorage.setItem('eco_actions', JSON.stringify(greenActions));
}

function loadState() {
    const savedPoints = localStorage.getItem('eco_points');
    const savedCo2 = localStorage.getItem('eco_co2');
    const savedActions = localStorage.getItem('eco_actions');

    if (savedPoints) ecoPoints = parseInt(savedPoints);
    if (savedCo2) co2Emissions = parseFloat(savedCo2);
    if (savedActions) greenActions = JSON.parse(savedActions);
}

function loadGreenTip() {
    const randomTip = dailyTips[Math.floor(Math.random() * dailyTips.length)];
    greenTipText.innerText = randomTip;
}

// Footprint calculator & dynamic SVG drawing
function calculateFootprint(triggerAudio = true) {
    const travel = parseFloat(inputTravel.value);
    const electricity = parseFloat(inputElectricity.value);
    const diet = inputDiet.value;
    const shopping = inputShopping.value;

    // Emissions formulas (approximate metric tons CO2 / year)
    const transportCarbon = (travel * 52 * 0.12) / 1000;
    const utilitiesCarbon = (electricity * 12 * 0.45) / 1000;
    
    let dietCarbon = 1.7;
    if (diet === 'high') dietCarbon = 2.8;
    else if (diet === 'low') dietCarbon = 1.1;
    else if (diet === 'vegan') dietCarbon = 0.6;

    let shoppingCarbon = 0.9;
    if (shopping === 'heavy') shoppingCarbon = 1.8;
    else if (shopping === 'minimal') shoppingCarbon = 0.3;

    const totalCo2 = parseFloat((transportCarbon + utilitiesCarbon + dietCarbon + shoppingCarbon).toFixed(1));
    co2Emissions = totalCo2;
    saveState();

    // Render outcome
    co2OutputVal.innerText = totalCo2;
    
    // Status descriptions
    co2StatusText.className = 'metric-status-badge';
    if (totalCo2 < 3.0) {
        co2StatusText.innerText = 'Excellent Eco Index';
        co2StatusText.style.background = 'rgba(52, 211, 153, 0.15)';
        co2StatusText.style.borderColor = '#34d399';
        co2StatusText.style.color = '#34d399';
    } else if (totalCo2 < 5.5) {
        co2StatusText.innerText = 'Optimal Carbon Index';
        co2StatusText.style.background = 'rgba(16, 185, 129, 0.15)';
        co2StatusText.style.borderColor = '#10b981';
        co2StatusText.style.color = '#10b981';
    } else if (totalCo2 < 8.0) {
        co2StatusText.innerText = 'Moderate Footprint';
        co2StatusText.style.background = 'rgba(245, 158, 11, 0.15)';
        co2StatusText.style.borderColor = '#f59e0b';
        co2StatusText.style.color = '#f59e0b';
    } else {
        co2StatusText.innerText = 'High Carbon Footprint';
        co2StatusText.style.background = 'rgba(239, 68, 68, 0.15)';
        co2StatusText.style.borderColor = '#ef4444';
        co2StatusText.style.color = '#ef4444';
    }

    drawEmissionsChart(transportCarbon, utilitiesCarbon, dietCarbon, shoppingCarbon);
    updateMilestones();

    if(triggerAudio && typeof playSound === 'function') {
        playSound(totalCo2 < 4.0 ? 800 : 450, 0.2);
    }
}

// Draw dynamic SVG Bar Chart
function drawEmissionsChart(transport, utilities, diet, shopping) {
    const total = transport + utilities + diet + shopping;
    const pctT = (transport / total) * 100;
    const pctU = (utilities / total) * 100;
    const pctD = (diet / total) * 100;
    const pctS = (shopping / total) * 100;

    emissionsSvgChart.innerHTML = `
        <!-- Title grid -->
        <text x="15" y="25" fill="#f0f5f1" font-size="11" font-weight="600" font-family="Outfit">CO2 EMISSIONS BY CATEGORY (TONS)</text>
        
        <!-- Transportation Bar -->
        <text x="15" y="52" fill="#9caaa0" font-size="9" font-family="Inter">Travel (${transport.toFixed(1)}t)</text>
        <rect x="95" y="44" width="${Math.max(pctT * 2.2, 5)}" height="10" fill="#3b82f6" rx="3"></rect>
        
        <!-- Utilities Bar -->
        <text x="15" y="77" fill="#9caaa0" font-size="9" font-family="Inter">Home (${utilities.toFixed(1)}t)</text>
        <rect x="95" y="69" width="${Math.max(pctU * 2.2, 5)}" height="10" fill="#f59e0b" rx="3"></rect>
        
        <!-- Diet Bar -->
        <text x="15" y="102" fill="#9caaa0" font-size="9" font-family="Inter">Diet (${diet.toFixed(1)}t)</text>
        <rect x="95" y="94" width="${Math.max(pctD * 2.2, 5)}" height="10" fill="#10b981" rx="3"></rect>
        
        <!-- Shopping Bar -->
        <text x="15" y="127" fill="#9caaa0" font-size="9" font-family="Inter">Goods (${shopping.toFixed(1)}t)</text>
        <rect x="95" y="119" width="${Math.max(pctS * 2.2, 5)}" height="10" fill="#f43f5e" rx="3"></rect>
    `;
}

// Render eco actions checklist
function renderActions() {
    ecoActionsList.innerHTML = '';
    
    greenActions.forEach(act => {
        const row = document.createElement('div');
        row.className = `action-item-eco ${act.completed ? 'completed' : ''}`;
        row.innerHTML = `
            <div onclick="toggleAction(${act.id})" style="flex-grow: 1;">
                <i class="fa-regular ${act.completed ? 'fa-square-check' : 'fa-square'} me-3"></i>
                <span>${act.text}</span>
            </div>
            <button class="btn-action-check" onclick="toggleAction(${act.id})">
                <i class="fa-solid ${act.completed ? 'fa-circle-check' : 'fa-circle-notch'}"></i>
            </button>
        `;
        ecoActionsList.appendChild(row);
    });

    ecoPointsVal.innerText = `${ecoPoints} pts`;
}

function toggleAction(id) {
    const act = greenActions.find(item => item.id === id);
    if(act) {
        act.completed = !act.completed;
        if(act.completed) {
            ecoPoints += act.points;
            if (typeof playSound === 'function') playSound(900, 0.1);
        } else {
            ecoPoints = Math.max(ecoPoints - act.points, 0);
            if (typeof playSound === 'function') playSound(400, 0.1);
        }

        saveState();
        renderActions();
        updateMilestones();
    }
}

// Milestones dynamic unlocks logic
function updateMilestones() {
    milestoneBadges.innerHTML = '';
    
    const achievements = [
        {
            title: "Carbon Saver",
            icon: "fa-cloud-arrow-down",
            unlocked: co2Emissions < 4.5,
            desc: "Keep yearly emissions below 4.5 tons."
        },
        {
            title: "Eco Citizen",
            icon: "fa-shield-halved",
            unlocked: ecoPoints >= 45,
            desc: "Accumulate 45+ daily action points."
        },
        {
            title: "Green Champion",
            icon: "fa-medal",
            unlocked: co2Emissions < 3.5 && ecoPoints >= 80,
            desc: "Footprint < 3.5 tons AND 80+ action points."
        }
    ];

    achievements.forEach(ach => {
        const item = document.createElement('div');
        item.className = `milestone-badge-box ${ach.unlocked ? 'unlocked' : ''}`;
        item.setAttribute('title', ach.desc);
        item.innerHTML = `
            <i class="fa-solid ${ach.icon}"></i>
            <span class="milestone-badge-title">${ach.title}</span>
        `;
        milestoneBadges.appendChild(item);
    });
}

const btnExportEcoAudit = document.getElementById('btnExportEcoAudit');
if (btnExportEcoAudit) {
    btnExportEcoAudit.addEventListener('click', () => {
        const lines = [
            'EcoSphere Carbon Footprint Audit',
            '================================',
            `Generated: ${new Date().toLocaleString()}`,
            `Estimated CO2 Footprint: ${co2Emissions} tons CO2/yr (${co2StatusText.innerText})`,
            `Vehicle Travel: ${inputTravel.value} km/wk`,
            `Home Electricity: ${inputElectricity.value} kWh/mo`,
            `Diet Profile: ${inputDiet.options[inputDiet.selectedIndex].text}`,
            `Shopping Packaging: ${inputShopping.options[inputShopping.selectedIndex].text}`,
            `Eco-Points Earned: ${ecoPoints} pts`,
            '',
            'Daily Green Actions:',
            ...greenActions.map(a => `- [${a.completed ? 'x' : ' '}] ${a.text} (+${a.points} pts)`),
        ];
        const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8;' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'ecosphere-carbon-audit.txt';
        a.click();
    });
}
