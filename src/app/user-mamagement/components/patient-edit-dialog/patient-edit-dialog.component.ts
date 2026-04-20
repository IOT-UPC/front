import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatLabel, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { NgIf } from '@angular/common';
import { PatientProfile } from '../../../shared/model/patient-profile.entity';
import { UserManagementService } from '../../services/user-management.service';

@Component({
  selector: 'app-patient-edit-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButton,
    MatFormField,
    MatLabel,
    MatInput,
    MatError,
    NgIf
  ],
  templateUrl: './patient-edit-dialog.component.html',
  styleUrls: ['./patient-edit-dialog.component.css']
})
export class PatientEditDialogComponent implements OnInit {
  patientForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<PatientEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { patient: PatientProfile },
    private patientService: UserManagementService
  ) {
    this.patientForm = this.fb.group({
      firstName: [this.data.patient.firstName || '', Validators.required],
      lastName: [this.data.patient.lastName || '', Validators.required],
      street: [this.data.patient.street || '', Validators.required],
      city: [this.data.patient.city || '', Validators.required],
      country: [this.data.patient.country || '', Validators.required],
      email: [this.data.patient.email || '', [Validators.required, Validators.email]]
    });
  }

  ngOnInit(): void {}

  onSubmit(): void {
    if (this.patientForm.valid) {
      const token = localStorage.getItem('authToken') || '';
      const updatedData = this.patientForm.value;

      this.patientService.updatePatientProfile(this.data.patient.id, updatedData, token).subscribe({
        next: (response) => {
          console.log('Patient updated successfully:', response);
          this.dialogRef.close(true);
        },
        error: (error) => {
          console.error('Error updating patient:', error);
          alert('Error updating patient profile');
        }
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}

