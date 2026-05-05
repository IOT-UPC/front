
export class UploadService {
  upload(file: File) { return this.http.post('/api/upload', file); }
}

