// Mobile navigation toggle
const hamburger = document.getElementById("hamburger");
const drawer = document.getElementById("drawer");
if (hamburger && drawer) {
  hamburger.addEventListener("click", () => {
    const open = drawer.style.display === "block";
    drawer.style.display = open ? "none" : "block";
  });
}

// Countries dataset
const countriesData = [
  { code:"SE", flag:"🇸🇪", name:"Sweden", tuition:"SEK 80,000–150,000", living:"SEK 8,000–12,000", intake:"Autumn (main), limited Spring", visaFunds:"~SEK 10,000/month", currency:"SEK" },
  { code:"DK", flag:"🇩🇰", name:"Denmark", tuition:"€6,000–15,000", living:"€900–1,200", intake:"Sep (main), Feb (limited)", visaFunds:"~€1,000/month", currency:"EUR" },
  { code:"NO", flag:"🇳🇴", name:"Norway", tuition:"Free (public universities)", living:"€1,000–1,300", intake:"Aug (main)", visaFunds:"~€12,000/year", currency:"EUR" },
  { code:"FI", flag:"🇫🇮", name:"Finland", tuition:"€6,000–18,000", living:"€700–1,000", intake:"Aug (main)", visaFunds:"~€560/month", currency:"EUR" },
  { code:"IS", flag:"🇮🇸", name:"Iceland", tuition:"€2,000–6,000", living:"€900–1,200", intake:"Aug (main)", visaFunds:"~€1,000/month", currency:"EUR" },
  { code:"DE", flag:"🇩🇪", name:"Germany", tuition:"Low/zero (public)", living:"€850–1,000", intake:"Oct (main), Apr (limited)", visaFunds:"Blocked ~€11,000/year", currency:"EUR" },
  { code:"NL", flag:"🇳🇱", name:"Netherlands", tuition:"€6,000–15,000", living:"€800–1,200", intake:"Sep (main), Feb (limited)", visaFunds:"~€11,000/year", currency:"EUR" },
  { code:"IT", flag:"🇮🇹", name:"Italy", tuition:"€1,000–4,000", living:"€700–1,000", intake:"Sep (main)", visaFunds:"~€6,000/year", currency:"EUR" },
  { code:"LU", flag:"🇱🇺", name:"Luxembourg", tuition:"€2,000–5,000", living:"€1,000–1,500", intake:"Sep (main)", visaFunds:"Higher living costs", currency:"EUR" },
  { code:"HU", flag:"🇭🇺", name:"Hungary", tuition:"€1,200–5,000", living:"€500–800", intake:"Sep (main)", visaFunds:"~€7,000/year", currency:"EUR" }
];

// Helpers: parsing & currency
const fx = { SEK_to_EUR: 0.087 }; // approx conversion, adjust if needed
function extractNumbers(rangeStr) {
  const matches = (rangeStr || "").match(/[\d,.]+/g);
  if (!matches) return [];
  return matches.map(s => Number(s.replace(/[,]/g, "")));
}
function avgFromRange(rangeStr) {
  const nums = extractNumbers(rangeStr);
  if (nums.length >= 2) return (nums[0] + nums[1]) / 2;
  return nums.length === 1 ? nums[0] : 0;
}
function detectCurrency(str) {
  if (!str) return "EUR";
  if (str.includes("SEK")) return "SEK";
  if (str.includes("€")) return "EUR";
  return "EUR";
}
function toEUR(amount, currency) {
  if (currency === "SEK") return amount * fx.SEK_to_EUR;
  return amount;
}
function fmtCurrency(amount, currency) {
  const rounded = Math.round(amount);
  return currency === "SEK" ? `SEK ${rounded}` : `€${rounded}`;
}

