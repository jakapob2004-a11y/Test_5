// ==========================================
// 🎓 Silpakorn University CFO Calculator
// Based on TGO CFO Methodology 2023
// ==========================================

'use strict';

// ==========================================
// 📊 Emission Factors (EF)
// ==========================================

const EF = {
  // Scope 1 - Fuel (per liter)
  fuel: {
    diesel: { co2: 2.6987, ch4: 0.0001, n2o: 0.0000 },
    gasoline: { co2: 2.1816, ch4: 0.0001, n2o: 0.0000 },
    gasohol_e10: { co2: 2.1131, ch4: 0.0001, n2o: 0.0000 },
    gasohol_e20: { co2: 2.0446, ch4: 0.0001, n2o: 0.0000 },
    gasohol_e85: { co2: 1.5995, ch4: 0.0001, n2o: 0.0000 },
    cng: { co2: 2.1262, ch4: 0.0035, n2o: 0.001 },
    lpg_vehicle: { co2: 1.6797, ch4: 0.0017, n2o: 0.0000 }
  },

  // Scope 1 - Wastewater (per person per day)
  wastewater: {
    ch4_per_person_day: 0.0025,
    n2o_per_person_day: 0.00023
  },

  // Scope 1 - Refrigerant (GWP values)
  refrigerant: {
    r22: 1810,
    r134a: 1430,
    r410a: 2088,
    r407c: 1774,
    r32: 675
  },

  // Scope 1 - LPG (per kg)
  lpg: {
    co2: 3.1106,
    ch4: 0.0031,
    n2o: 0.0000
  },

  // Scope 2 - Electricity (per kWh)
  electricity: {
    mea: { co2: 0.5463, ch4: 0.000025, n2o: 0.000006 },
    pea: { co2: 0.5666, ch4: 0.000025, n2o: 0.000006 }
  },

  // Scope 3 - Various categories
  scope3: {
    waste_general: 0.5,
    waste_recycle: 0.1,
    waste_organic: 0.2,
    paper: 1.84,
    food: 2.5,
    water: 0.344,
    supplies: 0.0005,
    electronics: 0.0008,
    uniform: 0.0006,
    books: 0.0007,
    sports: 0.0005,
    teaching: 0.0006,
    music: 0.0009,
    trip_bus: 0.089,
    trip_flight: 0.255,
    trip_hotel: 30,
    cleaning: 0.0003,
    construction: 0.0012
  }
};

// Global Warming Potential (GWP)
const GWP = {
  CO2: 1,
  CH4: 25,
  N2O: 298,
  HFC: 1
};const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

// ==========================================
// 💾 Data Storage
// ==========================================

let scope1Data = {
  fuel: { type: '', amount: 0, co2: 0, ch4: 0, n2o: 0 },
  wastewater: { people: 0, days: 0, ch4: 0, n2o: 0 },
  refrigerant: { type: '', amount: 0, hfc: 0 },
  lpg: { amount: 0, co2: 0, ch4: 0, n2o: 0 },
  total: { co2: 0, ch4: 0, n2o: 0, hfc: 0, co2e: 0 }
};

let scope2Data = {
  electricity: { source: 'mea', amount: 0, co2: 0, ch4: 0, n2o: 0 },
  solar: { amount: 0 },
  total: { co2: 0, ch4: 0, n2o: 0, co2e: 0 }
};

let scope3Data = {
  waste: { general: 0, recycle: 0, organic: 0, emission: 0 },
  paper: { amount: 0, emission: 0 },
  food: { amount: 0, emission: 0 },
  water: { amount: 0, emission: 0 },
  supplies: { amount: 0, emission: 0 },
  electronics: { amount: 0, emission: 0 },
  uniform: { amount: 0, emission: 0 },
  books: { amount: 0, emission: 0 },
  sports: { amount: 0, emission: 0 },
  teaching: { amount: 0, emission: 0 },
  music: { amount: 0, emission: 0 },
  trip: { bus: 0, flight: 0, hotel: 0, emission: 0 },
  cleaning: { amount: 0, emission: 0 },
  construction: { amount: 0, emission: 0 },
  total: { co2e: 0 }
};

let reportData = {
  year: 0,
  month: 0,
  organizationName: '',
  reporterName: '',
  scope1: 0,
  scope2: 0,
  scope3: 0,
  total: 0,
  timestamp: null
};

let selectedScopes = {
  scope1: false,
  scope2: false,
  scope3: false
};

let studentCommuteData = {
  emission: 0,
  details: [],
  timestamp: null
};

let historyData = [];

// ==========================================
// 🚀 Initialize
// ==========================================

document.addEventListener('DOMContentLoaded', function() {
  initializeApp();
});

function initializeApp() {
  populateYearOptions();
  populateMonthOptions();
  loadHistoryFromStorage();
  initializeCommuteListeners();
  
  console.log('%c🎓 Silpakorn CFO Calculator Loaded', 'color: #1B5E20; font-size: 16px; font-weight: bold;');
}

function populateYearOptions() {
  const select = document.getElementById('reportYear');
  const currentYear = new Date().getFullYear();
  
  for (let i = 0; i < 5; i++) {
    const year = currentYear - i;
    const option = document.createElement('option');
    option.value = year;
    option.textContent = (year + 543);
    if (i === 0) option.selected = true;
    select.appendChild(option);
  }
}

function populateMonthOptions() {
  const select = document.getElementById('reportMonth');
  const currentMonth = new Date().getMonth();
  
  THAI_MONTHS.forEach((month, index) => { // ใช้ Array ใหม่ที่เราสร้างไว้
    const option = document.createElement('option');
    option.value = index + 1;
    option.textContent = month;
    if (index === currentMonth) option.selected = true;
    select.appendChild(option);
  });
}
  
  const currentMonth = new Date().getMonth() + 1;
  
  months.forEach((month, index) => {
    const option = document.createElement('option');
    option.value = index + 1;
    option.textContent = month;
    if (index + 1 === currentMonth) option.selected = true;
    select.appendChild(option);
  });


// ==========================================
// 🎯 Navigation Functions
// ==========================================

function selectUserType(type) {
  document.getElementById('userSelection').classList.add('hidden');
  
  if (type === 'student') {
    document.getElementById('studentSection').classList.remove('hidden');
    initStudentDashboardDefaults();
    // Optional: auto-refresh dashboard when opening student page
    refreshStudentDashboard();
  } else if (type === 'admin') {
    document.getElementById('adminSection').classList.remove('hidden');
    showAdminStep(1);
  }
}

