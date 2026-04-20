import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { TaskService } from '../../services/task.service';
import { Task } from '../../model/task.entity';
import { TaskProgressChartComponent } from '../../components/task-progress-chart/task-progress-chart.component';

@Component({
  selector: 'app-patient-tasks-view',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatChipsModule,
    MatProgressBarModule,
    TaskProgressChartComponent
  ],
  templateUrl: './patient-tasks-view.component.html',
  styleUrls: ['./patient-tasks-view.component.css']
})
export class PatientTasksViewComponent implements OnInit {
  tasks: Task[] = [];
  completedTasks: Task[] = [];
  pendingTasks: Task[] = [];
  patientId!: number;
  completionRate: number = 0;

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.patientId = Number(localStorage.getItem('profileId'));
    this.loadTasks();
  }

  loadTasks(): void {
    const token = localStorage.getItem('authToken') || '';
    this.taskService.getTasksByPatientId(this.patientId, token).subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.completedTasks = tasks.filter(task => task.status === 1);
        this.pendingTasks = tasks.filter(task => task.status === 0);
        this.calculateCompletionRate();
      },
      error: (error) => {
        console.error('Error loading tasks:', error);
      }
    });
  }

  calculateCompletionRate(): void {
    if (this.tasks.length === 0) {
      this.completionRate = 0;
      return;
    }
    this.completionRate = (this.completedTasks.length / this.tasks.length) * 100;
  }

  markAsComplete(task: Task): void {
    if (task.status === 1) {
      return; // Already completed
    }

    const token = localStorage.getItem('authToken') || '';
    this.taskService.markTaskComplete(task.idSession, Number(task.id), token).subscribe({
      next: () => {
        task.status = 1;
        this.loadTasks(); // Reload to update lists
      },
      error: (error) => {
        console.error('Error completing task:', error);
        alert('Error marking task as complete');
      }
    });
  }

  markAsIncomplete(task: Task): void {
    if (task.status === 0) {
      return; // Already incomplete
    }

    const token = localStorage.getItem('authToken') || '';
    this.taskService.markTaskIncomplete(task.idSession, Number(task.id), token).subscribe({
      next: () => {
        task.status = 0;
        this.loadTasks(); // Reload to update lists
      },
      error: (error) => {
        console.error('Error marking task as incomplete:', error);
        alert('Error marking task as incomplete');
      }
    });
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}

