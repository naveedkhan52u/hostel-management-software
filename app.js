const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const names={dashboard:"Dashboard",students:"Student Management",fees:"Fee Management",expenses:"Monthly Financial Expenses",reports:"Reports",settings:"Settings"};
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove("show"),2400)}
function icons(){if(window.lucide)lucide.createIcons()}
$("#todayDate").textContent=new Intl.DateTimeFormat("en-PK",{day:"2-digit",month:"short",year:"numeric"}).format(new Date());
function nav(p){if(!names[p])return;$$(".page-section").forEach(x=>x.classList.toggle("active",x.id==="page-"+p));$$(".nav-link").forEach(x=>x.classList.toggle("active",x.dataset.page===p));$("#breadcrumbCurrent").textContent=names[p];$("#sidebar").classList.remove("open");$("#mobileOverlay").classList.remove("show");window.scrollTo({top:0,behavior:"smooth"})}
$$(".nav-link").forEach(x=>x.addEventListener("click",()=>nav(x.dataset.page)));$$("[data-go]").forEach(x=>x.addEventListener("click",()=>nav(x.dataset.go)));
$("#menuToggle").addEventListener("click",()=>{$("#sidebar").classList.add("open");$("#mobileOverlay").classList.add("show")});$("#mobileOverlay").addEventListener("click",()=>{$("#sidebar").classList.remove("open");$("#mobileOverlay").classList.remove("show")});
$("#helpButton").addEventListener("click",()=>toast("Use the sidebar to open each module."));
const back=$("#modalBackdrop"),fields=$("#modalFields");let kind="";
const input=(label,name,type,placeholder,wide)=>'<label class="'+(wide?'wide':'')+'">'+label+'<input name="'+name+'" type="'+(type||'text')+'" placeholder="'+(placeholder||'')+'" '+(["name","amount"].includes(name)?"required":"")+'></label>';
const select=(label,name,opts)=>'<label>'+label+'<select name="'+name+'">'+opts.map(x=>'<option>'+x+'</option>').join("")+'</select></label>';
function open(k){kind=k;let html="",title="";
if(k==="student"){title="Add student";html=input("Student name","name","text","Enter full name")+input("Father name","father","text","Father name")+input("Phone number","phone","tel","03xx xxxxxxx")+input("Guardian phone","guardian","tel","03xx xxxxxxx")+input("CNIC number","cnic","text","13-digit CNIC")+input("Admission date","admission","date")+input("Monthly fee (PKR)","fee","number","12000")+input("Address","address","text","Student address",true)}
if(k==="expense"){title="Add expense";html=input("Expense title","name","text","Electricity bill")+input("Expense date","date","date")+select("Expense category","category",["Electricity","Water","Gas","Food & Kitchen","Cleaning","Maintenance & Repair","Staff Salaries","Internet","Furniture & Equipment","Rent","Other Expenses"])+input("Total amount (PKR)","amount","number","Enter amount")+select("Payment method","method",["Cash","Bank Transfer","Other"])+select("Status","status",["Paid","Unpaid","Partially Paid"])+input("Additional charges (PKR)","extra","number","0")+input("Paid to","paidTo","text","Recipient")+input("Description","description","text","Optional details",true)}
if(k==="payment"){title="Record payment";html=input("Student name / ID","student","text","Enter student")+input("Billing month","month","month")+input("Amount received (PKR)","amount","number","Enter amount")+input("Payment date","date","date")+select("Payment method","method",["Cash","Bank Transfer","Other"])+input("Reference / receipt note","reference","text","Optional",true)}
$("#modalTitle").textContent=title;$("#modalEyebrow").textContent=k==="student"?"STUDENT REGISTRATION":k==="expense"?"NEW EXPENSE RECORD":"MANUAL FEE PAYMENT";fields.innerHTML=html;back.hidden=false;document.body.style.overflow="hidden";icons()}
function close(){back.hidden=true;document.body.style.overflow=""}
$("#addStudentBtn").addEventListener("click",()=>open("student"));$("#addExpenseBtn").addEventListener("click",()=>open("expense"));$("#recordPaymentBtn").addEventListener("click",()=>open("payment"));$("#closeModal").addEventListener("click",close);$("#cancelModal").addEventListener("click",close);back.addEventListener("click",e=>{if(e.target===back)close()});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!back.hidden)close()});
$("#recordForm").addEventListener("submit",e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));
if(kind==="student"){const id="STU-"+String(125+$("#studentsTable").rows.length).padStart(4,"0"),tr=document.createElement("tr");tr.innerHTML='<td><strong></strong><small></small></td><td></td><td></td><td></td><td class="amount-cell"></td><td><span class="status-pill paid">Active</span></td><td>—</td>';tr.children[0].querySelector("strong").textContent=d.name;tr.children[0].querySelector("small").textContent="Father: "+(d.father||"—");tr.children[1].textContent=id;tr.children[2].textContent=d.phone||"—";tr.children[3].textContent=d.admission||"—";tr.children[4].textContent="Rs. "+Number(d.fee||0).toLocaleString("en-PK");$("#studentsTable").prepend(tr);toast("Sample student added to this preview.")}
else if(kind==="expense"){const id="EXP-"+String(4+$("#expensesTable").rows.length).padStart(4,"0"),tr=document.createElement("tr");tr.innerHTML='<td><strong></strong><small></small></td><td></td><td></td><td></td><td class="amount-cell"></td><td><span class="status-pill"></span></td><td>—</td>';tr.children[0].querySelector("strong").textContent=d.name;tr.children[0].querySelector("small").textContent=id;tr.children[1].textContent=d.date||"—";tr.children[2].textContent=d.category;tr.children[3].textContent=d.method;tr.children[4].textContent="Rs. "+Number(d.amount||0).toLocaleString("en-PK");const s=tr.children[5].querySelector("span");s.textContent=d.status;s.classList.add(d.status==="Paid"?"paid":d.status==="Unpaid"?"unpaid":"partial");$("#expensesTable").prepend(tr);toast("Sample expense added to this preview.")}
else toast("Payment form preview submitted. No payment was saved.");close();e.currentTarget.reset();icons()});
function filter(input,table){$(input).addEventListener("input",e=>{$$(table+" tr").forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(e.target.value.toLowerCase()))})}
filter("#studentSearch","#studentsTable");filter("#feeSearch","#feesTable");filter("#expenseSearch","#expensesTable");
$("#studentStatusFilter").addEventListener("change",e=>{$$("#studentsTable tr").forEach(r=>r.hidden=e.target.value!=="all"&&!r.textContent.includes(e.target.value))});
$("#saveSettingsBtn").addEventListener("click",()=>toast("Settings are preview-only and not saved to a database."));
$("#settingsForm").addEventListener("submit",e=>e.preventDefault());
$("#exportReportBtn").addEventListener("click",()=>{const rows=[["Report","December 2026"],["Fee revenue","1020000"],["Operating expenses","142800"],["Net operating balance","877200"],["Outstanding student fees","186000"],["Occupied bed capacity","86%"]],csv=rows.map(r=>r.join(",")).join("\n"),url=URL.createObjectURL(new Blob([csv],{type:"text/csv"})),a=document.createElement("a");a.href=url;a.download="hostel-monthly-report-preview.csv";a.click();URL.revokeObjectURL(url);toast("Sample report exported.")});
$("#collectionPeriod").addEventListener("change",()=>toast("Chart uses illustrative preview figures."));icons();

