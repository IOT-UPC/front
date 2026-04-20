import { Injectable } from '@angular/core';
import { BaseService } from "../../shared/services/base.service";
import { Task } from "../model/task.entity";
import {Observable, of, retry} from "rxjs";
import { catchError, map } from "rxjs/operators";
import { HttpHeaders } from "@angular/common/http";
import { environment } from "../../../environments/environment.development";

@Injectable({
  providedIn: 'root'
})
export class TaskService extends BaseService<Task> {

  constructor() {
    super();
    this.resourceEndpoint = '/sessions';
  }

  /**
   * Get all tasks for a patient across all sessions.
   * @param patientId - The ID of the patient.
   * @param token - The authorization token.
   * @returns Observable containing an array of tasks.
   */
  public getTasksByPatientId(patientId: number, token: string): Observable<Task[]> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      })
    };
    
    const url = `${environment.serverBasePath}/patients/${patientId}/tasks`;
    return this.http.get<any[]>(url, httpOptions)
      .pipe(
        map(tasks => tasks.map(task => ({
          id: task.taskId.toString(),
          idPatient: task.idPatient,
          idSession: task.idSession,
          title: task.title,
          description: task.description,
          status: task.status,
          createdAt: new Date(),
          updatedAt: new Date()
        }))),
        retry(2),
        catchError(this.handleError)
      );
  }

  /**
   * Get all tasks for a specific session.
   * @param sessionId - The ID of the session.
   * @param token - The authorization token.
   * @returns Observable containing an array of tasks.
   */
  public getTasksBySessionId(sessionId: number, token: string): Observable<Task[]> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      })
    };
    
    const url = `${environment.serverBasePath}/sessions/${sessionId}/tasks`;
    return this.http.get<any[]>(url, httpOptions)
      .pipe(
        map(tasks => tasks.map(task => ({
          id: task.taskId.toString(),
          idPatient: task.idPatient,
          idSession: task.idSession,
          title: task.title,
          description: task.description,
          status: task.status,
          createdAt: new Date(),
          updatedAt: new Date()
        }))),
        retry(2),
        catchError(this.handleError)
      );
  }

  /**
   * Create a new task for a session.
   * @param sessionId - The ID of the session.
   * @param task - The task data.
   * @param token - The authorization token.
   * @returns Observable containing the created task.
   */
  public createTask(sessionId: number, task: { title: string, description: string }, token: string): Observable<Task> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      })
    };
    
    const url = `${environment.serverBasePath}/sessions/${sessionId}/tasks`;
    return this.http.post<any>(url, JSON.stringify(task), httpOptions)
      .pipe(
        map(task => ({
          id: task.taskId.toString(),
          idPatient: task.idPatient,
          idSession: task.idSession,
          title: task.title,
          description: task.description,
          status: task.status,
          createdAt: new Date(),
          updatedAt: new Date()
        })),
        retry(2),
        catchError(this.handleError)
      );
  }

  /**
   * Update an existing task.
   * @param sessionId - The ID of the session.
   * @param taskId - The ID of the task to update.
   * @param task - The updated task data.
   * @param token - The authorization token.
   * @returns Observable containing the updated task.
   */
  public updateTask(sessionId: number, taskId: number, task: { title?: string, description?: string }, token: string): Observable<Task> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      })
    };
    
    const url = `${environment.serverBasePath}/sessions/${sessionId}/tasks/${taskId}`;
    return this.http.put<any>(url, JSON.stringify(task), httpOptions)
      .pipe(
        map(task => ({
          id: task.taskId.toString(),
          idPatient: task.idPatient,
          idSession: task.idSession,
          title: task.title,
          description: task.description,
          status: task.status,
          createdAt: new Date(),
          updatedAt: new Date()
        })),
        retry(2),
        catchError(this.handleError)
      );
  }

  /**
   * Delete a task.
   * @param sessionId - The ID of the session.
   * @param taskId - The ID of the task to delete.
   * @param token - The authorization token.
   * @returns Observable of the deletion result.
   */
  public deleteTask(sessionId: number, taskId: number, token: string): Observable<any> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      })
    };
    
    const url = `${environment.serverBasePath}/sessions/${sessionId}/tasks/${taskId}`;
    return this.http.delete(url, httpOptions)
      .pipe(retry(2), catchError(this.handleError));
  }

  /**
   * Mark a task as complete.
   * @param sessionId - The ID of the session.
   * @param taskId - The ID of the task to mark as complete.
   * @param token - The authorization token.
   * @returns Observable of the completion result.
   */
  public markTaskComplete(sessionId: number, taskId: number, token: string): Observable<any> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }),
      responseType: 'text' as 'json'  // Backend returns plain text, not JSON
    };
    
    const url = `${environment.serverBasePath}/sessions/${sessionId}/tasks/${taskId}/complete`;
    return this.http.post(url, {}, httpOptions)
      .pipe(
        retry(2),
        catchError(this.handleError)
      );
  }

  /**
   * Mark a task as incomplete.
   * @param sessionId - The ID of the session.
   * @param taskId - The ID of the task to mark as incomplete.
   * @param token - The authorization token.
   * @returns Observable of the result.
   */
  public markTaskIncomplete(sessionId: number, taskId: number, token: string): Observable<any> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }),
      responseType: 'text' as 'json'  // Backend returns plain text, not JSON
    };
    
    const url = `${environment.serverBasePath}/sessions/${sessionId}/tasks/${taskId}/incomplete`;
    return this.http.post(url, {}, httpOptions)
      .pipe(
        retry(2),
        catchError(this.handleError)
      );
  }
}
