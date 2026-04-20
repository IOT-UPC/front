import { Injectable } from '@angular/core';
import { BaseService } from "../../shared/services/base.service";
import { SessionNote } from "../model/session-note.entity";
import { Observable, of, retry } from "rxjs";
import { map, catchError } from "rxjs/operators";
import { HttpHeaders } from "@angular/common/http";
import { environment } from "../../../environments/environment.development";

@Injectable({
  providedIn: 'root'
})
export class NoteService extends BaseService<SessionNote> {

  constructor() {
    super();
    this.resourceEndpoint = '/sessions';
  }

  /**
   * Update a note from a session.
   * @param sessionId - The ID of the session.
   * @param note - The updated note data.
   * @param token - The authorization token.
   * @returns Observable containing the updated note.
   */
  public updateNote(sessionId: number, note: { title: string, description: string }, token: string): Observable<SessionNote> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      })
    };
    
    const url = `${environment.serverBasePath}/sessions/${sessionId}/notes`;
    return this.http.put<any>(url, JSON.stringify(note), httpOptions)
      .pipe(
        map((noteResponse: any) => {
          return {
            id: noteResponse.noteId,
            patientId: '',
            sessionId: sessionId.toString(),
            title: noteResponse.title,
            description: noteResponse.description,
            date: noteResponse.createdAt || new Date().toISOString()
          } as SessionNote;
        }),
        retry(2),
        catchError(this.handleError)
      );
  }

  /**
   * Delete a note from a session.
   * @param sessionId - The ID of the session.
   * @param token - The authorization token.
   * @returns Observable of the deletion result.
   */
  public deleteNoteFromSession(sessionId: number, token: string): Observable<any> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      })
    };
    
    const url = `${environment.serverBasePath}/sessions/${sessionId}/notes`;
    return this.http.delete(url, httpOptions)
      .pipe(retry(2), catchError(this.handleError));
  }

  /**
   * Get note for a specific session (a session can only have ONE note).
   * @param sessionId - The ID of the session.
   * @param token - The authorization token.
   * @returns Observable containing the session note or null if no note exists.
   */
  public getNoteBySessionId(sessionId: number, token: string): Observable<SessionNote | null> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      })
    };
    
    const url = `${environment.serverBasePath}/sessions/${sessionId}/notes`;
    return this.http.get<any>(url, httpOptions)
      .pipe(
        map((noteResponse: any) => {
          if (!noteResponse) return null;
          // Map backend response to SessionNote
          return {
            id: noteResponse.noteId,
            patientId: '',  // Not provided by backend
            sessionId: sessionId.toString(),
            title: noteResponse.title,
            description: noteResponse.description,
            date: noteResponse.createdAt || new Date().toISOString()
          } as SessionNote;
        }),
        retry(2),
        catchError((error) => {
          if (error.status === 404) {
            // No note found for this session, return null
            return of(null);
          }
          return this.handleError(error);
        })
      );
  }

  /**
   * Create a new note for a session (visible only to doctor).
   * @param sessionId - The ID of the session.
   * @param note - The note data.
   * @param token - The authorization token.
   * @returns Observable containing the created note.
   */
  public createNote(sessionId: number, note: { title: string, description: string }, token: string): Observable<SessionNote> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      })
    };
    
    const url = `${environment.serverBasePath}/sessions/${sessionId}/notes`;
    return this.http.post<any>(url, JSON.stringify(note), httpOptions)
      .pipe(
        map((noteResponse: any) => {
          return {
            id: noteResponse.noteId,
            patientId: '',
            sessionId: sessionId.toString(),
            title: noteResponse.title,
            description: noteResponse.description,
            date: noteResponse.createdAt || new Date().toISOString()
          } as SessionNote;
        }),
        retry(2),
        catchError(this.handleError)
      );
  }
}
