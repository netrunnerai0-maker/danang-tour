// 추후 구글 시트('danang tour' / 'schedule' 탭)의 '웹에 게시 -> CSV' URL을 입력하면 자동 연동됩니다.
const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSRQYyDuutOHdAQCb026s1iGgM6Q3Q5FEjliLt9OWp9emmnS8Cvnir33H7X99eQgZ91tTgFn_NNCGPM/pub?gid=2002678782&single=true&output=csv";

const LOCAL_CSV_URL = "./schedule.csv";
const DEFAULT_RATE_PER_100_VND = 5.5;
const DEFAULT_PARTY_SIZE = 4;

const STORAGE_KEYS = {
  scheduleCsv: "danang_tour_schedule_csv_v1",
  scheduleUpdatedAt: "danang_tour_schedule_updated_at_v1",
  exchangeRate: "danang_tour_exchange_rate_v1",
  partySize: "danang_tour_party_size_v1",
  shoppingChecked: "danang_tour_shopping_checked_v1"
};

const DAY_LABELS = {
  "0": "Day 0 (1/10)",
  "1": "Day 1 (1/11)",
  "2": "Day 2 (1/12)",
  "3": "Day 3 (1/13)",
  "4": "Day 4 (1/14)",
  "5": "Day 5 (1/15)"
};

// 비상 연락처 (번호/지도 링크 수정 시 아래 EMERGENCY_CONTACTS 배열만 변경하면 자동 반영됩니다)
const EMERGENCY_CONTACTS = [
  // 1. 영사관 · 외교부
  { group: "consulate", name: "주다낭 대한민국 총영사관 (대표)", phone: "+84-236-356-6100", badge: "전화" },
  { group: "consulate", name: "주다낭 총영사관 긴급 (24시간)", phone: "+84-90-599-6600", badge: "긴급", urgent: true },
  { group: "consulate", name: "외교부 영사콜센터 (24시간)", phone: "+82-2-3210-0404", badge: "전화" },

  // 2. 베트남 현지 긴급번호
  { group: "local", name: "베트남 경찰", phone: "113" },
  { group: "local", name: "소방/화재", phone: "114" },
  { group: "local", name: "응급/구급차", phone: "115" },

  // 3. 다낭 대표 병원 (외국인 진료/통역 가능 — 번호 변경 시 아래 phone 값만 수정)
  {
    group: "hospital",
    name: "다낭 빈맥 국제병원 (Vinmec Da Nang)",
    note: "외국인 진료/통역 가능 · 30 Thang 4 St",
    phone: "+84-236-3711-111",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Vinmec+Da+Nang+International+Hospital"
  },
  {
    group: "hospital",
    name: "다낭 패밀리 병원 (Family Hospital)",
    note: "24시간 응급 · 한국어 핫라인 +84-911-424-040",
    phone: "+84-236-3632-333",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Family+Hospital+Da+Nang"
  },

  // 4. 여행자보험 해외 의료지원 (가입한 보험사 24시간 우리말 상담 번호를 phone에 입력하세요)
  {
    group: "insurance",
    name: "여행자보험 해외 의료지원 (우리말 24시간)",
    note: "보험 가입 후 app.js의 EMERGENCY_CONTACTS에서 번호 입력",
    phone: "" // 예: "+82-2-1234-5678"
  }
];

// 추천 맛집 (수정/추가 시 아래 RESTAURANTS 배열만 변경하면 자동 반영됩니다)
const RESTAURANTS = [
  // 베트남 가정식 / 로컬
  { category: "베트남식", name: "마담란 (Madame Lan)", menu: "반쎄오 · 분짜 · 모닝글로리", area: "소호 부티크 인근" },
  { category: "베트남식", name: "벱꾸온 (Bep Cuon)", menu: "월남쌈(꾸온) · 파인애플 볶음밥", area: "미케비치 인근" },
  { category: "베트남식", name: "냐벱 (Nha Bep)", menu: "쌀국수 · 베트남 가정식", area: "다낭 복귀 동선" },
  { category: "베트남식", name: "포홍 (Pho Hong)", menu: "소고기 쌀국수", area: "다낭 복귀 동선" },

  // 해산물
  { category: "해산물", name: "목해산물 (Moc Quan)", menu: "갈릭버터 새우 · 타이거 새우 · 조개찜", area: "미케비치 인근" },

  // 양식 / 스테이크
  { category: "양식", name: "바빌론 스테이크 가든 (Babylon Steak)", menu: "스테이크 · 구이류", area: "소호 부티크 인근" },

  // 호이안 (신라 모노그램 인근)
  { category: "호이안", name: "모닝글로리 (Morning Glory Signature)", menu: "화이트로즈 · 까오러우 · 반쎄오", area: "호이안 올드타운" },
  { category: "호이안", name: "미쓰리 (Miss Ly)", menu: "프라이드 완탄 · 화이트로즈", area: "호이안 올드타운" }
];

