import { Component, OnInit } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { PatientProfile } from "../../../shared/model/patient-profile.entity";
import { UserManagementService } from "../../services/user-management.service";
import { MatDialog } from "@angular/material/dialog";
import { PatientFormComponent } from "../../components/patient-form/patient-form.component";
import { PatientEditDialogComponent } from "../../components/patient-edit-dialog/patient-edit-dialog.component";
import { Router } from "@angular/router";
import {PatientListComponent} from "../../components/patient-list/patient-list.component";
import {AsyncPipe} from "@angular/common";

@Component({
  selector: 'app-patient-management',
  standalone: true,
  imports: [
    PatientListComponent,
    AsyncPipe
  ],
  templateUrl: './patient-management.component.html',
  styleUrls: ['./patient-management.component.css']
})
export class PatientManagementComponent implements OnInit {
  private patientsSubject = new BehaviorSubject<PatientProfile[]>([]);
  patients$ = this.patientsSubject.asObservable(); // Expose as Observable

  constructor(
    private router: Router,
    private dialog: MatDialog,
    private patientService: UserManagementService
  ) {}

  ngOnInit(): void {
    this.loadPatients();
  }

  // Load patients and push to BehaviorSubject
  loadPatients(): void {
    const professionalId = localStorage.getItem("profileId");
    const authToken = localStorage.getItem("authToken");

    this.patientService.getPatientsByProfessionalId(professionalId, authToken).subscribe({
      next: (profiles: Array<PatientProfile>) => {
        this.patientsSubject.next(profiles);
        console.log("Fetched patient profiles:", profiles);
      },
      error: (err) => console.error("Error fetching patients:", err)
    });

  }

  // Open form dialog
  openForm(): void {
    const dialogRef = this.dialog.open(PatientFormComponent);

    dialogRef.componentInstance.formClosed.subscribe(() => {
      dialogRef.close();
      this.loadPatients(); // Reload the list after the form is closed
    });
  }

  // Open edit dialog
  openEditDialog(patient: PatientProfile): void {
    const dialogRef = this.dialog.open(PatientEditDialogComponent, {
      data: { patient }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadPatients(); // Reload the list after successful edit
      }
    });
  }

  // Delete patient with confirmation
  deletePatient(patient: PatientProfile): void {
    if (confirm(`Are you sure you want to delete ${patient.fullName}'s profile?`)) {
      const authToken = localStorage.getItem("authToken") || '';
      
      this.patientService.deletePatientProfile(patient.id, authToken).subscribe({
        next: () => {
          console.log('Patient deleted successfully');
          this.loadPatients(); // Reload the list after deletion
        },
        error: (err) => {
          console.error('Error deleting patient:', err);
          alert('Error deleting patient profile');
        }
      });
    }
  }

  // Handle selected feature
  onFeatureSelected(feature: { patient: PatientProfile, feature: string }): void {
    const { patient, feature: featureName } = feature;

    switch (featureName) {
      case 'edit':
        this.openEditDialog(patient);
        break;
      case 'delete':
        this.deletePatient(patient);
        break;
      case 'medication':
        this.router.navigate([`/patient-management/${patient.id}/medication-management`]).then();
        break;
      case 'statistics':
        this.router.navigate([`/patient-management/${patient.id}/dashboard-analytics`]).then();
        break;
      case 'appointments':
        this.router.navigate([`/patient-management/${patient.id}/patient-appointment-list`]).then();
        break;
      default:
        console.error(`Unhandled feature: ${featureName}`);
    }
  }
}
