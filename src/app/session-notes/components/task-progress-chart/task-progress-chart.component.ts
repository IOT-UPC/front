import { Component, Input, OnInit, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { NgApexchartsModule } from 'ng-apexcharts';
import { TaskService } from '../../services/task.service';
import { Task } from '../../model/task.entity';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexTitleSubtitle,
  ApexYAxis,
  ApexLegend,
  ApexDataLabels,
  ApexPlotOptions,
  ChartComponent
} from 'ng-apexcharts';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  title: ApexTitleSubtitle;
  legend: ApexLegend;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
};

@Component({
  selector: 'app-task-progress-chart',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatSelectModule,
    MatFormFieldModule,
    FormsModule,
    NgApexchartsModule
  ],
  templateUrl: './task-progress-chart.component.html',
  styleUrls: ['./task-progress-chart.component.css']
})
export class TaskProgressChartComponent implements OnInit, OnChanges {
  @Input() patientId!: number;
  @ViewChild("chart") chart!: ChartComponent;
  
  public chartOptions: ChartOptions;
  tasks: Task[] = [];
  weeks: { label: string, start: Date, end: Date }[] = [];
  selectedWeekIndex: number = 0;

  constructor(private taskService: TaskService) {
    this.chartOptions = {
      series: [],
      chart: {
        type: 'bar',
        height: 350,
        stacked: true
      },
      title: {
        text: 'Weekly Task Progress',
        align: 'center'
      },
      xaxis: {
        categories: []
      },
      yaxis: {
        title: {
          text: 'Number of Tasks'
        }
      },
      legend: {
        position: 'top'
      },
      dataLabels: {
        enabled: false
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '55%'
        }
      }
    };
  }

  ngOnInit(): void {
    this.generateWeeks();
    this.loadTasks();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['patientId'] && !changes['patientId'].firstChange) {
      this.loadTasks();
    }
  }

  generateWeeks(): void {
    this.weeks = [];
    const today = new Date();
    
    // Generate last 8 weeks
    for (let i = 7; i >= 0; i--) {
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - (i * 7) - today.getDay());
      weekStart.setHours(0, 0, 0, 0);
      
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);
      
      this.weeks.push({
        label: `Week ${this.weeks.length + 1}: ${this.formatDate(weekStart)} - ${this.formatDate(weekEnd)}`,
        start: weekStart,
        end: weekEnd
      });
    }
    
    this.selectedWeekIndex = this.weeks.length - 1; // Select current week by default
  }

  formatDate(date: Date): string {
    const month = date.toLocaleString('default', { month: 'short' });
    const day = date.getDate();
    return `${month} ${day}`;
  }

  loadTasks(): void {
    const token = localStorage.getItem('authToken') || '';
    this.taskService.getTasksByPatientId(this.patientId, token).subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.updateChart();
      },
      error: (error) => {
        console.error('Error loading tasks:', error);
      }
    });
  }

  onWeekChange(): void {
    this.updateChart();
  }

  updateChart(): void {
    const selectedWeek = this.weeks[this.selectedWeekIndex];
    
    // Filter tasks for selected week
    const weekTasks = this.tasks.filter(task => {
      const taskDate = new Date(task.createdAt);
      return taskDate >= selectedWeek.start && taskDate <= selectedWeek.end;
    });

    // Group tasks by day
    const daysData: { [key: string]: { completed: number, incomplete: number } } = {};
    
    for (let d = new Date(selectedWeek.start); d <= selectedWeek.end; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      daysData[dateStr] = { completed: 0, incomplete: 0 };
    }

    weekTasks.forEach(task => {
      const taskDate = new Date(task.createdAt);
      const dateStr = taskDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      if (daysData[dateStr]) {
        if (task.status === 1) {
          daysData[dateStr].completed++;
        } else {
          daysData[dateStr].incomplete++;
        }
      }
    });

    const categories = Object.keys(daysData);
    const completedData = categories.map(day => daysData[day].completed);
    const incompleteData = categories.map(day => daysData[day].incomplete);

    this.chartOptions = {
      ...this.chartOptions,
      series: [
        {
          name: 'Completed Tasks',
          data: completedData,
          color: '#4caf50'
        },
        {
          name: 'Incomplete Tasks',
          data: incompleteData,
          color: '#ff9800'
        }
      ],
      xaxis: {
        categories: categories
      }
    };
  }
}