// 쇼핑 · 구매 리스트 (수정/추가 시 아래 SHOPPING_LIST 배열만 변경하면 자동 반영됩니다)
const SHOPPING_LIST = [
  // 커피 · 차
  { category: "커피·차", name: "G7 / 콘삭(다람쥐) 커피", desc: "선물용 믹스·드립백 대표" },
  { category: "커피·차", name: "아치카페(Archcafe) 코코넛 카푸치노", desc: "달달한 코코넛 향 커피" },
  { category: "커피·차", name: "달랏/연꽃차", desc: "부담 없는 어른들 선물용" },

  // 과자 · 간식
  { category: "과자·간식", name: "체리쉬(Cherish) 망고젤리", desc: "가성비 좋은 기본 망고젤리" },
  { category: "과자·간식", name: "캐슈넛 / 마카다미아", desc: "껍질 있는 볶음·와사비 맛 등" },
  { category: "과자·간식", name: "코코넛 크래커", desc: "바삭하고 가벼운 간식" },
  { category: "과자·간식", name: "건망고", desc: "설탕 덜 들어간 제품 위주" },

  // 소스 · 식재료
  { category: "소스·식재료", name: "친수(Chinsu) 칠리소스", desc: "베트남 국민 매콤 소스" },
  { category: "소스·식재료", name: "하오하오 / 비폰 쌀국수 컵라면", desc: "가볍게 먹기 좋은 현지 라면" },

  // 한시장 · 소품
  { category: "소품·기타", name: "라탄 백 / 소품", desc: "한시장 대표 기념품 (흥정 필수)" },
  { category: "소품·기타", name: "호랑이연고 / 베파텐(연고류)", desc: "약국·마트에서 많이 찾는 품목" }
];

const PHRASES = [
  // 식당
  { category: "식당", ko: "고수 빼주세요", vn: "Không bỏ rau mùi nhé", pron: "콩 버 자우 무이 녜" },
  { category: "식당", ko: "덜 맵게 해주세요", vn: "Làm ít cay thôi nhé", pron: "람 잇 까이 토이 녜" },
  { category: "식당", ko: "계산서 주세요", vn: "Cho tôi tính tiền", pron: "쩌 또이 띤 띠엔" },
  { category: "식당", ko: "카드 결제 되나요?", vn: "Có thanh toán bằng thẻ không?", pron: "꺼 탄 또안 방 테 콩?" },
  { category: "식당", ko: "4명 자리 있나요?", vn: "Có bàn cho 4 người không?", pron: "꺼 반 쩌 본 응으어이 콩?" },
  { category: "식당", ko: "물 주세요", vn: "Cho tôi xin nước lọc", pron: "쩌 또이 신 느억 록" },
  { category: "식당", ko: "맛있어요!", vn: "Ngon quá!", pron: "응온 꽈!" },

  // 카페
  { category: "카페", ko: "얼음 빼주세요", vn: "Không đá nhé", pron: "콩 다 녜" },
  { category: "카페", ko: "얼음 적게 주세요", vn: "Ít đá thôi nhé", pron: "잇 다 토이 녜" },
  { category: "카페", ko: "덜 달게 해주세요", vn: "Ít ngọt thôi nhé", pron: "잇 응옷 토이 녜" },
  { category: "카페", ko: "포장해 주세요", vn: "Cho tôi mang về", pron: "쩌 또이 망 베" },
  { category: "카페", ko: "와이파이 비밀번호가 뭔가요?", vn: "Mật khẩu Wi-Fi là gì ạ?", pron: "멋 커우 와이파이 라 지 아?" },

  // 택시/이동
  { category: "택시/이동", ko: "이 주소로 가주세요", vn: "Cho tôi đến địa chỉ này", pron: "쩌 또이 덴 디아 찌 나이" },
  { category: "택시/이동", ko: "천천히 가주세요", vn: "Làm ơn đi chậm thôi", pron: "람 언 디 점 토이" },
  { category: "택시/이동", ko: "여기서 내려주세요", vn: "Cho tôi xuống ở đây", pron: "쩌 또이 수옹 어 더이" },
  { category: "택시/이동", ko: "에어컨 좀 세게 틀어주세요", vn: "Bật điều hòa mạnh hơn giúp tôi", pron: "벗 디에우 호아 마인 헌 줍 또이" },
  { category: "택시/이동", ko: "트렁크 열어주세요", vn: "Mở cốp xe giúp tôi nhé", pron: "머 꼽 세 줍 또이 녜" },

  // 입국심사 (영어/베트남어 병기)
  { category: "입국심사", ko: "관광하러 왔습니다", vn: "Tôi đến du lịch (Tourism)", pron: "또이 덴 주 릭" },
  { category: "입국심사", ko: "가족 4명이 함께 왔습니다", vn: "Tôi đi cùng gia đình 4 người", pron: "또이 디 꿈 자 딘 본 응으어이" },
  { category: "입국심사", ko: "5일간 머무릅니다", vn: "Tôi ở lại 5 ngày (5 days)", pron: "또이 어 라이 남 응아이" },

  // 호텔 체크인 (소호 부티크 / 신라 모노그램)
  { category: "호텔 체크인", ko: "체크인하고 싶습니다", vn: "Cho tôi nhận phòng (Check-in)", pron: "쩌 또이 년 펑" },
  { category: "호텔 체크인", ko: "짐 좀 먼저 맡길 수 있나요?", vn: "Cho tôi gửi hành lý trước nhé", pron: "쩌 또이 그이 한 리 쯔억 네" },
  { category: "호텔 체크인", ko: "수건 추가해 주세요", vn: "Cho tôi thêm khăn tắm nhé", pron: "쩌 또이 템 칸 땀 네" },
  { category: "호텔 체크인", ko: "조식 시간과 장소가 어디인가요?", vn: "Ăn sáng ở đâu và mấy giờ?", pron: "안 상 어 더우 바 머이 저?" },
  { category: "호텔 체크인", ko: "레이트 체크아웃 되나요?", vn: "Có thể trả phòng muộn được không?", pron: "꺼 테 짜 펑 무온 드억 콩?" },

  // 마사지
  { category: "마사지", ko: "조금 살살 해주세요", vn: "Làm nhẹ tay thôi nhé", pron: "람 네 따이 토이 네" },
  { category: "마사지", ko: "조금 더 세게 해주세요", vn: "Làm mạnh tay hơn một chút nhé", pron: "람 만 따이 헌 못 쭛 네" },
  { category: "마사지", ko: "이 부위는 피해주세요 (아파요)", vn: "Tránh chỗ này ra nhé (đau)", pron: "짠 쪼 나이 자 네 (다우)" },
  { category: "마사지", ko: "어깨/허리 집중해서 해주세요", vn: "Tập trung vào vai và lưng nhé", pron: "떱 쭝 바오 바이 바 릉 네" },
  { category: "마사지", ko: "에어컨 조금 줄여주세요 (추워요)", vn: "Giảm điều hòa giúp tôi nhé (lạnh)", pron: "잠 디에우 호아 줍 또이 네 (란)" },

  // 기타
  { category: "기타", ko: "감사합니다", vn: "Cảm ơn", pron: "깜 언" },
  { category: "기타", ko: "얼마예요?", vn: "Bao nhiêu tiền ạ?", pron: "바오 니에우 띠엔 아?" },
  { category: "기타", ko: "화장실이 어디예요?", vn: "Nhà vệ sinh ở đâu ạ?", pron: "냐 베 신 어 더우 아?" },
  { category: "기타", ko: "짐 좀 맡길 수 있나요?", vn: "Tôi có thể gửi hành lý không?", pron: "또이 꺼 테 그이 하잉 리 콩?" },
  { category: "기타", ko: "조금 깎아주세요", vn: "Giảm giá một chút nhé", pron: "잠 자 못 쭛 녜" }
];

