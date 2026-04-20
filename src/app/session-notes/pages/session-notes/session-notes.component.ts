import {Component, OnInit, ViewChild} from '@angular/core';
import {NoteListComponent} from "../../components/note-list/note-list.component";
import {SessionNote} from "../../model/session-note.entity";
import {ActivatedRoute} from "@angular/router";
import {NoteService} from "../../services/note.service";
import {NoteFormComponent} from "../../components/note-form/note-form.component";
import {MatPaginator, PageEvent} from "@angular/material/paginator";
import {NgIf} from "@angular/common";
import {MatDialog} from "@angular/material/dialog";
import {FormBuilder} from "@angular/forms";
import {NoteEditDialogComponent} from "../../components/note-edit-dialog/note-edit-dialog.component";

@Component({
  selector: 'app-session-notes',
  standalone: true,
  imports: [
    NoteListComponent,
    NoteFormComponent,
    MatPaginator,
    NgIf
  ],
  templateUrl: './session-notes.component.html',
  styleUrl: './session-notes.component.css'
})
export class SessionNotesComponent implements OnInit {
  //#region Attributes
  protected sessionNotes: Array<SessionNote> = [];
  protected tempSessionNotes: Array<SessionNote> = [];
  protected existingNote: SessionNote | null = null;
  protected hasNote: boolean = false;

  protected sessionId!: string;
  protected patientId!: string;

  @ViewChild(NoteFormComponent) formComponent!: NoteFormComponent

  index : number = 0;
  pageSize : number = 2;
  length: number = 0;

  oldIndex = 0;

  constructor(private activatedRouter: ActivatedRoute,
              private noteService: NoteService,
              private dialog: MatDialog,
              private fb: FormBuilder) {}
  //#endregion

  //#region Service Methods
  private getSessionNote(): void{
    this.sessionId = this.activatedRouter.snapshot.paramMap.get('appointmentId')!;
    this.patientId = this.activatedRouter.snapshot.paramMap.get('id')!;
    const token = localStorage.getItem('authToken') || '';

    this.noteService.getNoteBySessionId(Number(this.sessionId), token).subscribe({
      next: (note: SessionNote | null) => {
        if (note) {
          this.existingNote = note;
          this.hasNote = true;
          this.sessionNotes = [note];
          this.length = 1;
          console.log('Note found for session:', note);
        } else {
          this.hasNote = false;
          this.sessionNotes = [];
          this.length = 0;
          console.log('No note found for this session');
        }
      },
      error: (error: any) => {
        console.error('Error fetching note:', error);
        this.hasNote = false;
      }
    });
  }

  protected deleteSessionNoteById(sessionNote: SessionNote): void {
    const token = localStorage.getItem('authToken') || '';
    this.noteService.deleteNoteFromSession(Number(this.sessionId), token).subscribe({
      next: () => {
        // Clear the note from the UI
        this.sessionNotes = [];
        this.hasNote = false;
        this.existingNote = null;
        this.length = 0;
        console.log('Note deleted and list updated');
      },
      error: (error) => {
        console.error('Error deleting note:', error);
        alert('Error deleting note');
      }
    });
  }

  protected editSessionNote(sessionNote: SessionNote): void {
    const dialogRef = this.dialog.open(NoteEditDialogComponent, {
      width: '500px',
      data: { title: sessionNote.title, description: sessionNote.description, sessionId: this.sessionId }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const token = localStorage.getItem('authToken') || '';
        this.noteService.updateNote(Number(this.sessionId), result, token).subscribe({
          next: (updatedNote) => {
            // Update the note in the UI
            this.existingNote = updatedNote;
            this.sessionNotes = [updatedNote];
            console.log('Note updated successfully');
          },
          error: (error) => {
            console.error('Error updating note:', error);
            alert('Error updating note');
          }
        });
      }
    });
  }

  //#endregion

  //#region Lifecycle Hooks
  ngOnInit(): void {
    this.getSessionNote();

  }
  //#endregion

  //#region Event Handlers

  protected onNoteAdded(note: SessionNote): void {
    this.existingNote = note;
    this.hasNote = true;
    this.sessionNotes = [note];
    this.length = 1;
    console.log('Note added successfully:', note);
  }

  //#endregion

  onPage(event: PageEvent): void {
    this.index = event.pageIndex; // Update the current page index
    this.sessionNotes = []; // Clear the current page notes
    this.paginate(this.index); // Load notes for the selected page
  }


  private paginate(index : number) {
    // Since a session can only have one note, pagination is not needed
    // This method is kept for compatibility but does nothing
    console.log('Pagination not applicable for notes (max 1 note per session)');
  }

}
