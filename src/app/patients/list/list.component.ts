
filterPatients(term: string) {
  this.filteredList = this.allPatients.filter(p => p.name.includes(term));
}