function backToHome() {
  document.getElementById('studentSection').classList.add('hidden');
  document.getElementById('adminSection').classList.add('hidden');
  document.getElementById('historySection').classList.add('hidden');
  document.getElementById('userSelection').classList.remove('hidden');
  
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showAdminStep(step) {
  // Hide all steps
  document.querySelectorAll('.form-step').forEach(el => {
    el.classList.remove('active');
  });
  
  // Show selected step
  document.getElementById(`adminStep${step}`).classList.add('active');
  
  // Update step indicators
  document.querySelectorAll('.step').forEach((el, index) => {
    if (index < step) {
      el.classList.add('active');
    } else {
      el.classList.remove('active');
    }
  }); const progressLine = document.getElementById('progressLine');
  const totalSteps = 3;
  const newWidth = ((step - 1) / (totalSteps - 1)) * 100;
  progressLine.style.width = `${newWidth}%`;
  // ===== จบส่วนที่เพิ่ม =====
  
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
  


function nextAdminStep(step) {
  if (step === 2) {
    // Validate step 1
    const year = document.getElementById('reportYear').value;
    const month = document.getElementById('reportMonth').value;
    const org = document.getElementById('organizationName').value.trim();
    const reporter = document.getElementById('reporterName').value.trim();
    
    if (!year || !month || !org || !reporter) {
      alert('❌ กรุณากรอกข้อมูลให้ครบทุกช่อง');
      return;
    }
    
    reportData.year = parseInt(year);
    reportData.month = parseInt(month);
    reportData.organizationName = org;
    reportData.reporterName = reporter;

    // ===== เรียกใช้ฟังก์ชันใหม่ที่เราจะสร้างในขั้นตอนถัดไป =====
    updateReportPeriodDisplay();
  }
  
  showAdminStep(step);
}


function prevAdminStep(step) {
  showAdminStep(step);
}
function updateReportPeriodDisplay() {
  if (!reportData.year || !reportData.month) return; // Safety check

  const yearBE = reportData.year + 543;
  const monthName = THAI_MONTHS[reportData.month - 1];
  const displayText = `📝 กำลังกรอกข้อมูลประจำเดือน: <strong>${monthName} ${yearBE}</strong>`;

  const step2Display = document.getElementById('step2ReportPeriod');
  if (step2Display) {
    step2Display.innerHTML = displayText;
  }

  const step3Display = document.getElementById('step3ReportPeriod');
  if (step3Display) {
    step3Display.innerHTML = displayText;
  }
}
// ==========================================
// 🎯 Scope Toggle
// ==========================================

function toggleScope(scope) {
  selectedScopes[scope] = !selectedScopes[scope];
  
  const btn = document.getElementById(`btn${scope.charAt(0).toUpperCase() + scope.slice(1)}`);
  const form = document.getElementById(`admin${scope.charAt(0).toUpperCase() + scope.slice(1)}Form`);
  
  if (selectedScopes[scope]) {
    btn.classList.add('active');
    form.classList.remove('hidden');
  } else {
    btn.classList.remove('active');
    form.classList.add('hidden');
  }
}

// ==========================================
// 🧮 Scope 1 Calculations
// ==========================================

function calculateScope1Preview() {
  // 1. Fuel
  const fuelType = document.getElementById('s1_fuel_type').value;
  const fuelAmount = parseFloat(document.getElementById('s1_fuel_amount').value) || 0;
  
  if (fuelAmount > 0 && EF.fuel[fuelType]) {
    const fuel = EF.fuel[fuelType];
    scope1Data.fuel = {
      type: fuelType,
      amount: fuelAmount,
      co2: fuelAmount * fuel.co2,
      ch4: fuelAmount * fuel.ch4,
      n2o: fuelAmount * fuel.n2o
    };
  } else {
    scope1Data.fuel = { type: '', amount: 0, co2: 0, ch4: 0, n2o: 0 };
  }
  
  document.getElementById('s1_fuel_co2').textContent = scope1Data.fuel.co2.toFixed(2);
  document.getElementById('s1_fuel_ch4').textContent = scope1Data.fuel.ch4.toFixed(4);
  document.getElementById('s1_fuel_n2o').textContent = scope1Data.fuel.n2o.toFixed(4);
  
  // 2. Wastewater
  const people = parseFloat(document.getElementById('s1_wastewater_people').value) || 0;
  const days = parseFloat(document.getElementById('s1_wastewater_days').value) || 0;
  
  if (people > 0 && days > 0) {
    scope1Data.wastewater = {
      people: people,
      days: days,
      ch4: people * days * EF.wastewater.ch4_per_person_day,
      n2o: people * days * EF.wastewater.n2o_per_person_day
    };
  } else {
    scope1Data.wastewater = { people: 0, days: 0, ch4: 0, n2o: 0 };
  }
  
  document.getElementById('s1_wastewater_ch4').textContent = scope1Data.wastewater.ch4.toFixed(4);
  document.getElementById('s1_wastewater_n2o').textContent = scope1Data.wastewater.n2o.toFixed(4);
  
  // 3. Refrigerant
  const refType = document.getElementById('s1_refrigerant_type').value;
  const refAmount = parseFloat(document.getElementById('s1_refrigerant_amount').value) || 0;
  
  if (refAmount > 0 && EF.refrigerant[refType]) {
    scope1Data.refrigerant = {
      type: refType,
      amount: refAmount,
      hfc: refAmount * EF.refrigerant[refType]
    };
  } else {
    scope1Data.refrigerant = { type: '', amount: 0, hfc: 0 };
  }
  
  document.getElementById('s1_refrigerant_hfc').textContent = scope1Data.refrigerant.hfc.toFixed(2);
  
  // 4. LPG
  const lpgAmount = parseFloat(document.getElementById('s1_lpg_amount').value) || 0;
  
  if (lpgAmount > 0) {
    scope1Data.lpg = {
      amount: lpgAmount,
      co2: lpgAmount * EF.lpg.co2,
      ch4: lpgAmount * EF.lpg.ch4,
      n2o: lpgAmount * EF.lpg.n2o
    };
  } else {
    scope1Data.lpg = { amount: 0, co2: 0, ch4: 0, n2o: 0 };
  }
  
  document.getElementById('s1_lpg_co2').textContent = scope1Data.lpg.co2.toFixed(2);
  document.getElementById('s1_lpg_ch4').textContent = scope1Data.lpg.ch4.toFixed(4);
  document.getElementById('s1_lpg_n2o').textContent = scope1Data.lpg.n2o.toFixed(4);
  
  // Calculate totals
  scope1Data.total = {
    co2: scope1Data.fuel.co2 + scope1Data.lpg.co2,
    ch4: scope1Data.fuel.ch4 + scope1Data.wastewater.ch4 + scope1Data.lpg.ch4,
    n2o: scope1Data.fuel.n2o + scope1Data.wastewater.n2o + scope1Data.lpg.n2o,
    hfc: scope1Data.refrigerant.hfc,
    co2e: 0
  };
  
  scope1Data.total.co2e = (scope1Data.total.co2 * GWP.CO2) +
                          (scope1Data.total.ch4 * GWP.CH4) +
                          (scope1Data.total.n2o * GWP.N2O) +
                          scope1Data.total.hfc;
  
  document.getElementById('s1_total_co2').textContent = scope1Data.total.co2.toFixed(2);
  document.getElementById('s1_total_ch4').textContent = scope1Data.total.ch4.toFixed(4);
  document.getElementById('s1_total_n2o').textContent = scope1Data.total.n2o.toFixed(4);
  document.getElementById('s1_total_hfc').textContent = scope1Data.total.hfc.toFixed(2);
  document.getElementById('s1_total_co2e').textContent = scope1Data.total.co2e.toFixed(2);
}

function saveScope1() {
  calculateScope1Preview();
  
  document.getElementById('scope1Status').textContent = '✅ บันทึกแล้ว';
  document.getElementById('scope1Status').className = 'status-badge completed';
  
  showNotification('✅ บันทึก Scope 1 เรียบร้อย', 'success');
}

// ==========================================
// 🧮 Scope 2 Calculations
// ==========================================

function calculateScope2Preview() {
  // 1. Electricity
  const source = document.getElementById('s2_electricity_source').value;
  const amount = parseFloat(document.getElementById('s2_electricity_amount').value) || 0;
  
  if (amount > 0) {
    const ef = EF.electricity[source];
    scope2Data.electricity = {
      source: source,
      amount: amount,
      co2: amount * ef.co2,
      ch4: amount * ef.ch4,
      n2o: amount * ef.n2o
    };
  } else {
    scope2Data.electricity = { source: source, amount: 0, co2: 0, ch4: 0, n2o: 0 };
  }
  
  document.getElementById('s2_elec_co2').textContent = scope2Data.electricity.co2.toFixed(2);
  document.getElementById('s2_elec_ch4').textContent = scope2Data.electricity.ch4.toFixed(4);
  document.getElementById('s2_elec_n2o').textContent = scope2Data.electricity.n2o.toFixed(4);
  
  // 2. Solar (display only)
  const solar = parseFloat(document.getElementById('s2_solar_amount').value) || 0;
  scope2Data.solar.amount = solar;
  document.getElementById('s2_solar_display').textContent = solar.toFixed(2);
  
  // Calculate totals
  scope2Data.total = {
    co2: scope2Data.electricity.co2,
    ch4: scope2Data.electricity.ch4,
    n2o: scope2Data.electricity.n2o,
    co2e: 0
  };
  
  scope2Data.total.co2e = (scope2Data.total.co2 * GWP.CO2) +
                          (scope2Data.total.ch4 * GWP.CH4) +
                          (scope2Data.total.n2o * GWP.N2O);
  
  document.getElementById('s2_total_co2').textContent = scope2Data.total.co2.toFixed(2);
  document.getElementById('s2_total_ch4').textContent = scope2Data.total.ch4.toFixed(4);
  document.getElementById('s2_total_n2o').textContent = scope2Data.total.n2o.toFixed(4);
  document.getElementById('s2_total_solar').textContent = scope2Data.solar.amount.toFixed(2);
  document.getElementById('s2_total_co2e').textContent = scope2Data.total.co2e.toFixed(2);
}

function saveScope2() {
  calculateScope2Preview();
  
  document.getElementById('scope2Status').textContent = '✅ บันทึกแล้ว';
  document.getElementById('scope2Status').className = 'status-badge completed';
  
  showNotification('✅ บันทึก Scope 2 เรียบร้อย', 'success');
}

// ==========================================
// 🧮 Scope 3 Calculations
// ==========================================

function calculateScope3Preview() {
  // 1. Waste
  const wasteGeneral = parseFloat(document.getElementById('s3_waste_general').value) || 0;
  const wasteRecycle = parseFloat(document.getElementById('s3_waste_recycle').value) || 0;
  const wasteOrganic = parseFloat(document.getElementById('s3_waste_organic').value) || 0;
  
  scope3Data.waste = {
    general: wasteGeneral,
    recycle: wasteRecycle,
    organic: wasteOrganic,
    emission: (wasteGeneral * EF.scope3.waste_general) +
              (wasteRecycle * EF.scope3.waste_recycle) +
              (wasteOrganic * EF.scope3.waste_organic)
  };
  
  document.getElementById('s3_waste_co2e').textContent = scope3Data.waste.emission.toFixed(2);
  document.getElementById('s3_waste_display').textContent = scope3Data.waste.emission.toFixed(2);
  
  // 2. Paper
  const paper = parseFloat(document.getElementById('s3_paper_amount').value) || 0;
  scope3Data.paper = {
    amount: paper,
    emission: paper * EF.scope3.paper
  };
  document.getElementById('s3_paper_co2e').textContent = scope3Data.paper.emission.toFixed(2);
  document.getElementById('s3_paper_display').textContent = scope3Data.paper.emission.toFixed(2);
  
  // 3. Food
  const food = parseFloat(document.getElementById('s3_food_amount').value) || 0;
  scope3Data.food = {
    amount: food,
    emission: food * EF.scope3.food
  };
  document.getElementById('s3_food_co2e').textContent = scope3Data.food.emission.toFixed(2);
  document.getElementById('s3_food_display').textContent = scope3Data.food.emission.toFixed(2);
  
  // 4. Water
  const water = parseFloat(document.getElementById('s3_water_amount').value) || 0;
  scope3Data.water = {
    amount: water,
    emission: water * EF.scope3.water
  };
  document.getElementById('s3_water_co2e').textContent = scope3Data.water.emission.toFixed(2);
  document.getElementById('s3_water_display').textContent = scope3Data.water.emission.toFixed(2);
  
  // 5. Supplies
  const supplies = parseFloat(document.getElementById('s3_supplies_amount').value) || 0;
  scope3Data.supplies = {
    amount: supplies,
    emission: supplies * EF.scope3.supplies
  };
  document.getElementById('s3_supplies_co2e').textContent = scope3Data.supplies.emission.toFixed(2);
  document.getElementById('s3_supplies_display').textContent = scope3Data.supplies.emission.toFixed(2);
  
  // 6. Electronics
  const electronics = parseFloat(document.getElementById('s3_electronics_amount').value) || 0;
  scope3Data.electronics = {
    amount: electronics,
    emission: electronics * EF.scope3.electronics
  };
  document.getElementById('s3_electronics_co2e').textContent = scope3Data.electronics.emission.toFixed(2);
  document.getElementById('s3_electronics_display').textContent = scope3Data.electronics.emission.toFixed(2);
  
  // 7. Uniform
  const uniform = parseFloat(document.getElementById('s3_uniform_amount').value) || 0;
  scope3Data.uniform = {
    amount: uniform,
    emission: uniform * EF.scope3.uniform
  };
  document.getElementById('s3_uniform_co2e').textContent = scope3Data.uniform.emission.toFixed(2);
  document.getElementById('s3_uniform_display').textContent = scope3Data.uniform.emission.toFixed(2);
  
  // 8. Books
  const books = parseFloat(document.getElementById('s3_books_amount').value) || 0;
  scope3Data.books = {
    amount: books,
    emission: books * EF.scope3.books
  };
  document.getElementById('s3_books_co2e').textContent = scope3Data.books.emission.toFixed(2);
  document.getElementById('s3_books_display').textContent = scope3Data.books.emission.toFixed(2);
  
  // 9. Sports
  const sports = parseFloat(document.getElementById('s3_sports_amount').value) || 0;
  scope3Data.sports = {
    amount: sports,
    emission: sports * EF.scope3.sports
  };
  document.getElementById('s3_sports_co2e').textContent = scope3Data.sports.emission.toFixed(2);
  document.getElementById('s3_sports_display').textContent = scope3Data.sports.emission.toFixed(2);
  
  // 10. Teaching
  const teaching = parseFloat(document.getElementById('s3_teaching_amount').value) || 0;
  scope3Data.teaching = {
    amount: teaching,
    emission: teaching * EF.scope3.teaching
  };
  document.getElementById('s3_teaching_co2e').textContent = scope3Data.teaching.emission.toFixed(2);
  document.getElementById('s3_teaching_display').textContent = scope3Data.teaching.emission.toFixed(2);
  
  // 11. Music
  const music = parseFloat(document.getElementById('s3_music_amount').value) || 0;
  scope3Data.music = {
    amount: music,
    emission: music * EF.scope3.music
  };
  document.getElementById('s3_music_co2e').textContent = scope3Data.music.emission.toFixed(2);
  document.getElementById('s3_music_display').textContent = scope3Data.music.emission.toFixed(2);
  
  // 12. Field Trip
  const tripBus = parseFloat(document.getElementById('s3_trip_bus').value) || 0;
  const tripFlight = parseFloat(document.getElementById('s3_trip_flight').value) || 0;
  const tripHotel = parseFloat(document.getElementById('s3_trip_hotel').value) || 0;
  
  scope3Data.trip = {
    bus: tripBus,
    flight: tripFlight,
    hotel: tripHotel,
    emission: (tripBus * EF.scope3.trip_bus) +
              (tripFlight * EF.scope3.trip_flight) +
              (tripHotel * EF.scope3.trip_hotel)
  };
  document.getElementById('s3_trip_co2e').textContent = scope3Data.trip.emission.toFixed(2);
  document.getElementById('s3_trip_display').textContent = scope3Data.trip.emission.toFixed(2);
  
  // 13. Cleaning
  const cleaning = parseFloat(document.getElementById('s3_cleaning_amount').value) || 0;
  scope3Data.cleaning = {
    amount: cleaning,
    emission: cleaning * EF.scope3.cleaning
  };
  document.getElementById('s3_cleaning_co2e').textContent = scope3Data.cleaning.emission.toFixed(2);
  document.getElementById('s3_cleaning_display').textContent = scope3Data.cleaning.emission.toFixed(2);
  
  // 14. Construction
  const construction = parseFloat(document.getElementById('s3_construction_amount').value) || 0;
  scope3Data.construction = {
    amount: construction,
    emission: construction * EF.scope3.construction
  };
  document.getElementById('s3_construction_co2e').textContent = scope3Data.construction.emission.toFixed(2);
  document.getElementById('s3_construction_display').textContent = scope3Data.construction.emission.toFixed(2);
  
  // Calculate total
  scope3Data.total.co2e = scope3Data.waste.emission +
                          scope3Data.paper.emission +
                          scope3Data.food.emission +
                          scope3Data.water.emission +
                          scope3Data.supplies.emission +
                          scope3Data.electronics.emission +
                          scope3Data.uniform.emission +
                          scope3Data.books.emission +
                          scope3Data.sports.emission +
                          scope3Data.teaching.emission +
                          scope3Data.music.emission +
                          scope3Data.trip.emission +
                          scope3Data.cleaning.emission +
                          scope3Data.construction.emission;
  
  document.getElementById('s3_total_co2e').textContent = scope3Data.total.co2e.toFixed(2);
}

function saveScope3() {
  calculateScope3Preview();
  
  document.getElementById('scope3Status').textContent = '✅ บันทึกแล้ว';
  document.getElementById('scope3Status').className = 'status-badge completed';
  
  showNotification('✅ บันทึก Scope 3 เรียบร้อย', 'success');
}

// ==========================================
// 📊 Calculate Final Report
// ==========================================

function calculateFinalReport() {
  // Check if at least one scope is selected
  if (!selectedScopes.scope1 && !selectedScopes.scope2 && !selectedScopes.scope3) {
    alert('❌ กรุณาเลือกและกรอกข้อมูลอย่างน้อย 1 Scope');
    return;
  }
  
  // Calculate totals for selected scopes
  reportData.scope1 = selectedScopes.scope1 ? scope1Data.total.co2e : 0;
  reportData.scope2 = selectedScopes.scope2 ? scope2Data.total.co2e : 0;
  reportData.scope3 = selectedScopes.scope3 ? scope3Data.total.co2e : 0;
  
  reportData.total = reportData.scope1 + reportData.scope2 + reportData.scope3;
  reportData.timestamp = new Date().toISOString();
  
  // Display results
  displayFinalReport();
  
  // Move to step 3
  showAdminStep(3);
}

function displayFinalReport() {
  const months = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  
  // Report Header
  const headerHtml = `
    <div class="report-info">
      <h3>📋 รายงาน Carbon Footprint for Organization (CFO)</h3>
      <p><strong>หน่วยงาน:</strong> ${reportData.organizationName}</p>
      <p><strong>ประจำเดือน:</strong> ${months[reportData.month - 1]} ${reportData.year + 543}</p>
      <p><strong>ผู้จัดทำ:</strong> ${reportData.reporterName}</p>
      <p><strong>วันที่จัดทำ:</strong> ${new Date().toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })}</p>
    </div>
  `;
  document.getElementById('reportHeader').innerHTML = headerHtml;
  
  // Update result cards
  document.getElementById('result_scope1').textContent = reportData.scope1.toFixed(2);
  document.getElementById('result_scope2').textContent = reportData.scope2.toFixed(2);
  document.getElementById('result_scope3').textContent = reportData.scope3.toFixed(2);
  document.getElementById('result_total').textContent = reportData.total.toFixed(2);
  
  // Generate detailed report
  generateDetailedReport();
  
  // Create charts
  createCharts();
}

function generateDetailedReport() {
  const months = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  
  let html = '';
  
  // Scope 1 Detail
  if (selectedScopes.scope1) {
    html += `
      <div class="detail-section">
        <h4>🔴 Scope 1 - การปล่อยก๊าซทางตรง</h4>
        <table class="report-table">
          <thead>
            <tr>
              <th>ลำดับ</th>
              <th>รายการ</th>
              <th>ปริมาณ</th>
              <th>CO2e (kg)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1</td>
              <td>น้ำมันเชื้อเพลิง</td>
              <td>${scope1Data.fuel.amount.toFixed(2)} L (${scope1Data.fuel.type || '-'})</td>
              <td>${((scope1Data.fuel.co2 * GWP.CO2) + (scope1Data.fuel.ch4 * GWP.CH4) + (scope1Data.fuel.n2o * GWP.N2O)).toFixed(2)}</td>
            </tr>
            <tr>
              <td>2</td>
              <td>น้ำเสียจากสุขาภิบาล</td>
              <td>${scope1Data.wastewater.people} คน × ${scope1Data.wastewater.days} วัน</td>
              <td>${((scope1Data.wastewater.ch4 * GWP.CH4) + (scope1Data.wastewater.n2o * GWP.N2O)).toFixed(2)}</td>
            </tr>
            <tr>
              <td>3</td>
              <td>สารทำความเย็น</td>
              <td>${scope1Data.refrigerant.amount.toFixed(2)} kg (${scope1Data.refrigerant.type || '-'})</td>
              <td>${scope1Data.refrigerant.hfc.toFixed(2)}</td>
            </tr>
            <tr>
              <td>4</td>
              <td>LPG</td>
              <td>${scope1Data.lpg.amount.toFixed(2)} kg</td>
              <td>${((scope1Data.lpg.co2 * GWP.CO2) + (scope1Data.lpg.ch4 * GWP.CH4) + (scope1Data.lpg.n2o * GWP.N2O)).toFixed(2)}</td>
            </tr>
            <tr class="total-row">
              <td colspan="3"><strong>รวม Scope 1</strong></td>
              <td><strong>${scope1Data.total.co2e.toFixed(2)}</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }
  
  // Scope 2 Detail
  if (selectedScopes.scope2) {
    html += `
      <div class="detail-section">
        <h4>🟡 Scope 2 - การใช้พลังงานทางอ้อม</h4>
        <table class="report-table">
          <thead>
            <tr>
              <th>ลำดับ</th>
              <th>รายการ</th>
              <th>ปริมาณ</th>
              <th>CO2e (kg)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1</td>
              <td>ไฟฟ้า (${scope2Data.electricity.source === 'mea' ? 'กฟน.' : 'กฟภ.'})</td>
              <td>${scope2Data.electricity.amount.toFixed(2)} kWh</td>
              <td>${scope2Data.total.co2e.toFixed(2)}</td>
            </tr>
            <tr style="background: rgba(76, 175, 80, 0.1);">
              <td>2</td>
              <td>☀️ โซล่าเซลล์ (ไม่นับรวม)</td>
              <td>${scope2Data.solar.amount.toFixed(2)} kWh</td>
              <td>0.00</td>
            </tr>
            <tr class="total-row">
              <td colspan="3"><strong>รวม Scope 2</strong></td>
              <td><strong>${scope2Data.total.co2e.toFixed(2)}</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }
  
  // Scope 3 Detail
  if (selectedScopes.scope3) {
    html += `
      <div class="detail-section">
        <h4>🟢 Scope 3 - กิจกรรมทางอ้อมอื่นๆ (14 หมวด)</h4>
        <table class="report-table">
          <thead>
            <tr>
              <th>ลำดับ</th>
              <th>รายการ</th>
              <th>ปริมาณ</th>
              <th>CO2e (kg)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1</td>
              <td>ขยะและของเสีย</td>
              <td>ทั่วไป ${scope3Data.waste.general} kg, รีไซเคิล ${scope3Data.waste.recycle} kg, อินทรีย์ ${scope3Data.waste.organic} kg</td>
              <td>${scope3Data.waste.emission.toFixed(2)}</td>
            </tr>
            <tr>
              <td>2</td>
              <td>กระดาษ</td>
              <td>${scope3Data.paper.amount.toFixed(2)} kg</td>
              <td>${scope3Data.paper.emission.toFixed(2)}</td>
            </tr>
            <tr>
              <td>3</td>
              <td>อาหารและเครื่องดื่ม</td>
              <td>${scope3Data.food.amount.toFixed(0)} มื้อ</td>
              <td>${scope3Data.food.emission.toFixed(2)}</td>
            </tr>
            <tr>
              <td>4</td>
              <td>น้ำประปา</td>
              <td>${scope3Data.water.amount.toFixed(2)} m³</td>
              <td>${scope3Data.water.emission.toFixed(2)}</td>
            </tr>
            <tr>
              <td>5</td>
              <td>อุปกรณ์การเรียน</td>
              <td>${scope3Data.supplies.amount.toFixed(2)} บาท</td>
              <td>${scope3Data.supplies.emission.toFixed(2)}</td>
            </tr>
            <tr>
              <td>6</td>
              <td>อุปกรณ์ไฟฟ้า/อิเล็กทรอนิกส์</td>
              <td>${scope3Data.electronics.amount.toFixed(2)} บาท</td>
              <td>${scope3Data.electronics.emission.toFixed(2)}</td>
            </tr>
            <tr>
              <td>7</td>
              <td>เครื่องแบบนักเรียน</td>
              <td>${scope3Data.uniform.amount.toFixed(2)} บาท</td>
              <td>${scope3Data.uniform.emission.toFixed(2)}</td>
            </tr>
            <tr>
              <td>8</td>
              <td>หนังสือเรียนและตำรา</td>
              <td>${scope3Data.books.amount.toFixed(2)} บาท</td>
              <td>${scope3Data.books.emission.toFixed(2)}</td>
            </tr>
            <tr>
              <td>9</td>
              <td>อุปกรณ์กีฬา</td>
              <td>${scope3Data.sports.amount.toFixed(2)} บาท</td>
              <td>${scope3Data.sports.emission.toFixed(2)}</td>
            </tr>
            <tr>
              <td>10</td>
              <td>สื่อการสอน</td>
              <td>${scope3Data.teaching.amount.toFixed(2)} บาท</td>
              <td>${scope3Data.teaching.emission.toFixed(2)}</td>
            </tr>
            <tr>
              <td>11</td>
              <td>เครื่องดนตรี</td>
              <td>${scope3Data.music.amount.toFixed(2)} บาท</td>
              <td>${scope3Data.music.emission.toFixed(2)}</td>
            </tr>
            <tr>
              <td>12</td>
              <td>กิจกรรมทัศนศึกษา</td>
              <td>รถบัส ${scope3Data.trip.bus} km, เครื่องบิน ${scope3Data.trip.flight} km, ที่พัก ${scope3Data.trip.hotel} คืน</td>
              <td>${scope3Data.trip.emission.toFixed(2)}</td>
            </tr>
            <tr>
              <td>13</td>
              <td>บริการทำความสะอาด</td>
              <td>${scope3Data.cleaning.amount.toFixed(2)} บาท</td>
              <td>${scope3Data.cleaning.emission.toFixed(2)}</td>
            </tr>
            <tr>
              <td>14</td>
              <td>การก่อสร้างและซ่อมแซม</td>
              <td>${scope3Data.construction.amount.toFixed(2)} บาท</td>
              <td>${scope3Data.construction.emission.toFixed(2)}</td>
            </tr>
            <tr class="total-row">
              <td colspan="3"><strong>รวม Scope 3</strong></td>
              <td><strong>${scope3Data.total.co2e.toFixed(2)}</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }
  
  // Grand Total
  html += `
    <div class="detail-section" style="background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%); border: 2px solid var(--silpakorn-green);">
      <h4>📊 สรุปรวมทั้งหมด</h4>
      <table class="report-table">
        <thead>
          <tr>
            <th>Scope</th>
            <th>รายละเอียด</th>
            <th>CO2e (kg)</th>
            <th>สัดส่วน (%)</th>
          </tr>
        </thead>
        <tbody>
  `;
  
  if (selectedScopes.scope1) {
    const percent1 = reportData.total > 0 ? (reportData.scope1 / reportData.total * 100) : 0;
    html += `
      <tr>
        <td><strong>Scope 1</strong></td>
        <td>การปล่อยก๊าซทางตรง</td>
        <td>${reportData.scope1.toFixed(2)}</td>
        <td>${percent1.toFixed(1)}%</td>
      </tr>
    `;
  }
  
  if (selectedScopes.scope2) {
    const percent2 = reportData.total > 0 ? (reportData.scope2 / reportData.total * 100) : 0;
    html += `
      <tr>
        <td><strong>Scope 2</strong></td>
        <td>การใช้พลังงานทางอ้อม</td>
        <td>${reportData.scope2.toFixed(2)}</td>
        <td>${percent2.toFixed(1)}%</td>
      </tr>
    `;
  }
  
  if (selectedScopes.scope3) {
    const percent3 = reportData.total > 0 ? (reportData.scope3 / reportData.total * 100) : 0;
    html += `
      <tr>
        <td><strong>Scope 3</strong></td>
        <td>กิจกรรมทางอ้อมอื่นๆ (14 หมวด)</td>
        <td>${reportData.scope3.toFixed(2)}</td>
        <td>${percent3.toFixed(1)}%</td>
      </tr>
    `;
  }
  
  html += `
          <tr class="total-row" style="font-size: 18px; background: var(--silpakorn-green); color: white;">
            <td colspan="2"><strong>รวมทั้งหมด</strong></td>
            <td><strong>${reportData.total.toFixed(2)}</strong></td>
            <td><strong>100.0%</strong></td>
          </tr>
        </tbody>
      </table>
      
      <div style="margin-top: 20px; padding: 20px; background: white; border-radius: 8px; text-align: center;">
        <p style="margin: 0; font-size: 16px; color: var(--silpakorn-green); font-weight: 600;">
          🌳 เทียบเท่ากับการปลูกต้นไม้ <strong>${(reportData.total / 21.77).toFixed(0)} ต้น</strong> เพื่อดูดซับ CO2 ในหนึ่งปี
        </p>
        <p style="margin: 10px 0 0 0; font-size: 14px; color: #666;">
          (คำนวณจากค่าเฉลี่ย 1 ต้นไม้ดูดซับ CO2 ได้ประมาณ 21.77 kg/ปี)
        </p>
      </div>
    </div>
  `;
  
  document.getElementById('detailedReportContent').innerHTML = html;
}

// ==========================================
// 📈 Chart Functions
// ==========================================

function createCharts() {
  createScopeChart();
  createBarChart();
  createGasTypeChart();
  createScope3DetailChart();
}

function createScopeChart() {
  const ctx = document.getElementById('scopeChart');
  if (!ctx) return;
  
  if (window.scopeChartInstance) {
    window.scopeChartInstance.destroy();
  }
  
  const data = [];
  const labels = [];
  const colors = [];
  
  if (selectedScopes.scope1 && reportData.scope1 > 0) {
    labels.push('Scope 1');
    data.push(reportData.scope1);
    colors.push('#FF6B6B');
  }
  
  if (selectedScopes.scope2 && reportData.scope2 > 0) {
    labels.push('Scope 2');
    data.push(reportData.scope2);
    colors.push('#FFD93D');
  }
  
  if (selectedScopes.scope3 && reportData.scope3 > 0) {
    labels.push('Scope 3');
    data.push(reportData.scope3);
    colors.push('#6BCF7F');
  }
  
  if (data.length === 0) return;
  
  window.scopeChartInstance = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: colors, borderWidth: 3,
        borderColor: '#fff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            padding: 15,
            font: {
              size: 14,
              family: 'Sarabun'
            }
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const label = context.label || '';
              const value = context.parsed || 0;
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = ((value / total) * 100).toFixed(1);
              return `${label}: ${value.toFixed(2)} kgCO2e (${percentage}%)`;
            }
          }
        }
      }
    }
  });
}

function createBarChart() {
  const ctx = document.getElementById('barChart');
  if (!ctx) return;
  
  if (window.barChartInstance) {
    window.barChartInstance.destroy();
  }
  
  const labels = [];
  const data = [];
  const colors = [];
  
  if (selectedScopes.scope1) {
    labels.push('Scope 1');
    data.push(reportData.scope1);
    colors.push('#FF6B6B');
  }
  
  if (selectedScopes.scope2) {
    labels.push('Scope 2');
    data.push(reportData.scope2);
    colors.push('#FFD93D');
  }
  
  if (selectedScopes.scope3) {
    labels.push('Scope 3');
    data.push(reportData.scope3);
    colors.push('#6BCF7F');
  }
  
  if (data.length === 0) return;
  
  window.barChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'การปล่อยก๊าซเรือนกระจก (kgCO2e)',
        data: data,
        backgroundColor: colors,
        borderColor: colors.map(c => c),
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `${context.parsed.y.toFixed(2)} kgCO2e`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return value.toFixed(0) + ' kg';
            },
            font: {
              family: 'Sarabun'
            }
          }
        },
        x: {
          ticks: {
            font: {
              family: 'Sarabun'
            }
          }
        }
      }
    }
  });
}

function createGasTypeChart() {
  const ctx = document.getElementById('gasTypeChart');
  if (!ctx) return;
  
  if (window.gasTypeChartInstance) {
    window.gasTypeChartInstance.destroy();
  }
  
  const totalCO2 = scope1Data.total.co2 + scope2Data.total.co2;
  const totalCH4 = scope1Data.total.ch4 + scope2Data.total.ch4;
  const totalN2O = scope1Data.total.n2o + scope2Data.total.n2o;
  const totalHFC = scope1Data.total.hfc;
  
  const co2e_CO2 = totalCO2 * GWP.CO2;
  const co2e_CH4 = totalCH4 * GWP.CH4;
  const co2e_N2O = totalN2O * GWP.N2O;
  const co2e_HFC = totalHFC;
  
  const chartData = [];
  const chartLabels = [];
  const chartColors = [];
  
  if (co2e_CO2 > 0) {
    chartData.push(co2e_CO2);
    chartLabels.push('CO2');
    chartColors.push('#FF6B6B');
  }
  if (co2e_CH4 > 0) {
    chartData.push(co2e_CH4);
    chartLabels.push('CH4');
    chartColors.push('#4ECDC4');
  }
  if (co2e_N2O > 0) {
    chartData.push(co2e_N2O);
    chartLabels.push('N2O');
    chartColors.push('#FFD93D');
  }
  if (co2e_HFC > 0) {
    chartData.push(co2e_HFC);
    chartLabels.push('HFCs');
    chartColors.push('#A8E6CF');
  }
  
  if (chartData.length === 0) return;
  
  window.gasTypeChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: chartLabels,
      datasets: [{
        data: chartData,
        backgroundColor: chartColors,
        borderWidth: 3,
        borderColor: '#fff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            padding: 15,
            font: {
              size: 14,
              family: 'Sarabun'
            }
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const label = context.label || '';
              const value = context.parsed || 0;
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = ((value / total) * 100).toFixed(1);
              return `${label}: ${value.toFixed(2)} kgCO2e (${percentage}%)`;
            }
          }
        }
      }
    }
  });
}

function createScope3DetailChart() {
  const ctx = document.getElementById('scope3DetailChart');
  if (!ctx) return;
  
  if (window.scope3DetailChartInstance) {
    window.scope3DetailChartInstance.destroy();
  }
  
  if (!selectedScopes.scope3 || scope3Data.total.co2e === 0) {
    ctx.getContext('2d').clearRect(0, 0, ctx.width, ctx.height);
    return;
  }
  
  const categories = [
    { label: '1. ขยะและของเสีย', value: scope3Data.waste.emission },
    { label: '2. กระดาษ', value: scope3Data.paper.emission },
    { label: '3. อาหาร', value: scope3Data.food.emission },
    { label: '4. น้ำประปา', value: scope3Data.water.emission },
    { label: '5. อุปกรณ์การเรียน', value: scope3Data.supplies.emission },
    { label: '6. อิเล็กทรอนิกส์', value: scope3Data.electronics.emission },
    { label: '7. เครื่องแบบ', value: scope3Data.uniform.emission },
    { label: '8. หนังสือ', value: scope3Data.books.emission },
    { label: '9. กีฬา', value: scope3Data.sports.emission },
    { label: '10. สื่อการสอน', value: scope3Data.teaching.emission },
    { label: '11. ดนตรี', value: scope3Data.music.emission },
    { label: '12. ทัศนศึกษา', value: scope3Data.trip.emission },
    { label: '13. ทำความสะอาด', value: scope3Data.cleaning.emission },
    { label: '14. ก่อสร้าง', value: scope3Data.construction.emission }
  ];
  
  const filtered = categories.filter(c => c.value > 0);
  filtered.sort((a, b) => b.value - a.value);
  
  if (filtered.length === 0) return;
  
  const labels = filtered.map(c => c.label);
  const data = filtered.map(c => c.value);
  
  window.scope3DetailChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'การปล่อยก๊าซ (kgCO2e)',
        data: data,
        backgroundColor: '#6BCF7F',
        borderColor: '#2E7D32',
        borderWidth: 2
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `${context.parsed.x.toFixed(2)} kgCO2e`;
            }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return value.toFixed(0) + ' kg';
            },
            font: {
              family: 'Sarabun'
            }
          }
        },
        y: {
          ticks: {
            font: {
              family: 'Sarabun',
              size: 12
            }
          }
        }
      }
    }
  });
}

// ==========================================
// 💾 Save & Export Functions
// ==========================================

function saveToDatabase() {
  const record = {
    id: Date.now(),
    year: reportData.year,
    month: reportData.month,
    organizationName: reportData.organizationName,
    reporterName: reportData.reporterName,
    scope1: reportData.scope1,
    scope2: reportData.scope2,
    scope3: reportData.scope3,
    total: reportData.total,
    timestamp: reportData.timestamp,
    selectedScopes: {...selectedScopes},
    scope1Data: JSON.parse(JSON.stringify(scope1Data)),
    scope2Data: JSON.parse(JSON.stringify(scope2Data)),
    scope3Data: JSON.parse(JSON.stringify(scope3Data))
  };
  
  historyData.push(record);
  localStorage.setItem('cfo_history', JSON.stringify(historyData));
  
  showNotification('✅ บันทึกข้อมูลลงฐานข้อมูลเรียบร้อย', 'success');
}

function loadHistoryFromStorage() {
  const stored = localStorage.getItem('cfo_history');
  if (stored) {
    try {
      historyData = JSON.parse(stored);
    } catch (e) {
      console.error('Error loading history:', e);
      historyData = [];
    }
  }
}

function exportToExcel() {
  const months = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  
  // Create workbook
  const wb = XLSX.utils.book_new();
  
  // Summary Sheet
  const summaryData = [
    ['รายงาน Carbon Footprint for Organization (CFO)'],
    [''],
    ['หน่วยงาน:', reportData.organizationName],
    ['ประจำเดือน:', `${months[reportData.month - 1]} ${reportData.year + 543}`],
    ['ผู้จัดทำ:', reportData.reporterName],
    ['วันที่จัดทำ:', new Date().toLocaleDateString('th-TH')],
    [''],
    ['สรุปผลการคำนวณ'],
    ['Scope', 'รายละเอียด', 'CO2e (kg)', 'สัดส่วน (%)'],
  ];
  
  if (selectedScopes.scope1) {
    const percent = reportData.total > 0 ? (reportData.scope1 / reportData.total * 100).toFixed(1) : 0;
    summaryData.push(['Scope 1', 'การปล่อยก๊าซทางตรง', reportData.scope1.toFixed(2), percent]);
  }
  
  if (selectedScopes.scope2) {
    const percent = reportData.total > 0 ? (reportData.scope2 / reportData.total * 100).toFixed(1) : 0;
    summaryData.push(['Scope 2', 'การใช้พลังงานทางอ้อม', reportData.scope2.toFixed(2), percent]);
  }
  
  if (selectedScopes.scope3) {
    const percent = reportData.total > 0 ? (reportData.scope3 / reportData.total * 100).toFixed(1) : 0;
    summaryData.push(['Scope 3', 'กิจกรรมทางอ้อมอื่นๆ', reportData.scope3.toFixed(2), percent]);
  }
  
  summaryData.push(['รวมทั้งหมด', '', reportData.total.toFixed(2), '100.0']);
  summaryData.push(['']);
  summaryData.push(['เทียบเท่าการปลูกต้นไม้', `${(reportData.total / 21.77).toFixed(0)} ต้น`]);
  
  const ws1 = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, ws1, 'สรุปผล');
  
  // Scope 1 Detail Sheet
  if (selectedScopes.scope1) {
    const s1Data = [
      ['Scope 1 - การปล่อยก๊าซทางตรง'],
      [''],
      ['ลำดับ', 'รายการ', 'ปริมาณ', 'CO2e (kg)'],
      ['1', 'น้ำมันเชื้อเพลิง', `${scope1Data.fuel.amount} L (${scope1Data.fuel.type})`, 
       ((scope1Data.fuel.co2 * GWP.CO2) + (scope1Data.fuel.ch4 * GWP.CH4) + (scope1Data.fuel.n2o * GWP.N2O)).toFixed(2)],
      ['2', 'น้ำเสีย', `${scope1Data.wastewater.people} คน × ${scope1Data.wastewater.days} วัน`,
       ((scope1Data.wastewater.ch4 * GWP.CH4) + (scope1Data.wastewater.n2o * GWP.N2O)).toFixed(2)],
      ['3', 'สารทำความเย็น', `${scope1Data.refrigerant.amount} kg (${scope1Data.refrigerant.type})`,
       scope1Data.refrigerant.hfc.toFixed(2)],
      ['4', 'LPG', `${scope1Data.lpg.amount} kg`,
       ((scope1Data.lpg.co2 * GWP.CO2) + (scope1Data.lpg.ch4 * GWP.CH4) + (scope1Data.lpg.n2o * GWP.N2O)).toFixed(2)],
      ['', 'รวม Scope 1', '', scope1Data.total.co2e.toFixed(2)]
    ];
    
    const ws2 = XLSX.utils.aoa_to_sheet(s1Data);
    XLSX.utils.book_append_sheet(wb, ws2, 'Scope 1');
  }
  
  // Scope 2 Detail Sheet
  if (selectedScopes.scope2) {
    const s2Data = [
      ['Scope 2 - การใช้พลังงานทางอ้อม'],
      [''],
      ['ลำดับ', 'รายการ', 'ปริมาณ', 'CO2e (kg)'],
      ['1', 'ไฟฟ้า', `${scope2Data.electricity.amount} kWh (${scope2Data.electricity.source})`,
       scope2Data.total.co2e.toFixed(2)],
      ['2', 'โซล่าเซลล์ (ไม่นับรวม)', `${scope2Data.solar.amount} kWh`, '0.00'],
      ['', 'รวม Scope 2', '', scope2Data.total.co2e.toFixed(2)]
    ];
    
    const ws3 = XLSX.utils.aoa_to_sheet(s2Data);
    XLSX.utils.book_append_sheet(wb, ws3, 'Scope 2');
  }
  
  // Scope 3 Detail Sheet
  if (selectedScopes.scope3) {
    const s3Data = [
      ['Scope 3 - กิจกรรมทางอ้อมอื่นๆ (14 หมวด)'],
      [''],
      ['ลำดับ', 'รายการ', 'ปริมาณ', 'CO2e (kg)'],
      ['1', 'ขยะและของเสีย', `${scope3Data.waste.general} + ${scope3Data.waste.recycle} + ${scope3Data.waste.organic} kg`, scope3Data.waste.emission.toFixed(2)],
      ['2', 'กระดาษ', `${scope3Data.paper.amount} kg`, scope3Data.paper.emission.toFixed(2)],
      ['3', 'อาหาร', `${scope3Data.food.amount} มื้อ`, scope3Data.food.emission.toFixed(2)],
      ['4', 'น้ำประปา', `${scope3Data.water.amount} m³`, scope3Data.water.emission.toFixed(2)],
      ['5', 'อุปกรณ์การเรียน', `${scope3Data.supplies.amount} บาท`, scope3Data.supplies.emission.toFixed(2)],
      ['6', 'อิเล็กทรอนิกส์', `${scope3Data.electronics.amount} บาท`, scope3Data.electronics.emission.toFixed(2)],
      ['7', 'เครื่องแบบ', `${scope3Data.uniform.amount} บาท`, scope3Data.uniform.emission.toFixed(2)],
      ['8', 'หนังสือ', `${scope3Data.books.amount} บาท`, scope3Data.books.emission.toFixed(2)],
      ['9', 'กีฬา', `${scope3Data.sports.amount} บาท`, scope3Data.sports.emission.toFixed(2)],
      ['10', 'สื่อการสอน', `${scope3Data.teaching.amount} บาท`, scope3Data.teaching.emission.toFixed(2)],
      ['11', 'ดนตรี', `${scope3Data.music.amount} บาท`, scope3Data.music.emission.toFixed(2)],
      ['12', 'ทัศนศึกษา', `รถ ${scope3Data.trip.bus} km, เครื่องบิน ${scope3Data.trip.flight} km, ที่พัก ${scope3Data.trip.hotel} คืน`, scope3Data.trip.emission.toFixed(2)],
      ['13', 'ทำความสะอาด', `${scope3Data.cleaning.amount} บาท`, scope3Data.cleaning.emission.toFixed(2)],
      ['14', 'ก่อสร้าง', `${scope3Data.construction.amount} บาท`, scope3Data.construction.emission.toFixed(2)],
      ['', 'รวม Scope 3', '', scope3Data.total.co2e.toFixed(2)]
    ];
    
    const ws4 = XLSX.utils.aoa_to_sheet(s3Data);
    XLSX.utils.book_append_sheet(wb, ws4, 'Scope 3');
  }
  
  // Export
  const filename = `CFO_${reportData.organizationName}_${reportData.month}_${reportData.year}.xlsx`;
  XLSX.writeFile(wb, filename);
  
  showNotification('✅ ส่งออกไฟล์ Excel เรียบร้อย', 'success');
}

// ==========================================
// 📊 History Functions
// ==========================================

function viewHistory() {
  document.getElementById('adminSection').classList.add('hidden');
  document.getElementById('historySection').classList.remove('hidden');
  
  displayHistory();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function closeHistory() {
  document.getElementById('historySection').classList.add('hidden');
  document.getElementById('adminSection').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function displayHistory() {
  if (historyData.length === 0) {
    document.getElementById('historyTableContainer').innerHTML = `
      <div class="info-box" style="text-align: center;">
        <p>ยังไม่มีประวัติการคำนวณ</p>
      </div>
    `;
    return;
  }
  
  const months = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  
  let html = `
    <table class="report-table">
      <thead>
        <tr>
          <th>ลำดับ</th>
          <th>วันที่</th>
          <th>หน่วยงาน</th>
          <th>เดือน</th>
          <th>Scope 1</th>
          <th>Scope 2</th>
          <th>Scope 3</th>
          <th>รวม</th>
          <th>จัดการ</th>
        </tr>
      </thead>
      <tbody>
  `;
  
  historyData.forEach((record, index) => {
    html += `
      <tr>
        <td>${index + 1}</td>
        <td>${new Date(record.timestamp).toLocaleDateString('th-TH')}</td>
        <td>${record.organizationName}</td>
        <td>${months[record.month - 1]} ${record.year + 543}</td>
        <td>${record.scope1.toFixed(2)}</td>
        <td>${record.scope2.toFixed(2)}</td>
        <td>${record.scope3.toFixed(2)}</td>
        <td><strong>${record.total.toFixed(2)}</strong></td>
        <td>
          <button class="btn btn-sm btn-info" onclick="viewHistoryDetail(${record.id})">ดูรายละเอียด</button>
          <button class="btn btn-sm btn-warning" onclick="deleteHistory(${record.id})">ลบ</button>
        </td>
      </tr>
    `;
  });
  
  html += `
      </tbody>
    </table>
  `;
  
  document.getElementById('historyTableContainer').innerHTML = html;
  
  // Create history comparison chart
  createHistoryChart();
}

function createHistoryChart() {
  const ctx = document.getElementById('historyChart');
  if (!ctx) return;
  
  if (window.historyChartInstance) {
    window.historyChartInstance.destroy();
  }
  
  const labels = historyData.map((r, i) => `รายการ ${i + 1}`);
  const scope1Data = historyData.map(r => r.scope1);
  const scope2Data = historyData.map(r => r.scope2);
  const scope3Data = historyData.map(r => r.scope3);
  
  window.historyChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Scope 1',
          data: scope1Data,
          borderColor: '#FF6B6B',
          backgroundColor: 'rgba(255, 107, 107, 0.1)',
          tension: 0.4
        },
        {
          label: 'Scope 2',
          data: scope2Data,
          borderColor: '#FFD93D',
          backgroundColor: 'rgba(255, 217, 61, 0.1)',
          tension: 0.4
        },
        {
          label: 'Scope 3',
          data: scope3Data,
          borderColor: '#6BCF7F',
          backgroundColor: 'rgba(107, 207, 127, 0.1)',
          tension: 0.4
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'top'
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return value.toFixed(0) + ' kg';
            }
          }
        }
      }
    }
  });
}

function deleteHistory(id) {
  if (!confirm('คุณต้องการลบรายการนี้หรือไม่?')) return;
  
  historyData = historyData.filter(r => r.id !== id);
  localStorage.setItem('cfo_history', JSON.stringify(historyData));
  
  displayHistory();
  showNotification('✅ ลบรายการเรียบร้อย', 'success');
}

// ==========================================
// 🔄 Reset Function
// ==========================================

function resetAllData() {
  if (!confirm('คุณต้องการรีเซ็ตข้อมูลทั้งหมดหรือไม่?')) return;
  
  // Reset all data
  scope1Data = {
    fuel: { type: '', amount: 0, co2: 0, ch4: 0, n2o: 0 },
    wastewater: { people: 0, days: 0, ch4: 0, n2o: 0 },
    refrigerant: { type: '', amount: 0, hfc: 0 },
    lpg: { amount: 0, co2: 0, ch4: 0, n2o: 0 },
    total: { co2: 0, ch4: 0, n2o: 0, hfc: 0, co2e: 0 }
  };
  
  scope2Data = {
    electricity: { source: 'mea', amount: 0, co2: 0, ch4: 0, n2o: 0 },
    solar: { amount: 0 },
    total: { co2: 0, ch4: 0, n2o: 0, co2e: 0 }
  };
  
  scope3Data = {
    waste: { general: 0, recycle: 0, organic: 0, emission: 0 },
    paper: { amount: 0, emission: 0 },
    food: { amount: 0, emission: 0 },
    water: { amount: 0, emission: 0 },
    supplies: { amount: 0, emission: 0 },
    electronics: { amount: 0, emission: 0 },
    uniform: { amount: 0, emission: 0 },
    books: { amount: 0, emission: 0 },
    sports: { amount: 0, emission: 0 },
    teaching: { amount: 0, emission: 0 },
    music: { amount: 0, emission: 0 },
    trip: { bus: 0, flight: 0, hotel: 0, emission: 0 },
    cleaning: { amount: 0, emission: 0 },
    construction: { amount: 0, emission: 0 },
    total: { co2e: 0 }
  };
  
  selectedScopes = {
    scope1: false,
    scope2: false,
    scope3: false
  };
  
  // Clear forms
  document.querySelectorAll('input[type="number"]').forEach(input => input.value = '');
  document.querySelectorAll('select').forEach(select => select.selectedIndex = 0);
  
  // Reset scope buttons
  document.querySelectorAll('.scope-select-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.scope-form').forEach(form => form.classList.add('hidden'));
  
  // Reset status badges
  document.querySelectorAll('.status-badge').forEach(badge => {
    badge.textContent = 'รอกรอกข้อมูล';
    badge.className = 'status-badge';
  });
  
  showAdminStep(1);
  showNotification('✅ รีเซ็ตข้อมูลเรียบร้อย', 'success');
}

// ==========================================
// 🔔 Notification Function
// ==========================================

function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type} show`;
  notification.innerHTML = `
    <span>${message}</span>
    <button onclick="this.parentElement.remove()">×</button>
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// ==========================================
// 🎓 Student Commute Functions
// ==========================================


// ==========================================
// 🌐 CO2 API Integration (POST /co2, GET /co2/summary)
// ==========================================

const CO2_API_BASE = 'https://co2track2.onrender.com';

// Map vehicle labels from embedded calculator -> API vehicleType
function mapVehicleToApi(vehicleLabel) {
  if (!vehicleLabel) return 'car_gasoline';

  const v = String(vehicleLabel).toLowerCase();

  // Common Thai / English hints
  if (v.includes('motor') || v.includes('มอเตอร์ไซ') || v.includes('จักรยานยนต์')) return 'motorcycle';
  if (v.includes('bus') || v.includes('รถเมล์') || v.includes('รถบัส')) return 'bus';
  if (v.includes('train') || v.includes('รถไฟ') || v.includes('bts') || v.includes('mrt')) return 'train';
  if (v.includes('bike') || v.includes('จักรยาน')) return 'bicycle';

  // Default
  return 'car_gasoline';
}

function getNowISO() {
  return new Date().toISOString();
}

function getDashboardYearMonth() {
  const yearEl = document.getElementById('studentDashYear');
  const monthEl = document.getElementById('studentDashMonth');

  const now = new Date();
  const year = parseInt(yearEl?.value || now.getFullYear(), 10);
  const month = parseInt(monthEl?.value || (now.getMonth() + 1), 10);

  return { year, month };
}

function setDashStatus(message, type = 'info') {
  const el = document.getElementById('dashStatus');
  if (!el) return;
  el.textContent = message;
  el.classList.remove('dash-error', 'dash-success', 'dash-info');
  el.classList.add(type === 'error' ? 'dash-error' : type === 'success' ? 'dash-success' : 'dash-info');
}

function renderStudentDashboard(summary) {
  const totalDistanceEl = document.getElementById('dashTotalDistance');
  const totalCO2El = document.getElementById('dashTotalCO2');
  const byVehicleEl = document.getElementById('dashByVehicleList');

  if (!totalDistanceEl || !totalCO2El || !byVehicleEl) return;

  totalDistanceEl.textContent = (summary?.total_distance_km ?? 0).toFixed(2);
  totalCO2El.textContent = (summary?.total_co2_kg ?? 0).toFixed(2);

  const byVehicle = summary?.byVehicle || {};
  const keys = Object.keys(byVehicle);

  if (keys.length === 0) {
    byVehicleEl.innerHTML = '<div class="dash-muted">ยังไม่มีข้อมูล</div>';
    return;
  }

  let html = '';
  keys.forEach(k => {
    const val = Number(byVehicle[k] ?? 0);
    html += `
      <div class="dash-vehicle-row">
        <span class="dash-vehicle-name">${k}</span>
        <strong class="dash-vehicle-val">${val.toFixed(2)} kgCO2e</strong>
      </div>
    `;
  });

  byVehicleEl.innerHTML = html;
}

async function fetchStudentSummary(year, month) {
  const url = `${CO2_API_BASE}/co2/summary?year=${encodeURIComponent(year)}&month=${encodeURIComponent(month)}`;
  const res = await fetch(url, { method: 'GET' });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Summary API error (${res.status}): ${text || res.statusText}`);
  }

  return res.json();
}

async function refreshStudentDashboard() {
  try {
    const { year, month } = getDashboardYearMonth();
    setDashStatus(`กำลังดึงข้อมูลสรุป ${month}/${year} ...`, 'info');

    const summary = await fetchStudentSummary(year, month);
    renderStudentDashboard(summary);

    setDashStatus(`อัปเดตสรุปสำเร็จ (${month}/${year})`, 'success');
  } catch (err) {
    console.error(err);
    setDashStatus('ดึงสรุปไม่สำเร็จ (ตรวจ CORS/อินเทอร์เน็ต/เซิร์ฟเวอร์ API)', 'error');
  }
}

// Build and POST data to API. One POST per "detail" (vehicle line) for clarity.
async function postStudentCommuteToAPI(details) {
  if (!Array.isArray(details) || details.length === 0) return;

  for (const d of details) {
    const vehicleType = mapVehicleToApi(d.vehicle);
    const distancePerDay = Number(d.distance ?? 0);
    const days = Number(d.days ?? 0);

    const payload = {
      userType: 'student',
      organizationType: 'school',
      vehicleType: vehicleType,
      origin: d.origin || 'ไม่ระบุ',
      destination: d.destination || 'ไม่ระบุ',
      distance_km: distancePerDay * days,
      co2_kg: Number(d.emission ?? 0),
      timestamp: getNowISO()
    };

    const res = await fetch(`${CO2_API_BASE}/co2`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`POST /co2 failed (${res.status}): ${text || res.statusText}`);
    }
  }
}

