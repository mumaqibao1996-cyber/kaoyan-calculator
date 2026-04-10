/* ═══════════════════════════════════════
   要不要考研计算器 · script.js
═══════════════════════════════════════ */

// ── 题目配置 ──────────────────────────────
const QUESTIONS = [
  { name:'A1', dim:'A', reverse:false },
  { name:'A2', dim:'A', reverse:false },
  { name:'A3', dim:'A', reverse:false },
  { name:'B1', dim:'B', reverse:false },
  { name:'B2', dim:'B', reverse:true  },  // 反向：有就业方向说明不需要考研
  { name:'B3', dim:'B', reverse:false },
  { name:'C1', dim:'C', reverse:false },
  { name:'C2', dim:'C', reverse:false },
  { name:'C3', dim:'C', reverse:true  },  // 反向：容易动摇是负分
  { name:'D1', dim:'D', reverse:false },
  { name:'D2', dim:'D', reverse:false },
  { name:'D3', dim:'D', reverse:false },
  { name:'E1', dim:'E', reverse:true  },  // 反向：有好offer说明不那么需要考研
  { name:'E2', dim:'E', reverse:true  },  // 反向：出国可行说明不那么需要考研
  { name:'E3', dim:'E', reverse:false },
  { name:'F1', dim:'F', reverse:false },
  { name:'F2', dim:'F', reverse:false },
  { name:'F3', dim:'F', reverse:false },
];

// ── 维度元数据 ──────────────────────────────
const DIMS = {
  A: { label:'学术动力', weight:0.18 },
  B: { label:'职业规划', weight:0.22 },
  C: { label:'心理准备', weight:0.17 },
  D: { label:'现实条件', weight:0.18 },
  E: { label:'替代方案', weight:0.12 },
  F: { label:'考研动机', weight:0.13 },
};

// ── 结论配置 ──────────────────────────────
const VERDICTS = [
  { min:80, cls:'level-strong',  title:'强烈建议考研',  sub:'综合评估显示，你具备良好的考研条件与动力。现在是启动备考计划的最佳时机，系统规划、稳步推进。' },
  { min:65, cls:'level-consider',title:'建议考研',      sub:'整体条件支持考研，但部分维度有改善空间。建议针对薄弱环节补强后，全力投入备考。' },
  { min:50, cls:'level-consider',title:'审慎评估',      sub:'考研与否各有利弊，建议深度思考目标与代价。可以先制定一个「试水」计划，边备考边评估。' },
  { min:35, cls:'level-caution', title:'建议慎重考虑',  sub:'当前条件对考研较为不利。建议优先探索其他路径，或改善现实条件后再做决定。' },
  { min:0,  cls:'level-no',      title:'暂不建议考研',  sub:'从你的情况来看，考研可能并非当前最优解。建议先明确目标，探索工作或其他成长路径。' },
];

// ── 维度建议库 ──────────────────────────────
const DIM_ADVICE = {
  A: {
    high: { icon:'📚', title:'学术热情是你的核心优势', body:'你的求知欲和研究兴趣是考研最强大的驱动力，这种内驱力会帮助你度过最艰难的备考阶段。' },
    low:  { icon:'🔍', title:'先确认你的学术热情', body:'建议用 2–4 周深入一个感兴趣的领域（读论文、做项目），感受是否能持续投入。若热情不足，备考很难坚持。' },
  },
  B: {
    high: { icon:'🎯', title:'职业路径高度依赖学历', body:'你的目标岗位或行业对学历有明确要求，考研是实现职业目标的关键一步，值得全力以赴。' },
    low:  { icon:'💼', title:'先评估学历的实际价值', body:'建议调研目标岗位的招聘要求，访谈 3–5 名从业者，确认研究生学历能带来的实际提升，再做决策。' },
  },
  C: {
    high: { icon:'🧠', title:'心理韧性是你的备考保障', body:'强大的抗压能力和情绪管理，能让你在高强度备考中保持稳定输出。这是很多人欠缺的能力。' },
    low:  { icon:'🌱', title:'建议先强化心理建设', body:'可以先尝试 1–2 个月的小目标挑战（如打卡学习），验证自己能否承受持续压力。必要时寻求专业支持。' },
  },
  D: {
    high: { icon:'✅', title:'现实条件充分支撑备考', body:'经济基础、时间储备和学业基础都具备，外部条件已为你创造了良好的备考环境，要善加利用。' },
    low:  { icon:'⚡', title:'现实条件需要提前规划', body:'建议明确 3 个问题：①备考期间经济如何保障？②时间是否充裕？③基础薄弱如何补课？逐项落实解决方案。' },
  },
  E: {
    high: { icon:'🔄', title:'替代方案有限，考研是优先选项', body:'工作机会和出国路径受限，考研相对是性价比最高的选择，可以重点规划并全力备考。' },
    low:  { icon:'🌍', title:'你有多元路径可以选择', body:'你拥有不错的工作或出国机会。建议用"5年后的自己"视角分析：哪条路径让你更接近真正想要的生活？' },
  },
  F: {
    high: { icon:'💡', title:'动机清晰，考研目标明确', body:'你清楚自己为什么考研，这种清晰感会在备考最困难时给予你持续的能量和方向感。' },
    low:  { icon:'🧭', title:'先想清楚为什么考研', body:'动机不清是最大风险。建议回答：「如果研究生只比本科多挣 2000 元，我还会考吗？」用这个问题过滤你的真实动机。' },
  },
};