const QUICK_AMOUNTS = {
  VND_TO_KRW: [
    { label: "+10k", value: 10000 },
    { label: "+50k", value: 50000 },
    { label: "+100k", value: 100000 },
    { label: "+200k", value: 200000 },
    { label: "+500k", value: 500000 },
    { label: "+1M", value: 1000000 }
  ],
  KRW_TO_VND: [
    { label: "+1천", value: 1000 },
    { label: "+5천", value: 5000 },
    { label: "+1만", value: 10000 },
    { label: "+3만", value: 30000 },
    { label: "+5만", value: 50000 },
    { label: "+10만", value: 100000 }
  ]
};

const state = {
  scheduleItems: [],
  selectedDay: "all",
  selectedRestaurantCategory: "all",
  selectedShoppingCategory: "all",
  checkedShoppingNames: loadCheckedShopping(),
  selectedPhraseCategory: "all",
  direction: "VND_TO_KRW", // or "KRW_TO_VND"
  inputAmount: 0,
  ratePer100Vnd: loadSavedRate(),
  partySize: loadSavedPartySize(),
  toastTimer: null
};

/* ==================== STORAGE HELPERS ==================== */
function loadSavedRate() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.exchangeRate);
    const parsed = parseFloat(raw);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  } catch (_) {}
  return DEFAULT_RATE_PER_100_VND;
}

function loadSavedPartySize() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.partySize);
    const parsed = parseInt(raw, 10);
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 20) return parsed;
  } catch (_) {}
  return DEFAULT_PARTY_SIZE;
}

function loadCheckedShopping() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.shoppingChecked);
    const parsed = JSON.parse(raw || "[]");
    if (Array.isArray(parsed)) return new Set(parsed);
  } catch (_) {}
  return new Set();
}

function saveCheckedShopping() {
  safeStorageSet(
    STORAGE_KEYS.shoppingChecked,
    JSON.stringify(Array.from(state.checkedShoppingNames))
  );
}

function safeStorageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch (_) {
    return null;
  }
}

function safeStorageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (_) {}
}