// ================================================
// LIVE DASHBOARD DATA (Google Sheets via Vercel API)
// ================================================
const money = value => "Rs. " + Number(value || 0).toLocaleString("en-PK");
const displayDate = value => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) :
    new Intl.DateTimeFormat("en-PK", {day:"2-digit",month:"short",year:"numeric",timeZone:"Asia/Karachi"}).format(date);
};
function renderRecentActivity(payments, registrations) {
  const body = $("#page-dashboard .activity-panel tbody");
  if (!body) return;
  const activities = [
    ...(payments || []).map(item => ({type:"Fee payment", name:item.Student_ID || "Student", id:item.Payment_ID || "", date:item.Payment_Date, status:"Recorded", amount:money(item.Payment_Amount), icon:"wallet", tone:"green-soft"})),
    ...(registrations || []).map(item => ({type:"New admission", name:item["Name of Students"] || "Student", id:item["Students ID"] || "", date:item.Admission_Date || item.Created_At, status:item.Status || "Active", amount:"—", icon:"user-plus", tone:"blue-soft"}))
  ].sort((a,b) => new Date(b.date || 0) - new Date(a.date || 0)).slice(0,6);
  body.replaceChildren();
  if (!activities.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.textContent = "No recent payments or registrations found.";
    row.appendChild(cell);
    body.appendChild(row);
    return;
  }
  activities.forEach(item => {
    const row = document.createElement("tr");
    const cells = [document.createElement("td"),document.createElement("td"),document.createElement("td"),document.createElement("td"),document.createElement("td")];
    const icon = document.createElement("span");
    icon.className = "table-icon " + item.tone;
    const iconEl = document.createElement("i");
    iconEl.setAttribute("data-lucide", item.icon);
    icon.appendChild(iconEl);
    cells[0].append(icon, document.createTextNode(item.type));
    const strong = document.createElement("strong");
    strong.textContent = item.name;
    const small = document.createElement("small");
    small.textContent = item.id;
    cells[1].append(strong,small);
    cells[2].textContent = displayDate(item.date);
    const status = document.createElement("span");
    status.className = "status-pill " + (item.status === "Active" ? "active-status" : "recorded");
    status.textContent = item.status;
    cells[3].appendChild(status);
    cells[4].className = item.amount === "—" ? "muted-cell" : "amount-cell";
    cells[4].textContent = item.amount;
    cells.forEach(cell => row.appendChild(cell));
    body.appendChild(row);
  });
  icons();
}
async function loadDashboardData() {
  const updated = $("#page-dashboard .updated-label");
  if (updated) updated.textContent = "Loading live data…";
  try {
    const token = sessionStorage.getItem("hostelAuthToken");
    const response = await fetch("/api/dashboard", { headers: { Authorization: "Bearer " + token } });
    const result = await response.json();

    // Accept the Apps Script response whether it is wrapped once or more than once.
    let data = result;
    for (let depth = 0; depth < 4 && data && !data.statistics; depth++) {
      if (data.data && typeof data.data === "object") data = data.data;
      else break;
    }

    if (!response.ok || !result.success || !data || !data.statistics) {
      const requestError = new Error(result.message || data?.message || "The dashboard API did not return live statistics.");
      requestError.status = response.status;
      throw requestError;
    }

    const stats = data.statistics;
    const cards = $$("#page-dashboard .stats-grid .stat-card");
    if (cards[0]) {
      cards[0].querySelector(".stat-value").textContent = Number(stats.totalStudents || 0).toLocaleString("en-PK");
      cards[0].querySelector(".stat-foot").textContent = Number(stats.activeStudents || 0) + " active · " + Number(stats.inactiveStudents || 0) + " inactive";
      cards[0].querySelector(".stat-trend").textContent = "Live total";
    }
    if (cards[1]) {
      cards[1].querySelector(".stat-value").textContent = "—";
      cards[1].querySelector(".stat-foot").textContent = "Room and bed records are not configured";
      cards[1].querySelector(".stat-trend").textContent = "Not configured";
    }
    if (cards[2]) {
      cards[2].querySelector(".stat-value").textContent = money(stats.totalFeeCollected);
      cards[2].querySelector(".stat-foot").textContent = "Total collected fees recorded";
      cards[2].querySelector(".stat-trend").textContent = "Live total";
    }
    if (cards[3]) {
      cards[3].querySelector(".stat-value").textContent = money(stats.pendingFee);
      cards[3].querySelector(".stat-foot").textContent = "Outstanding student fee balance";
      cards[3].querySelector(".stat-trend").textContent = "Live total";
    }

    // Do not display invented chart or occupancy values when the backend has no breakdown.
    const chart = $("#collectionChart");
    if (chart) chart.innerHTML = '<p class="muted-cell">Monthly collection breakdown is not available yet.</p>';
    const occupancy = $("#page-dashboard .occupancy-content");
    if (occupancy) occupancy.innerHTML = '<p class="muted-cell">Room and bed records have not been configured. Occupancy cannot be calculated.</p>';

    if (updated) updated.textContent = "Live Google Sheets data";
    const note = $("#page-dashboard .demo-note");
    if (note) note.textContent = "Dashboard totals and recent activity are loaded from Google Sheets. Room occupancy and monthly chart breakdown are not configured yet.";
    renderRecentActivity(data.recentPayments || [], data.recentRegistrations || []);
  } catch (error) {
    console.error("Dashboard loading error:", error);
    if (error.status === 401) {
      clearAdminSession();
      loginError.textContent = "Your session has expired. Please sign in again.";
      return;
    }
    if (updated) updated.textContent = "Live data unavailable";
    const note = $("#page-dashboard .demo-note");
    if (note) note.textContent = "Could not retrieve live dashboard data: " + (error.message || "Unknown API error.");
    toast("Dashboard data could not load. Check the API response.");
  }
}