// Countries page: table + grid
const countriesTableBody = document.getElementById("countriesTableBody");
if (countriesTableBody) {
  countriesTableBody.innerHTML = countriesData.map(c => `
    <tr>
      <td>${c.flag} ${c.name}</td>
      <td>${c.tuition}</td>
      <td>${c.living}</td>
      <td>${c.visaFunds}</td>
      <td>${c.intake}</td>
    </tr>
  `).join("");
}
const countryGrid = document.getElementById("countryGrid");
if (countryGrid) {
  countryGrid.innerHTML = countriesData.map(c => `
    <div class="card">
      <h3>${c.flag} ${c.name}</h3>
      <p class="muted"><strong>Tuition:</strong> ${c.tuition}</p>
      <p class="muted"><strong>Living:</strong> ${c.living}</p>
      <p class="muted"><strong>Visa funds:</strong> ${c.visaFunds}</p>
      <p class="muted"><strong>Intakes:</strong> ${c.intake}</p>
    </div>
  `).join("");
}

// Costs page: calculator & table
const costCountry = document.getElementById("costCountry");
const costOutput = document.getElementById("costOutput");
const currencyToggle = document.getElementById("currencyToggle");
let showCurrency = "local";

if (costCountry) {
  countriesData.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.code;
    opt.textContent = `${c.flag} ${c.name}`;
    costCountry.appendChild(opt);
  });
}
if (currencyToggle) {
  currencyToggle.addEventListener("change", (e) => {
    showCurrency = e.target.value === "EUR" ? "EUR" : "local";
    renderCosts();
  });
}
function renderCosts() {
  if (!costCountry || !costOutput) return;
  const code = costCountry.value || countriesData[0].code;
  const c = countriesData.find(x => x.code === code) || countriesData[0];

  const tuitionAvg = avgFromRange(c.tuition);
  const tuitionCur = detectCurrency(c.tuition);
  const livingAvgMonth = avgFromRange(c.living);
  const livingCur = detectCurrency(c.living);

  const tuitionInEUR = toEUR(tuitionAvg, tuitionCur);
  const livingInEURMonthly = toEUR(livingAvgMonth, livingCur);
  const annualLivingEUR = livingInEURMonthly * 12;
  const totalEUR = tuitionInEUR + annualLivingEUR;

  const displayTuition = showCurrency === "local" ? fmtCurrency(tuitionAvg, tuitionCur) : fmtCurrency(tuitionInEUR, "EUR");
  const displayAnnualLiving = showCurrency === "local" ? fmtCurrency(livingAvgMonth * 12, livingCur) : fmtCurrency(annualLivingEUR, "EUR");
  const displayTotal = showCurrency === "local"
    ? (tuitionCur === livingCur ? fmtCurrency(tuitionAvg + (livingAvgMonth * 12), tuitionCur) : `~${fmtCurrency(totalEUR, "EUR")} (mixed currencies)`)
    : fmtCurrency(totalEUR, "EUR");

  costOutput.innerHTML = `
    <div class="grid cols-3">
      <div class="card"><strong>Country</strong><p>${c.flag} ${c.name}</p></div>
      <div class="card"><strong>Tuition (avg/year)</strong><p>${displayTuition}</p></div>
      <div class="card"><strong>Living (avg/year)</strong><p>${displayAnnualLiving}</p></div>
      <div class="card"><strong>Total (approx)</strong><p>${displayTotal}</p></div>
      <div class="card"><strong>Visa funds</strong><p>${c.visaFunds}</p></div>
      <div class="card"><strong>Intakes</strong><p>${c.intake}</p></div>
    </div>
  `;
}
if (costCountry) {
  costCountry.addEventListener("change", renderCosts);
  renderCosts();
}

// Costs table auto-fill
const costsTableBody = document.getElementById("costsTableBody");
if (costsTableBody) {
  costsTableBody.innerHTML = countriesData.map(c => `
    <tr>
      <td>${c.flag} ${c.name}</td>
      <td>${c.tuition}</td>
      <td>${c.living}</td>
      <td>${c.visaFunds}</td>
      <td>${c.intake}</td>
    </tr>
  `).join("");
}