/* ==================== CSV PARSING (RFC 4180) ==================== */
function parseCSV(csvText) {
  const text = String(csvText || "").replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (char === '"') {
        if (next === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field.trim());
      field = "";
    } else if (char === "\r" && next === "\n") {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = "";
      i += 1;
    } else if (char === "\n" || char === "\r") {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    rows.push(row);
  }

  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.toLowerCase());
  const items = [];

  for (let r = 1; r < rows.length; r += 1) {
    const cols = rows[r];
    if (!cols || cols.every((c) => !c)) continue;

    const record = {};
    headers.forEach((header, idx) => {
      record[header] = cols[idx] !== undefined ? cols[idx] : "";
    });

    items.push({
      day: String(record.day ?? "").trim(),
      time: formatTime(record.time ?? ""),
      title: record.title ?? "",
      category: record.category ?? "",
      memo: record.memo ?? "",
      map_url: (record.map_url ?? "").trim()
    });
  }

  return items;
}

function formatTime(rawTime) {
  const cleaned = String(rawTime || "").trim();
  const match = cleaned.match(/^(\d{1,2})\s*:\s*(\d{1,2})$/);
  if (!match) return cleaned;
  const hh = match[1].padStart(2, "0");
  const mm = match[2].padStart(2, "0");
  return `${hh}:${mm}`;
}

function formatTimestamp(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${month}/${day} ${hh}:${mm}`;
}

/* ==================== SCHEDULE DATA LOADING ==================== */
async function fetchCsvText(url) {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.text();
}

async function loadSchedule({ manualRefresh = false } = {}) {
  const refreshBtn = document.getElementById("btn-refresh");
  if (refreshBtn) refreshBtn.classList.add("is-loading");

  const remoteUrl = SHEET_CSV_URL.trim();
  const isOnline = navigator.onLine !== false;
  let sourceLabel = "기본 일정";
  let updatedAt = safeStorageGet(STORAGE_KEYS.scheduleUpdatedAt);
  let loadedItems = null;

  // 1순위: SHEET_CSV_URL이 설정되어 있고 온라인이면 원격 CSV fetch
  if (remoteUrl && isOnline) {
    try {
      const csvText = await fetchCsvText(remoteUrl);
      const parsed = parseCSV(csvText);
      if (parsed.length > 0) {
        loadedItems = parsed;
        updatedAt = new Date().toISOString();
        safeStorageSet(STORAGE_KEYS.scheduleCsv, csvText);
        safeStorageSet(STORAGE_KEYS.scheduleUpdatedAt, updatedAt);
        sourceLabel = "구글 시트 동기화";
        if (manualRefresh) showToast("최신 일정을 불러왔습니다");
      }
    } catch (_) {
      if (manualRefresh) showToast("원격 연결 실패 · 저장된 일정을 표시합니다");
    }
  }

  // 2순위: fetch 실패 또는 오프라인(또는 URL 미설정) 시 localStorage 마지막 데이터
  if (!loadedItems) {
    const cachedCsv = safeStorageGet(STORAGE_KEYS.scheduleCsv);
    if (cachedCsv) {
      const parsed = parseCSV(cachedCsv);
      if (parsed.length > 0) {
        loadedItems = parsed;
        sourceLabel = remoteUrl ? "오프라인 캐시" : "저장된 일정";
      }
    }
  }

  // 3순위: localStorage도 비어 있으면 로컬 schedule.csv
  if (!loadedItems) {
    try {
      const localCsv = await fetchCsvText(LOCAL_CSV_URL);
      const parsed = parseCSV(localCsv);
      loadedItems = parsed;
      updatedAt = new Date().toISOString();
      sourceLabel = "내장 일정";
      if (manualRefresh && !remoteUrl) {
        showToast("내장 일정을 새로고침했습니다");
      }
    } catch (_) {
      loadedItems = [];
      if (manualRefresh) showToast("일정을 불러오지 못했습니다");
    }
  } else if (manualRefresh && !remoteUrl) {
    // URL이 비어있을 때 수동 새로고침 시 로컬 schedule.csv 다시 반영
    try {
      const localCsv = await fetchCsvText(LOCAL_CSV_URL);
      const parsed = parseCSV(localCsv);
      if (parsed.length > 0) {
        loadedItems = parsed;
        updatedAt = new Date().toISOString();
        sourceLabel = "내장 일정";
        showToast("일정을 새로고침했습니다");
      }
    } catch (_) {
      showToast("저장된 일정을 표시합니다");
    }
  }

  state.scheduleItems = loadedItems;
  updateScheduleMeta(sourceLabel, updatedAt);
  renderTimeline();

  if (refreshBtn) refreshBtn.classList.remove("is-loading");
}

function updateScheduleMeta(sourceLabel, updatedAt) {
  const metaEl = document.getElementById("schedule-meta");
  if (!metaEl) return;
  const formatted = formatTimestamp(updatedAt);
  metaEl.textContent = formatted
    ? `${sourceLabel} · 업데이트 ${formatted}`
    : `${sourceLabel}`;
}

/* ==================== RENDER: TIMELINE ==================== */
function getCategoryClass(category) {
  switch (category) {
    case "이동":
      return "cat-move";
    case "숙소":
      return "cat-stay";
    case "관광":
      return "cat-tour";
    case "휴식":
      return "cat-rest";
    default:
      return "cat-default";
  }
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createTimelineCardHtml(item) {
  const badgeClass = getCategoryClass(item.category);
  const hasMap = Boolean(item.map_url);
  const mapBtnHtml = hasMap
    ? `<a class="map-btn" href="${escapeHtml(item.map_url)}" target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
        <span>구글 맵 열기</span>
      </a>`
    : "";

  return `
    <article class="timeline-card">
      <div class="timeline-card-top">
        <span class="time-badge">${escapeHtml(item.time)}</span>
        <span class="category-badge ${badgeClass}">${escapeHtml(item.category || "기타")}</span>
      </div>
      <h3 class="timeline-title">${escapeHtml(item.title)}</h3>
      ${item.memo ? `<p class="timeline-memo">${escapeHtml(item.memo)}</p>` : ""}
      ${mapBtnHtml}
    </article>
  `;
}

function renderTimeline() {
  const container = document.getElementById("timeline-list");
  if (!container) return;

  const filtered =
    state.selectedDay === "all"
      ? state.scheduleItems
      : state.scheduleItems.filter((item) => item.day === state.selectedDay);

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state">표시할 일정이 없습니다.</div>`;
    return;
  }

  // 날짜별로 그룹화하여 보기 쉽게 표시
  const grouped = new Map();
  filtered.forEach((item) => {
    const key = item.day || "etc";
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(item);
  });

  const html = Array.from(grouped.entries())
    .map(([dayKey, items]) => {
      const dayTitle = DAY_LABELS[dayKey] || `Day ${dayKey}`;
      const cardsHtml = items.map(createTimelineCardHtml).join("");
      return `
        <section class="day-group">
          <h2 class="day-group-header">
            <span class="day-group-dot" aria-hidden="true"></span>
            <span>${escapeHtml(dayTitle)}</span>
          </h2>
          ${cardsHtml}
        </section>
      `;
    })
    .join("");

  container.innerHTML = html;
}