// ── 考研动机类型 ──────────────────────────────
function getMotiveTypes(scores) {
  const types = [];
  const f = scores.F / 15 * 5; // 归一化到0-5均值
  const f1 = getScore('F1');
  const f2 = getScore('F2');
  const f3 = getScore('F3');

  if (f1 >= 4) types.push('学术驱动型');
  if (f2 >= 4) types.push('就业筹码型');
  if (f3 >= 4) types.push('专业热爱型');
  if (types.length === 0) types.push('动机待明确');
  return types;
}

// ── 状态管理 ──────────────────────────────
const answers = {};

function getScore(name) {
  return answers[name] || 0;
}

function calcDimScore(dim) {
  const qs = QUESTIONS.filter(q => q.dim === dim);
  let total = 0;
  qs.forEach(q => {
    let v = getScore(q.name);
    if (q.reverse) v = 6 - v;
    total += v;
  });
  return total; // max 15
}

function calcTotalScore() {
  let weighted = 0;
  Object.entries(DIMS).forEach(([dim, meta]) => {
    const raw = calcDimScore(dim); // 0–15
    const pct = raw / 15;          // 0–1
    weighted += pct * meta.weight * 100;
  });
  return Math.round(weighted);
}

// ── UI 交互 ──────────────────────────────
document.addEventListener('DOMContentLoaded', () => {

  // 选项点击
  document.querySelectorAll('.options').forEach(group => {
    group.querySelectorAll('.opt').forEach(btn => {
      btn.addEventListener('click', () => {
        // 高亮选中
        group.querySelectorAll('.opt').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');

        // 记录答案
        const name = group.dataset.name;
        answers[name] = parseInt(btn.dataset.val);

        // 卡片标记已回答
        const card = group.closest('.question-card');
        if (card) card.classList.add('answered');

        updateProgress();
      });
    });
  });

  // 进度条更新
  function updateProgress() {
    const total = QUESTIONS.length;
    const done = QUESTIONS.filter(q => answers[q.name]).length;
    const pct = Math.round(done / total * 100);
    document.getElementById('progressBar').style.setProperty('--progress', pct + '%');
    document.getElementById('progressText').textContent = `${done} / ${total} 已完成`;
    document.getElementById('submitBtn').disabled = done < total;
    if (done < total) {
      document.querySelector('.submit-note').textContent = `还有 ${total - done} 题未完成`;
    } else {
      document.querySelector('.submit-note').textContent = '全部完成！点击生成报告';
    }
  }

  // 表单提交
  document.getElementById('kaoyanForm').addEventListener('submit', e => {
    e.preventDefault();
    renderResult();
  });

  // 重新作答
  document.getElementById('retryBtn').addEventListener('click', () => {
    // 重置答案
    Object.keys(answers).forEach(k => delete answers[k]);

    // 清除选中状态
    document.querySelectorAll('.opt').forEach(b => b.classList.remove('selected'));
    document.querySelectorAll('.question-card').forEach(c => c.classList.remove('answered'));

    // 切换页面
    document.getElementById('resultPage').classList.add('hidden');
    document.getElementById('formWrap').style.display = '';

    updateProgress();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  updateProgress();
});

// ── 渲染结果 ──────────────────────────────
let chartInstance = null;

function renderResult() {
  // 隐藏表单，显示结果
  document.getElementById('formWrap').style.display = 'none';
  const resultPage = document.getElementById('resultPage');
  resultPage.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });

  const total = calcTotalScore();
  const dimScores = {};
  Object.keys(DIMS).forEach(dim => {
    dimScores[dim] = calcDimScore(dim);
  });

  // ── 结论 ──
  const verdict = VERDICTS.find(v => total >= v.min);
  const banner = document.getElementById('verdictBanner');
  banner.className = `verdict-banner ${verdict.cls}`;
  document.getElementById('verdictScore').textContent = total;
  document.getElementById('verdictTitle').textContent = verdict.title;
  document.getElementById('verdictSub').textContent = verdict.sub;

  // ── 动机标签 ──
  const motiveContainer = document.getElementById('verdictMotive');
  const f1 = getScore('F1'), f2 = getScore('F2'), f3 = getScore('F3');
  const motiveTypes = [];
  if (f1 >= 4) motiveTypes.push('学术驱动型');
  if (f2 >= 4) motiveTypes.push('就业筹码型');
  if (f3 >= 4) motiveTypes.push('专业热爱型');
  if (motiveTypes.length === 0) motiveTypes.push('动机待明确，建议先思考');
  motiveContainer.innerHTML = motiveTypes.map(t =>
    `<span class="motive-tag">${t}</span>`
  ).join('');

  // ── 雷达图 ──
  if (chartInstance) chartInstance.destroy();
  const ctx = document.getElementById('radarChart').getContext('2d');
  const labels = Object.values(DIMS).map(d => d.label);
  const data = Object.keys(DIMS).map(dim => dimScores[dim]);

  chartInstance = new Chart(ctx, {
    type: 'radar',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: 'rgba(255,229,0,0.15)',
        borderColor: '#FFE500',
        borderWidth: 2,
        pointBackgroundColor: '#FFE500',
        pointRadius: 4,
      }]
    },
    options: {
      responsive: true,
      scales: {
        r: {
          min: 0,
          max: 15,
          ticks: {
            stepSize: 5,
            color: '#888',
            font: { size: 10 },
            backdropColor: 'transparent',
          },
          grid: { color: 'rgba(17,17,17,0.1)' },
          angleLines: { color: 'rgba(17,17,17,0.1)' },
          pointLabels: {
            color: '#111',
            font: { size: 12, family: "'Noto Sans SC'" },
          }
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => `${ctx.label}: ${ctx.raw} / 15`
          }
        }
      }
    }
  });

  // ── 维度详解 ──
  const dimsDetail = document.getElementById('dimsDetail');
  dimsDetail.innerHTML = '<h3 class="section-label">维度详解</h3>';

  Object.entries(DIMS).forEach(([dim, meta]) => {
    const score = dimScores[dim];
    const pct = Math.round(score / 15 * 100);
    const item = document.createElement('div');
    item.className = 'dim-detail-item';
    item.innerHTML = `
      <div class="dim-detail-tag">${dim}</div>
      <div class="dim-detail-info">
        <div class="dim-detail-name">${meta.label}</div>
        <div class="dim-detail-bar">
          <div class="dim-detail-fill" style="width:${pct}%"></div>
        </div>
      </div>
      <div class="dim-detail-score">${score}<span style="font-size:0.75rem;color:#888">/15</span></div>
    `;
    dimsDetail.appendChild(item);
  });

  // ── 个性化建议 ──
  // 找出最弱的 3 个维度
  const sorted = Object.entries(dimScores)
    .map(([dim, score]) => ({ dim, score, pct: score / 15 }))
    .sort((a, b) => a.pct - b.pct);

  const adviceList = document.getElementById('adviceList');
  adviceList.innerHTML = '';

  // 取最弱3个给出建议，最强1个给出鼓励
  const weak = sorted.slice(0, 3);
  const strong = sorted[sorted.length - 1];

  // 强项鼓励
  const strongAdvice = DIM_ADVICE[strong.dim].high;
  addAdvice(adviceList, strongAdvice.icon, strongAdvice.title, strongAdvice.body);

  // 弱项建议（最多2个最弱）
  weak.slice(0, 2).forEach(({ dim }) => {
    const adv = DIM_ADVICE[dim].low;
    addAdvice(adviceList, adv.icon, adv.title, adv.body);
  });

  // 动机提示
  if (f1 < 3 && f2 < 3 && f3 < 3) {
    addAdvice(adviceList, '🧭', '先搞清楚为什么要考研',
      '动机不清晰是备考最大的风险。建议花 1 周时间写下你的「10 年愿景」，再回头问：考研是否在这条路上必不可少？');
  }

  // 总结建议（根据分数段）
  if (total >= 80) {
    addAdvice(adviceList, '🚀', '建议立即制定备考计划',
      '条件已经成熟，不要再犹豫。建议本周内确定目标院校/专业，制定 6–12 个月的备考时间表，立即开始。');
  } else if (total >= 65) {
    addAdvice(adviceList, '📋', '制定计划，同步补强弱项',
      '建议边备考边补强薄弱维度。可以设定一个 3 个月的试验期，用实际备考效果来验证你的判断。');
  } else if (total >= 50) {
    addAdvice(adviceList, '⚖️', '深度对比考研与不考研两条路',
      '建议用表格列出两条路径的 5 年预期，包括薪资、工作内容、生活质量、成长空间，做出更理性的对比。');
  } else {
    addAdvice(adviceList, '🔄', '优先探索其他路径',
      '考研并不是唯一的出路。建议先用 3–6 个月探索工作市场或其他机会，同时持续提升专业能力。');
  }
}

function addAdvice(container, icon, title, body) {
  const item = document.createElement('div');
  item.className = 'advice-item';
  item.innerHTML = `
    <div class="advice-icon">${icon}</div>
    <div class="advice-content">
      <div class="advice-title">${title}</div>
      <div class="advice-body">${body}</div>
    </div>
  `;
  container.appendChild(item);
}
