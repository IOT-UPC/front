
export class CreatePatientComponent {
  patientForm = new FormGroup({
    name: new FormControl('', Validators.required),
    age: new FormControl('', [Validators.min(0), Validators.max(120)])
  });
}

