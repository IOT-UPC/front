
import { Chart } from 'chart.js';
export class StatsComponent {
  renderChart() {
    new Chart('demographics', { type: 'bar', data: { labels: ['Adults', 'Children'], datasets: [] } });
  }
}

