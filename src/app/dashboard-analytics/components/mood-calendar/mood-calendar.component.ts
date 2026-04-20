import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MoodStateService } from '../../../patientEntrys/services/mood-state.service';

interface CalendarDay {
  date: Date;
  mood?: number;
  isCurrentMonth: boolean;
}

@Component({
  selector: 'app-mood-calendar',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule],
  templateUrl: './mood-calendar.component.html',
  styleUrls: ['./mood-calendar.component.css']
})
export class MoodCalendarComponent implements OnInit, OnChanges {
  @Input() patientId!: number;
  
  currentDate = new Date();
  currentMonth!: number;
  currentYear!: number;
  calendarDays: CalendarDay[] = [];
  monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'];
  moodStates: any[] = [];

  moodEmojis: { [key: number]: string } = {
    1: '😢', // Very Sad
    2: '😟', // Sad
    3: '😐', // Neutral
    4: '🙂', // Happy
    5: '😊'  // Very Happy
  };

  moodColors: { [key: number]: string } = {
    1: '#f44336', // Red
    2: '#ff9800', // Orange
    3: '#ffeb3b', // Yellow
    4: '#8bc34a', // Light Green
    5: '#4caf50'  // Green
  };

  constructor(private moodStateService: MoodStateService) {}

  ngOnInit(): void {
    this.currentMonth = this.currentDate.getMonth();
    this.currentYear = this.currentDate.getFullYear();
    this.loadMoodData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['patientId'] && !changes['patientId'].firstChange) {
      this.loadMoodData();
    }
  }

  loadMoodData(): void {
    const token = localStorage.getItem('authToken');
    console.log('Loading mood data for patient:', this.patientId);
    this.moodStateService.getMoodStatesByPatientId(this.patientId, token).subscribe({
      next: (data) => {
        console.log('Mood states received:', data);
        this.moodStates = data || [];
        this.generateCalendar();
      },
      error: (error) => {
        console.error('Error loading mood states:', error);
        this.moodStates = [];
        this.generateCalendar();
      }
    });
  }

  generateCalendar(): void {
    this.calendarDays = [];
    const firstDay = new Date(this.currentYear, this.currentMonth, 1);
    const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
    const startingDayOfWeek = firstDay.getDay();
    
    // Add days from previous month
    const prevMonthLastDay = new Date(this.currentYear, this.currentMonth, 0).getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const date = new Date(this.currentYear, this.currentMonth - 1, prevMonthLastDay - i);
      this.calendarDays.push({ date, isCurrentMonth: false });
    }
    
    // Add days of current month
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const date = new Date(this.currentYear, this.currentMonth, day);
      const mood = this.getMoodForDate(date);
      this.calendarDays.push({ date, mood, isCurrentMonth: true });
    }
    
    // Add days from next month to complete the grid
    const remainingDays = 42 - this.calendarDays.length; // 6 weeks * 7 days
    for (let day = 1; day <= remainingDays; day++) {
      const date = new Date(this.currentYear, this.currentMonth + 1, day);
      this.calendarDays.push({ date, isCurrentMonth: false });
    }
  }

  getMoodForDate(date: Date): number | undefined {
    const dateStr = date.toISOString().split('T')[0];
    const moodState = this.moodStates.find((state: any) => {
      // Handle different date formats from backend
      const stateDate = state.date || state.createdAt || state.recordDate;
      if (!stateDate) {
        console.log('No date found in state:', state);
        return false;
      }
      const stateDateStr = new Date(stateDate).toISOString().split('T')[0];
      const matches = stateDateStr === dateStr;
      if (matches) {
        console.log('Found mood for date:', dateStr, 'state:', state);
      }
      return matches;
    });
    // Return mood value (could be 'mood' or 'status' depending on backend)
    const moodValue = moodState?.mood || moodState?.status || moodState?.moodLevel;
    if (moodValue) {
      console.log('Mood value for', dateStr, ':', moodValue);
    }
    return moodValue;
  }

  previousMonth(): void {
    if (this.currentMonth === 0) {
      this.currentMonth = 11;
      this.currentYear--;
    } else {
      this.currentMonth--;
    }
    this.loadMoodData();
  }

  nextMonth(): void {
    if (this.currentMonth === 11) {
      this.currentMonth = 0;
      this.currentYear++;
    } else {
      this.currentMonth++;
    }
    this.loadMoodData();
  }

  getMoodEmoji(mood: number | undefined): string {
    return mood ? this.moodEmojis[mood] : '';
  }

  getMoodColor(mood: number | undefined): string {
    return mood ? this.moodColors[mood] : 'transparent';
  }
}