/* ==================== CURRENCY & SPLIT ==================== */
function formatNumber(num) {
  return Math.round(num).toLocaleString("ko-KR");
}

function renderQuickButtons() {
  const container = document.getElementById("quick-buttons");
  if (!container) return;

  const buttons = QUICK_AMOUNTS[state.direction];
  container.innerHTML = buttons
    .map(
      (btn) =>
        `<button type="button" class="quick-btn" data-add="${btn.value}">${btn.label}</button>`
    )
    .join("");
}

function updateCurrencyUI() {
  const inputLabel = document.getElementById("input-currency-label");
  const inputUnit = document.getElementById("input-currency-unit");
  const outputLabel = document.getElementById("output-currency-label");
  const directionLabel = document.getElementById("direction-label");
  const amountInput = document.getElementById("amount-input");
  const totalValueEl = document.getElementById("total-result-value");
  const totalSubEl = document.getElementById("total-result-sub");
  const splitTitleEl = document.getElementById("split-title");
  const peopleCountEl = document.getElementById("people-count");
  const splitKrwEl = document.getElementById("split-result-krw");
  const splitVndEl = document.getElementById("split-result-vnd");
  const rateBadge = document.getElementById("rate-summary-badge");
  const rateInput = document.getElementById("rate-input");

  const ratePer1Vnd = state.ratePer100Vnd / 100;
  let totalKrw = 0;
  let totalVnd = 0;

  if (state.direction === "VND_TO_KRW") {
    totalVnd = state.inputAmount;
    totalKrw = totalVnd * ratePer1Vnd;
    inputLabel.textContent = "베트남 동 (VND) 입력";
    inputUnit.textContent = "₫";
    outputLabel.textContent = "한국 원화 (KRW) 환산";
    directionLabel.textContent = "VND → KRW";
    totalValueEl.textContent = `${formatNumber(totalKrw)}원`;
    totalSubEl.textContent = `${formatNumber(totalVnd)} VND`;
  } else {
    totalKrw = state.inputAmount;
    totalVnd = ratePer1Vnd > 0 ? totalKrw / ratePer1Vnd : 0;
    inputLabel.textContent = "한국 원화 (KRW) 입력";
    inputUnit.textContent = "₩";
    outputLabel.textContent = "베트남 동 (VND) 환산";
    directionLabel.textContent = "KRW → VND";
    totalValueEl.textContent = `${formatNumber(totalVnd)} VND`;
    totalSubEl.textContent = `${formatNumber(totalKrw)}원`;
  }

  if (document.activeElement !== amountInput) {
    amountInput.value = state.inputAmount > 0 ? formatNumber(state.inputAmount) : "";
  }

  const perPersonKrw = totalKrw / state.partySize;
  const perPersonVnd = totalVnd / state.partySize;

  splitTitleEl.textContent = `${state.partySize}명 N빵 (1인당 원화)`;
  peopleCountEl.textContent = `${state.partySize}명`;
  splitKrwEl.textContent = `${formatNumber(perPersonKrw)}원`;
  splitVndEl.textContent = `1인당 약 ${formatNumber(perPersonVnd)} VND`;

  rateBadge.textContent = `기준 환율: 100 VND = ${state.ratePer100Vnd} KRW`;
  if (document.activeElement !== rateInput) {
    rateInput.value = String(state.ratePer100Vnd);
  }
}