function initStudentDashboardDefaults() {
  const yearEl = document.getElementById('studentDashYear');
  const monthEl = document.getElementById('studentDashMonth');
  if (!yearEl || !monthEl) return;

  const now = new Date();
  yearEl.value = String(now.getFullYear());
  monthEl.value = String(now.getMonth() + 1);
}

function initializeCommuteListeners() {
  // Listen for messages from iframe
  window.addEventListener('message', function(event) {
    // Make sure the message is from the trusted source
    if (event.origin !== "https://jade-sunshine-0a994d.netlify.app") {
        return;
    }
      
    if (event.data.type === 'commuteCalculated') {
      studentCommuteData.emission = event.data.emission;
      studentCommuteData.details = event.data.details;
      studentCommuteData.timestamp = new Date().toISOString();
      
      displayStudentResult(event.data);
    }
  });
}

function displayStudentResult(data) {
  const resultDiv = document.getElementById('studentCommuteResult');
  const contentDiv = document.getElementById('studentCommuteContent');
  
  let html = `
    <div class="commute-result-card">
      <div class="result-main">
        <div class="result-label">📊 การปล่อยก๊าซเรือนกระจกจากการเดินทาง</div>
        <div class="result-value">${data.emission.toFixed(2)} <span style="font-size: 24px;">kgCO2e/เดือน</span></div>
      </div>
      
      <div class="result-details">
        <h4>รายละเอียดการเดินทาง</h4>
  `;
  
  if (data.details && data.details.length > 0) {
    data.details.forEach((detail, index) => {
      html += `
        <div class="detail-item">
          <span>🚗 ${detail.vehicle} (${detail.distance} km × ${detail.days} วัน)</span>
          <strong>${detail.emission.toFixed(2)} kgCO2e</strong>
        </div>
      `;
    });
  }
  
  html += `
        <div class="detail-item total" style="margin-top: 15px; padding-top: 15px; border-top: 2px solid #2196F3;">
          <span style="font-size: 16px; font-weight: 700;">รวมทั้งหมด</span>
          <strong style="font-size: 18px; color: #0D47A1;">${data.emission.toFixed(2)} kgCO2e</strong>
        </div>
      </div>
      
      <div style="margin-top: 20px; padding: 15px; background: white; border-radius: 8px; text-align: center;">
        <p style="margin: 0; font-size: 14px; color: #1565C0;">
          🌳 เทียบเท่ากับการปลูกต้นไม้ <strong>${(data.emission / 21.77).toFixed(1)} ต้น</strong> เพื่อดูดซับ CO2 ในหนึ่งปี
        </p>
      </div>
    </div>
  `;
  
  contentDiv.innerHTML = html;
  resultDiv.classList.remove('hidden');
  
  // Scroll to result
  resultDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function saveStudentData() {
  if (studentCommuteData.emission === 0) {
    alert('❌ กรุณาคำนวณข้อมูลก่อนบันทึก');
    return;
  }

  const record = {
    id: Date.now(),
    type: 'student_commute',
    emission: studentCommuteData.emission,
    details: studentCommuteData.details,
    timestamp: studentCommuteData.timestamp || new Date().toISOString()
  };

  // 1) Save to Local Storage (history)
  let studentHistory = [];
  const stored = localStorage.getItem('student_commute_history');
  if (stored) {
    try {
      studentHistory = JSON.parse(stored);
    } catch (e) {
      studentHistory = [];
    }
  }

  studentHistory.push(record);
  localStorage.setItem('student_commute_history', JSON.stringify(studentHistory));

  showNotification('✅ บันทึกข้อมูลการเดินทางเรียบร้อย', 'success');

  // 2) POST to API (central storage) — if API/CORS is available
  try {
    await postStudentCommuteToAPI(record.details || []);
    showNotification('✅ ส่งข้อมูลเข้า API สำเร็จ', 'info');

    // 3) Refresh dashboard (GET /co2/summary)
    await refreshStudentDashboard();
  } catch (err) {
    console.error(err);
    showNotification('⚠️ ส่งข้อมูลเข้า API ไม่สำเร็จ (ตรวจ CORS/เซิร์ฟเวอร์)', 'error');
  }
}

// ==========================================
// 🎯 Utility Functions
// ==========================================

function formatNumber(num, decimals = 2) {
  return parseFloat(num).toFixed(decimals);
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function formatDateTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// ==========================================
// 📱 Responsive Helper
// ==========================================

function checkMobile() {
  return window.innerWidth <= 768;
}

window.addEventListener('resize', function() {
  if (window.scopeChartInstance) {
    window.scopeChartInstance.resize();
  }
  if (window.barChartInstance) {
    window.barChartInstance.resize();
  }
  if (window.gasTypeChartInstance) {
    window.gasTypeChartInstance.resize();
  }
  if (window.scope3DetailChartInstance) {
    window.scope3DetailChartInstance.resize();
  }
  if (window.historyChartInstance) {
    window.historyChartInstance.resize();
  }
});

// ==========================================
// 🔍 Filter History
// ==========================================

function filterHistory() {
  const yearFilter = document.getElementById('historyYear').value;
  const monthFilter = document.getElementById('historyMonth').value;
  
  let filtered = historyData;
  
  if (yearFilter) {
    filtered = filtered.filter(r => r.year === parseInt(yearFilter));
  }
  
  if (monthFilter) {
    filtered = filtered.filter(r => r.month === parseInt(monthFilter));
  }
  
  displayFilteredHistory(filtered);
}

function displayFilteredHistory(filtered) {
  if (filtered.length === 0) {
    document.getElementById('historyTableContainer').innerHTML = `
      <div class="info-box" style="text-align: center;">
        <p>ไม่พบข้อมูลตามเงื่อนไขที่เลือก</p>
      </div>
    `;
    return;
  }
  
  const months = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  
  let html = `
    <table class="report-table">
      <thead>
        <tr>
          <th>ลำดับ</th>
          <th>วันที่</th>
          <th>หน่วยงาน</th>
          <th>เดือน</th>
          <th>Scope 1</th>
          <th>Scope 2</th>
          <th>Scope 3</th>
          <th>รวม</th>
          <th>จัดการ</th>
        </tr>
      </thead>
      <tbody>
  `;
  
  filtered.forEach((record, index) => {
    html += `
      <tr>
        <td>${index + 1}</td>
        <td>${formatDate(record.timestamp)}</td>
        <td>${record.organizationName}</td>
        <td>${months[record.month - 1]} ${record.year + 543}</td>
        <td>${record.scope1.toFixed(2)}</td>
        <td>${record.scope2.toFixed(2)}</td>
        <td>${record.scope3.toFixed(2)}</td>
        <td><strong>${record.total.toFixed(2)}</strong></td>
        <td>
          <button class="btn btn-sm btn-info" onclick="viewHistoryDetail(${record.id})">ดู</button>
          <button class="btn btn-sm btn-warning" onclick="deleteHistory(${record.id})">ลบ</button>
        </td>
      </tr>
    `;
  });
  
  html += `
      </tbody>
    </table>
  `;
  
  document.getElementById('historyTableContainer').innerHTML = html;
}

function viewHistoryDetail(id) {
  const record = historyData.find(r => r.id === id);
  if (!record) {
    alert('ไม่พบข้อมูล');
    return;
  }
  
  // Load data into current session
  reportData = {
    year: record.year,
    month: record.month,
    organizationName: record.organizationName,
    reporterName: record.reporterName,
    scope1: record.scope1,
    scope2: record.scope2,
    scope3: record.scope3,
    total: record.total,
    timestamp: record.timestamp
  };
  
  selectedScopes = {...record.selectedScopes};
  scope1Data = JSON.parse(JSON.stringify(record.scope1Data));
  scope2Data = JSON.parse(JSON.stringify(record.scope2Data));
  scope3Data = JSON.parse(JSON.stringify(record.scope3Data));
  
  // Display
  closeHistory();
  displayFinalReport();
  showAdminStep(3);
  
  showNotification('✅ โหลดข้อมูลเรียบร้อย', 'info');
}

// ==========================================
// 🖨️ Print Function
// ==========================================

function printReport() {
  window.print();
}

// ==========================================
// 🚀 Enhanced Initialization
// ==========================================
// Add beforeunload handler
window.addEventListener('beforeunload', function(e) {
  const activeStep = document.querySelector('.form-step.active');
  if (activeStep && (activeStep.id === 'adminStep2' || activeStep.id === 'adminStep3')) {
    e.preventDefault();
    e.returnValue = 'คุณมีข้อมูลที่ยังไม่ได้บันทึก ต้องการออกจากหน้านี้หรือไม่?';
    return e.returnValue;
  }
});