const loginScreen = $("#loginScreen");
const loginForm = $("#loginForm");
const loginError = $("#loginError");
const loginSubmit = $("#loginSubmit");

const togglePassword = $("#togglePassword");
togglePassword.addEventListener("click", () => {
  const passwordInput = $("#loginPassword");
  const isVisible = passwordInput.type === "text";
  passwordInput.type = isVisible ? "password" : "text";
  togglePassword.setAttribute("aria-label", isVisible ? "Show password" : "Hide password");
  togglePassword.setAttribute("aria-pressed", String(!isVisible));
  togglePassword.innerHTML = '<i data-lucide="' + (isVisible ? "eye" : "eye-off") + '"></i>';
  icons();
});

function showAuthenticatedApp(admin) {
  document.body.classList.add("authenticated");
  loginScreen.hidden = true;
  if (admin && admin.Name) {
    $(".admin-mini-copy strong").forEach(el => el.textContent = admin.Name);
    $(".account-detail strong").forEach(el => el.textContent = admin.Name);
  }
  if (admin && admin.Email) {
    $(".account-fields strong").forEach(el => { if (el.textContent.includes("@")) el.textContent = admin.Email; });
  }
  loadDashboardData();
}
function clearAdminSession() {
  sessionStorage.removeItem("hostelAuthToken");
  sessionStorage.removeItem("hostelAdmin");
  document.body.classList.remove("authenticated");
  loginScreen.hidden = false;
  loginForm.reset();
  loginError.textContent = "";
}
loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  loginError.textContent = "";
  loginSubmit.disabled = true;
  loginSubmit.textContent = "Signing in…";
  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: $("#loginEmail").value.trim(),
        password: $("#loginPassword").value
      })
    });
    const result = await response.json();
    if (!response.ok || !result.success || !result.token) {
      throw new Error(result.message || "Sign in failed. Check your email and password.");
    }
    sessionStorage.setItem("hostelAuthToken", result.token);
    sessionStorage.setItem("hostelAdmin", JSON.stringify(result.admin || {}));
    loginForm.reset();
    showAuthenticatedApp(result.admin || {});
  } catch (error) {
    loginError.textContent = error.message || "Unable to sign in. Please try again.";
  } finally {
    loginSubmit.disabled = false;
    loginSubmit.textContent = "Sign in";
  }
});
$("#logoutButton").addEventListener("click", clearAdminSession);
const savedToken = sessionStorage.getItem("hostelAuthToken");
if (savedToken) {
  let savedAdmin = {};
  try { savedAdmin = JSON.parse(sessionStorage.getItem("hostelAdmin") || "{}"); } catch (_) {}
  showAuthenticatedApp(savedAdmin);
} else {
  loginScreen.hidden = false;
}
icons();