/* ==================== RESTAURANTS ==================== */
function renderRestaurants() {
  const container = document.getElementById("restaurant-list");
  if (!container) return;

  const filtered =
    state.selectedRestaurantCategory === "all"
      ? RESTAURANTS
      : RESTAURANTS.filter((r) => r.category === state.selectedRestaurantCategory);

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state">해당 카테고리의 맛집이 없습니다.</div>`;
    return;
  }

  container.innerHTML = filtered
    .map(
      (item) => `
      <div class="restaurant-item">
        <div class="restaurant-top">
          <strong class="restaurant-name">${escapeHtml(item.name)}</strong>
          ${item.area ? `<span class="restaurant-area">${escapeHtml(item.area)}</span>` : ""}
        </div>
        <div class="restaurant-menu">${escapeHtml(item.menu)}</div>
      </div>`
    )
    .join("");
}

/* ==================== SHOPPING LIST ==================== */
function renderShoppingList() {
  const container = document.getElementById("shopping-list");
  const countEl = document.getElementById("shopping-count");
  if (!container) return;

  const totalCount = SHOPPING_LIST.length;
  const checkedCount = SHOPPING_LIST.filter((item) =>
    state.checkedShoppingNames.has(item.name)
  ).length;
  if (countEl) {
    countEl.textContent = `${checkedCount}/${totalCount}`;
  }

  const filtered =
    state.selectedShoppingCategory === "all"
      ? SHOPPING_LIST
      : SHOPPING_LIST.filter((item) => item.category === state.selectedShoppingCategory);

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state">해당 카테고리의 품목이 없습니다.</div>`;
    return;
  }

  container.innerHTML = filtered
    .map((item) => {
      const checked = state.checkedShoppingNames.has(item.name);
      return `
      <label class="shopping-item${checked ? " is-checked" : ""}">
        <input
          type="checkbox"
          class="shopping-checkbox"
          data-name="${escapeHtml(item.name)}"
          ${checked ? "checked" : ""}
        />
        <span class="shopping-text">
          <strong class="shopping-name">${escapeHtml(item.name)}</strong>
          <span class="shopping-desc">${escapeHtml(item.desc)}</span>
        </span>
        <span class="shopping-cat-tag">${escapeHtml(item.category)}</span>
      </label>`;
    })
    .join("");
}

/* ==================== EMERGENCY CONTACTS ==================== */
function toTelHref(phone) {
  return `tel:${String(phone || "").replace(/[^\d+]/g, "")}`;
}

function renderEmergencyContacts() {
  const container = document.getElementById("emergency-body");
  if (!container) return;

  const consulates = EMERGENCY_CONTACTS.filter((c) => c.group === "consulate");
  const locals = EMERGENCY_CONTACTS.filter((c) => c.group === "local");
  const hospitals = EMERGENCY_CONTACTS.filter((c) => c.group === "hospital");
  const insurances = EMERGENCY_CONTACTS.filter((c) => c.group === "insurance");

  const consulateHtml = consulates
    .map(
      (c) => `
      <a class="emergency-item${c.urgent ? " is-urgent" : ""}" href="${toTelHref(c.phone)}">
        <span class="emergency-item-info">
          <strong>${escapeHtml(c.name)}</strong>
          <small>${escapeHtml(c.phone)}</small>
        </span>
        <span class="emergency-call-chip">${escapeHtml(c.badge || "전화")}</span>
      </a>`
    )
    .join("");

  const localHtml = locals
    .map(
      (c) => `
      <a class="emergency-short-btn" href="${toTelHref(c.phone)}">
        <span class="emergency-short-label">${escapeHtml(c.name)}</span>
        <strong>${escapeHtml(c.phone)}</strong>
      </a>`
    )
    .join("");

  const hospitalHtml = hospitals
    .map(
      (c) => `
      <div class="emergency-hospital-card">
        <div class="emergency-item-info">
          <strong>${escapeHtml(c.name)}</strong>
          ${c.note ? `<span class="emergency-note">${escapeHtml(c.note)}</span>` : ""}
          <small>${escapeHtml(c.phone)}</small>
        </div>
        <div class="emergency-actions">
          <a class="emergency-action-btn is-call" href="${toTelHref(c.phone)}">전화 걸기</a>
          ${
            c.mapUrl
              ? `<a class="emergency-action-btn is-map" href="${escapeHtml(c.mapUrl)}" target="_blank" rel="noopener noreferrer">구글 맵</a>`
              : ""
          }
        </div>
      </div>`
    )
    .join("");

  const insuranceHtml = insurances
    .map((c) => {
      const hasPhone = Boolean((c.phone || "").trim());
      if (hasPhone) {
        return `
          <a class="emergency-item" href="${toTelHref(c.phone)}">
            <span class="emergency-item-info">
              <strong>${escapeHtml(c.name)}</strong>
              <small>${escapeHtml(c.phone)}</small>
            </span>
            <span class="emergency-call-chip">전화</span>
          </a>`;
      }
      return `
        <div class="emergency-item is-placeholder">
          <span class="emergency-item-info">
            <strong>${escapeHtml(c.name)}</strong>
            <span class="emergency-note">${escapeHtml(c.note || "번호 미입력")}</span>
          </span>
          <span class="emergency-placeholder-chip">미입력</span>
        </div>`;
    })
    .join("");

  container.innerHTML = `
    <div class="emergency-list">${consulateHtml}</div>
    <div class="emergency-short-grid">${localHtml}</div>
    <div class="emergency-group-label">다낭 대표 병원 (외국인 진료/통역)</div>
    <div class="emergency-list">${hospitalHtml}</div>
    <div class="emergency-group-label">여행자보험</div>
    <div class="emergency-list">${insuranceHtml}</div>
  `;
}

