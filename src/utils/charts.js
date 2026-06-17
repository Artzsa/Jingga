// === JINGGA CHART.JS WRAPPERS ===
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

const FONT = "'Inter', sans-serif";
const GRID_COLOR = 'rgba(250,245,240,0.05)';
const TEXT_COLOR = '#c4b5a5';

export function createTrendChart(canvas, labels, data, zonaColors) {
  return new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'JWI Score',
        data,
        borderColor: '#fb923c',
        backgroundColor: 'rgba(249,115,22,0.08)',
        borderWidth: 2.5,
        pointRadius: data.map((_, i) => i === data.length - 1 ? 6 : 3),
        pointBackgroundColor: zonaColors || '#fb923c',
        pointBorderColor: 'transparent',
        fill: true,
        tension: 0.4,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#231f1b',
          titleFont: { family: FONT, size: 12 },
          bodyFont: { family: FONT, size: 13 },
          borderColor: 'rgba(250,245,240,0.1)',
          borderWidth: 1,
          cornerRadius: 10,
          displayColors: false,
          callbacks: {
            label: (ctx) => `JWI: ${ctx.parsed.y}`
          }
        }
      },
      scales: {
        y: {
          min: 0, max: 100,
          grid: { color: GRID_COLOR },
          ticks: { color: TEXT_COLOR, font: { family: FONT, size: 11 }, stepSize: 25 }
        },
        x: {
          grid: { display: false },
          ticks: { color: TEXT_COLOR, font: { family: FONT, size: 10 }, maxRotation: 0 }
        }
      },
      interaction: { intersect: false, mode: 'index' }
    }
  });
}

export function createRadarChart(canvas, current, previous) {
  const labels = ['😊 Perasaan', '⚡ Energi', '🦁 Kendali', '🧠 Pola Pikir', '🤝 Koneksi'];
  const datasets = [{
    label: 'Hari Ini',
    data: current,
    backgroundColor: 'rgba(249,115,22,0.2)',
    borderColor: '#fb923c',
    borderWidth: 2,
    pointBackgroundColor: '#fb923c',
    pointRadius: 4,
  }];
  if (previous) {
    datasets.push({
      label: 'Sebelumnya',
      data: previous,
      backgroundColor: 'rgba(196,181,165,0.1)',
      borderColor: '#8a7a6a',
      borderWidth: 1.5,
      borderDash: [4, 4],
      pointBackgroundColor: '#8a7a6a',
      pointRadius: 3,
    });
  }
  return new Chart(canvas, {
    type: 'radar',
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: !!previous,
          labels: { color: TEXT_COLOR, font: { family: FONT, size: 11 }, boxWidth: 12 }
        }
      },
      scales: {
        r: {
          min: 0, max: 100,
          ticks: { display: false, stepSize: 25 },
          grid: { color: 'rgba(250,245,240,0.06)' },
          angleLines: { color: 'rgba(250,245,240,0.06)' },
          pointLabels: { color: TEXT_COLOR, font: { family: FONT, size: 11 } }
        }
      }
    }
  });
}

export function createValenceChart(canvas, labels, data) {
  return new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: data.map(v =>
          v > 0.3 ? 'rgba(34,197,94,0.6)' :
          v > -0.1 ? 'rgba(234,179,8,0.6)' :
          v > -0.5 ? 'rgba(249,115,22,0.6)' :
          'rgba(239,68,68,0.6)'
        ),
        borderRadius: 4,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: {
          min: -1, max: 1,
          grid: { color: GRID_COLOR },
          ticks: { color: TEXT_COLOR, font: { family: FONT, size: 10 } }
        },
        x: {
          grid: { display: false },
          ticks: { color: TEXT_COLOR, font: { family: FONT, size: 10 }, maxRotation: 0 }
        }
      }
    }
  });
}

export function destroyChart(chart) {
  if (chart) chart.destroy();
}
