const { google } = require("googleapis");

class GoogleDriveService {
  constructor(authClient) {
    this.drive = google.drive({
      version: "v3",
      auth: authClient,
    });
  }

  async getPdfFiles() {
    const response = await this.drive.files.list({
      q: "mimeType='application/pdf' and trashed=false",
      fields: "files(id, name, mimeType, webViewLink)",
    });

    return response.data.files || [];
  }
}

module.exports = GoogleDriveService;