/* ==================== PHRASE CARDS & MODAL ==================== */
function renderPhrases() {
  const container = document.getElementById("phrase-list");
  if (!container) return;

  const filtered =
    state.selectedPhraseCategory === "all"
      ? PHRASES
      : PHRASES.filter((p) => p.category === state.selectedPhraseCategory);

  container.innerHTML = filtered
    .map(
      (phrase, idx) => `
      <button type="button" class="phrase-card" data-phrase-idx="${idx}">
        <div class="phrase-card-top">
          <span class="phrase-ko">${escapeHtml(phrase.ko)}</span>
          <span class="phrase-cat-tag">${escapeHtml(phrase.category)}</span>
        </div>
        <div class="phrase-vn">${escapeHtml(phrase.vn)}</div>
        <div class="phrase-pron">[${escapeHtml(phrase.pron)}]</div>
      </button>
    `
    )
    .join("");

  container.querySelectorAll(".phrase-card").forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      openPhraseModal(filtered[idx]);
    });
  });
}

function openPhraseModal(phrase) {
  const modal = document.getElementById("phrase-modal");
  const vnText = document.getElementById("modal-vn-text");
  const koHint = document.getElementById("modal-ko-hint");
  if (!modal || !vnText || !koHint) return;

  vnText.textContent = phrase.vn;
  koHint.textContent = phrase.ko;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closePhraseModal() {
  const modal = document.getElementById("phrase-modal");
  if (!modal) return;
  modal.hidden = true;
  document.body.style.overflow = "";
}

/* ==================== CLIPBOARD & TOAST ==================== */
async function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      // Fallback below
    }
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch (_) {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  if (state.toastTimer) clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2200);
}

