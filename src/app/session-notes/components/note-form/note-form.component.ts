import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from "@angular/forms";
import { NoteService } from "../../services/note.service";
import { SessionNote } from "../../model/session-note.entity";
import { TranslateModule } from "@ngx-translate/core";
import { MatError, MatFormField, MatLabel } from "@angular/material/form-field";
import { MatInput } from "@angular/material/input";
import { NgIf } from "@angular/common";

@Component({
  selector: 'app-note-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    MatError,
    MatFormField,
    MatInput,
    MatLabel,
    NgIf
  ],
  templateUrl: './note-form.component.html',
  styleUrls: ['./note-form.component.css']
})
export class NoteFormComponent {
  @Input() patientId!: string;
  @Input() sessionId!: string;

  @Output() noteAdded = new EventEmitter<SessionNote>();

  noteForm = new FormGroup({
    title: new FormControl('', Validators.required),
    description: new FormControl('', Validators.required),
  })

  constructor(private noteService: NoteService) {}

  //#region Service Method

  createNote(): void {
    const token = localStorage.getItem('authToken') || '';
    const noteData = {
      title: this.noteForm.value.title?.toString() ?? '',
      description: this.noteForm.value.description?.toString() ?? ''
    };

    this.noteService.createNote(Number(this.sessionId), noteData, token).subscribe({
      next: (createdNote: SessionNote) => {
        this.noteAdded.emit(createdNote);
        console.log('Note created successfully');
        this.noteForm.reset();
      },
      error: (error) => {
        console.error('Error creating note:', error);
        alert('Error creating note. Each session can only have one note.');
      }
    });
  }

  //#endregion

  //#region Event Handler

  onSubmit() {
    if (this.noteForm.valid) {
      this.createNote();
    } else {
      console.error('Form is invalid');
    }
  }

  //#endregion
}
