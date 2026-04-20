import { Component, Input, OnInit, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { NgApexchartsModule } from 'ng-apexcharts';
import { BiologicalFunctionsService } from '../../../patientEntrys/services/biological-functions.service';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexTitleSubtitle,
  ApexYAxis,
  ApexLegend,
  ApexDataLabels,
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
};

@Component({
  selector: 'app-biological-weekly-chart',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatSelectModule,
    MatFormFieldModule,
    FormsModule,
    NgApexchartsModule
  ],
  templateUrl: './biological-weekly-chart.component.html',
  styleUrls: ['./biological-weekly-chart.component.css']
})
export class BiologicalWeeklyChartComponent implements OnInit, OnChanges {
  @Input() patientId!: number;
  @ViewChild("chart") chart!: ChartComponent;
  
  public chartOptions: ChartOptions;
  biologicalData: any[] = [];
  weeks: { label: string, start: Date, end: Date }[] = [];
  selectedWeekIndex: number = 0;

  constructor(private biologicalService: BiologicalFunctionsService) {
    this.chartOptions = {
      series: [],
      chart: {
        type: 'line',
        height: 350,
        zoom: {
          enabled: false
        }
      },
      title: {
        text: 'Weekly Biological Functions',
        align: 'center'
      },
      xaxis: {
        categories: []
      },
      yaxis: {
        min: 0,
        max: 10,
        title: {
          text: 'Level (0-10)'
        }
      },
      legend: {
        position: 'top'
      },
      dataLabels: {
        enabled: false
      }
    };
  }

  ngOnInit(): void {
    this.generateWeeks();
    this.loadBiologicalData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['patientId'] && !changes['patientId'].firstChange) {
      this.loadBiologicalData();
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

  loadBiologicalData(): void {
    const token = localStorage.getItem('authToken');
    console.log('Loading biological data for patient:', this.patientId);
    this.biologicalService.getBiologicalFunctionsByPatientId(this.patientId, token).subscribe({
      next: (data) => {
        console.log('Biological data received:', data);
        this.biologicalData = data || [];
        this.updateChart();
      },
      error: (error) => {
        console.error('Error loading biological data:', error);
        this.biologicalData = [];
      }
    });
  }

  onWeekChange(): void {
    this.updateChart();
  }

  updateChart(): void {
    const selectedWeek = this.weeks[this.selectedWeekIndex];
    console.log('Updating chart for week:', selectedWeek);
    
    // Filter data for selected week
    const weekData = this.biologicalData.filter((entry: any) => {
      const entryDate = new Date(entry.date || entry.createdAt || entry.recordDate);
      const inRange = entryDate >= selectedWeek.start && entryDate <= selectedWeek.end;
      if (inRange) {
        console.log('Entry in week range:', entry);
      }
      return inRange;
    });

    console.log('Filtered week data:', weekData);

    // Sort by date
    weekData.sort((a: any, b: any) => {
      const dateA = new Date(a.date || a.createdAt || a.recordDate).getTime();
      const dateB = new Date(b.date || b.createdAt || b.recordDate).getTime();
      return dateA - dateB;
    });

    // Prepare data for chart
    const categories = weekData.map((entry: any) => {
      const date = new Date(entry.date || entry.createdAt || entry.recordDate);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });

    const hungerData = weekData.map((entry: any) => entry.hunger || 0);
    const hydrationData = weekData.map((entry: any) => entry.hydration || 0);
    const sleepData = weekData.map((entry: any) => entry.sleep || 0);
    const energyData = weekData.map((entry: any) => entry.energy || 0);

    this.chartOptions = {
      ...this.chartOptions,
      series: [
        {
          name: 'Hunger',
          data: hungerData,
          color: '#FF5733'
        },
        {
          name: 'Hydration',
          data: hydrationData,
          color: '#33C1FF'
        },
        {
          name: 'Sleep',
          data: sleepData,
          color: '#9D33FF'
        },
        {
          name: 'Energy',
          data: energyData,
          color: '#FFD133'
        }
      ],
      xaxis: {
        categories: categories.length > 0 ? categories : ['No Data']
      }
    };
  }
}