/* ==================== EVENT BINDINGS ==================== */
function bindEvents() {
  // 하단 탭 전환
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.tab;
      document.querySelectorAll(".nav-btn").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        if (active) b.setAttribute("aria-current", "page");
        else b.removeAttribute("aria-current");
      });
      document.querySelectorAll(".tab-panel").forEach((panel) => {
        panel.classList.toggle("is-active", panel.id === targetId);
      });
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  });

  // 일정 새로고침
  document.getElementById("btn-refresh")?.addEventListener("click", () => {
    loadSchedule({ manualRefresh: true });
  });

  // 숙소 주소 복사 버튼
  document.querySelectorAll(".hotel-copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const address = btn.dataset.copy || "";
      const label = btn.dataset.label || "주소";
      const ok = await copyToClipboard(address);
      showToast(ok ? `복사됨 · ${label}` : "복사에 실패했습니다");
    });
  });

  // 날짜 필터
  document.getElementById("day-filter-bar")?.addEventListener("click", (e) => {
    const pill = e.target.closest(".filter-pill");
    if (!pill) return;
    state.selectedDay = pill.dataset.day || "all";
    document.querySelectorAll("#day-filter-bar .filter-pill").forEach((el) => {
      const active = el === pill;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-selected", String(active));
    });
    renderTimeline();
  });

  // 환율 방향 전환
  document.getElementById("btn-swap-direction")?.addEventListener("click", () => {
    state.direction = state.direction === "VND_TO_KRW" ? "KRW_TO_VND" : "VND_TO_KRW";
    state.inputAmount = 0;
    renderQuickButtons();
    updateCurrencyUI();
  });

  // 금액 직접 입력
  const amountInput = document.getElementById("amount-input");
  amountInput?.addEventListener("input", (e) => {
    const digitsOnly = e.target.value.replace(/[^\d]/g, "");
    const num = digitsOnly ? parseInt(digitsOnly, 10) : 0;
    state.inputAmount = Number.isFinite(num) ? num : 0;
    e.target.value = state.inputAmount > 0 ? formatNumber(state.inputAmount) : "";
    updateCurrencyUI();
  });

  // 금액 초기화 (C)
  document.getElementById("btn-clear-amount")?.addEventListener("click", () => {
    state.inputAmount = 0;
    if (amountInput) amountInput.value = "";
    updateCurrencyUI();
  });

  // 퀵버튼 클릭 (누적 합산)
  document.getElementById("quick-buttons")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".quick-btn");
    if (!btn) return;
    const addValue = parseInt(btn.dataset.add, 10);
    if (Number.isFinite(addValue)) {
      state.inputAmount += addValue;
      updateCurrencyUI();
    }
  });

  // N빵 인원수 조절
  document.getElementById("btn-people-minus")?.addEventListener("click", () => {
    if (state.partySize > 1) {
      state.partySize -= 1;
      safeStorageSet(STORAGE_KEYS.partySize, String(state.partySize));
      updateCurrencyUI();
    }
  });

  document.getElementById("btn-people-plus")?.addEventListener("click", () => {
    if (state.partySize < 20) {
      state.partySize += 1;
      safeStorageSet(STORAGE_KEYS.partySize, String(state.partySize));
      updateCurrencyUI();
    }
  });

  // 기준 환율 저장
  document.getElementById("btn-save-rate")?.addEventListener("click", () => {
    const rateInput = document.getElementById("rate-input");
    const parsed = parseFloat(rateInput?.value || "");
    if (!Number.isFinite(parsed) || parsed <= 0) {
      showToast("올바른 환율을 입력해 주세요");
      return;
    }
    state.ratePer100Vnd = Math.round(parsed * 100) / 100;
    safeStorageSet(STORAGE_KEYS.exchangeRate, String(state.ratePer100Vnd));
    updateCurrencyUI();
    showToast(`환율 저장됨 (100 VND = ${state.ratePer100Vnd} KRW)`);
  });

  // 기준 환율 기본값 복원
  document.getElementById("btn-reset-rate")?.addEventListener("click", () => {
    state.ratePer100Vnd = DEFAULT_RATE_PER_100_VND;
    safeStorageSet(STORAGE_KEYS.exchangeRate, String(state.ratePer100Vnd));
    updateCurrencyUI();
    showToast(`기본 환율(${DEFAULT_RATE_PER_100_VND})로 복원됨`);
  });

  // 맛집 카테고리 필터
  document.getElementById("restaurant-filter-bar")?.addEventListener("click", (e) => {
    const pill = e.target.closest(".filter-pill");
    if (!pill) return;
    state.selectedRestaurantCategory = pill.dataset.category || "all";
    document.querySelectorAll("#restaurant-filter-bar .filter-pill").forEach((el) => {
      const active = el === pill;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-selected", String(active));
    });
    renderRestaurants();
  });

  // 쇼핑 카테고리 필터
  document.getElementById("shopping-filter-bar")?.addEventListener("click", (e) => {
    const pill = e.target.closest(".filter-pill");
    if (!pill) return;
    state.selectedShoppingCategory = pill.dataset.category || "all";
    document.querySelectorAll("#shopping-filter-bar .filter-pill").forEach((el) => {
      const active = el === pill;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-selected", String(active));
    });
    renderShoppingList();
  });

  // 쇼핑 체크박스 토글 (localStorage 저장)
  document.getElementById("shopping-list")?.addEventListener("change", (e) => {
    const checkbox = e.target.closest(".shopping-checkbox");
    if (!checkbox) return;
    const itemName = checkbox.dataset.name;
    if (!itemName) return;
    if (checkbox.checked) {
      state.checkedShoppingNames.add(itemName);
    } else {
      state.checkedShoppingNames.delete(itemName);
    }
    saveCheckedShopping();
    renderShoppingList();
  });

  // 회화 카테고리 필터
  document.getElementById("phrase-filter-bar")?.addEventListener("click", (e) => {
    const pill = e.target.closest(".filter-pill");
    if (!pill) return;
    state.selectedPhraseCategory = pill.dataset.category || "all";
    document.querySelectorAll("#phrase-filter-bar .filter-pill").forEach((el) => {
      const active = el === pill;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-selected", String(active));
    });
    renderPhrases();
  });

  // 회화 전체 화면 모달 닫기
  document.getElementById("btn-close-modal")?.addEventListener("click", closePhraseModal);
  document.getElementById("phrase-modal")?.addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closePhraseModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePhraseModal();
  });
}

/* ==================== SERVICE WORKER ==================== */
function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").catch(() => {});
    });
  }
}

/* ==================== INIT ==================== */
function init() {
  bindEvents();
  renderQuickButtons();
  updateCurrencyUI();
  renderRestaurants();
  renderShoppingList();
  renderEmergencyContacts();
  renderPhrases();
  loadSchedule();
  registerServiceWorker();
}

document.addEventListener("DOMContentLoaded", init);
