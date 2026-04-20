import {Component, OnInit, ViewChild} from '@angular/core';
import {TaskListComponent} from "../../components/task-list/task-list.component";
import {TaskFormComponent} from "../../components/task-form/task-form.component";
import {TranslateModule} from "@ngx-translate/core";
import {TaskProgressChartComponent} from "../../components/task-progress-chart/task-progress-chart.component";
import {CommonModule} from "@angular/common";
import {MatCardModule} from "@angular/material/card";
import {MatProgressBarModule} from "@angular/material/progress-bar";
import {TaskService} from "../../services/task.service";
import {Task} from "../../model/task.entity";
import {ActivatedRoute} from "@angular/router";

@Component({
  selector: 'app-professional-view-task',
  standalone: true,
  imports: [
    TaskListComponent,
    TaskFormComponent,
    TranslateModule,
    TaskProgressChartComponent,
    CommonModule,
    MatCardModule,
    MatProgressBarModule
  ],
  templateUrl: './professional-view-task.component.html',
  styleUrl: './professional-view-task.component.css'
})
export class ProfessionalViewTaskComponent implements OnInit {

  @ViewChild(TaskListComponent) taskListComponent!: TaskListComponent;

  tasks: Task[] = [];
  completedTasks: Task[] = [];
  pendingTasks: Task[] = [];
  patientId!: number;
  completionRate: number = 0;

  constructor(
    private taskService: TaskService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Get patient ID from route or localStorage
    this.route.queryParams.subscribe(params => {
      this.patientId = params['patientId'] ? Number(params['patientId']) : Number(localStorage.getItem('profileId'));
      if (this.patientId) {
        this.loadTasks();
      }
    });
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

  onTaskCreated(newTask: any): void {
    this.taskListComponent.onTaskCreated(newTask);
    this.loadTasks(); // Reload tasks to update progress
  }
}
