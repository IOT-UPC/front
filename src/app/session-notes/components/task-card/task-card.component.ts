import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {Task} from "../../model/task.entity";
import {Store} from "@ngrx/store";
import {selectRolId} from "../../../store/auth/auth.selectors";
import {Observable} from "rxjs";
import {AsyncPipe, NgIf} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {TaskService} from "../../services/task.service";
import {TranslateModule} from "@ngx-translate/core";
import {MatCardActions} from "@angular/material/card";
import {MatButton} from "@angular/material/button";
import {MatIcon} from "@angular/material/icon";
import {MatSlideToggle, MatSlideToggleModule} from "@angular/material/slide-toggle";
import {MatDialog} from "@angular/material/dialog";
import {TaskEditModalComponent} from "../task-edit-modal/task-edit-modal.component";

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [
    NgIf,
    AsyncPipe,
    FormsModule,
    TranslateModule,
    MatCardActions,
    MatButton,
    MatIcon,
    MatSlideToggle,
    MatSlideToggleModule
  ],
  templateUrl: './task-card.component.html',
  styleUrl: './task-card.component.css'
})
export class TaskCardComponent implements OnInit {
  @Input() task!: Task;
  @Output() taskDeleted = new EventEmitter<string>();
  role$!: Observable<string | null>;

  constructor(private store: Store,
    private taskService: TaskService, private dialog: MatDialog

  ) {
  }


  deleteThisCard(taskId: string): void{
    if (confirm('Are you sure you want to delete this task?')) {
      console.log('Delete Task - idSession:', this.task.idSession, 'taskId:', taskId);
      
      if (!this.task.idSession) {
        console.error('idSession is undefined!', this.task);
        alert('Error: Session ID is missing. Cannot delete task.');
        return;
      }
      
      const token = localStorage.getItem('authToken') || '';
      this.taskService.deleteTask(this.task.idSession, Number(taskId), token).subscribe({
        next: () => {
          console.log(`Task with id ${taskId} deleted successfully`);
          this.taskDeleted.emit(taskId);
        },
        error: (error) => {
          console.error('Error deleting task:', error);
          alert('Error deleting task');
        }
      });
    }
  }

  toggleStatus(): void {
    const token = localStorage.getItem('authToken') || '';
    
    console.log('Toggle Status - idSession:', this.task.idSession, 'taskId:', this.task.id);
    
    if (!this.task.idSession) {
      console.error('idSession is undefined!', this.task);
      alert('Error: Session ID is missing. Cannot update task status.');
      return;
    }
    
    if (this.task.status === 0) {
      // Mark as complete
      this.taskService.markTaskComplete(this.task.idSession, Number(this.task.id), token).subscribe({
        next: () => {
          this.task.status = 1;
          console.log('Task marked as complete');
        },
        error: (error) => {
          console.error('Error updating task status:', error);
          alert('Error updating task status');
        }
      });
    } else {
      // Mark as incomplete
      this.taskService.markTaskIncomplete(this.task.idSession, Number(this.task.id), token).subscribe({
        next: () => {
          this.task.status = 0;
          console.log('Task marked as incomplete');
        },
        error: (error) => {
          console.error('Error updating task status:', error);
          alert('Error updating task status');
        }
      });
    }
  }

  ngOnInit() {
    this.role$ = this.store.select(selectRolId);
    this.role$.subscribe(role => {
      console.log("el rol de task card es " + role);
    });
  }

  openEditModal(task: Task): void {
    const dialogRef = this.dialog.open(TaskEditModalComponent, {
      width: '400px',
      data: task
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // Update the task if needed
        Object.assign(this.task, result);
      }
    });
  }

}
