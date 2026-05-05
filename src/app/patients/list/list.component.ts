
filterPatients(term: string) {
  this.filteredList = this.allPatients.filter(p => p.name.includes(term));
}


this.patients.sort((a,b) => a.name.localeCompare(b.name));

