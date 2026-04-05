const { google } = require("googleapis");

class GmailService {
  constructor(authClient) {
    this.gmail = google.gmail({
      version: "v1",
      auth: authClient,
    });
  }

  async fetchEmails(query = "", maxResults = 10) {
    const response = await this.gmail.users.messages.list({
      userId: "me",
      q: query,
      maxResults,
    });

    const messages = response.data.messages || [];
    const emails = [];

    for (const msg of messages) {
      const messageData = await this.gmail.users.messages.get({
        userId: "me",
        id: msg.id,
        format: "metadata",
        metadataHeaders: ["Subject", "From", "Date"],
      });

      const headers = messageData.data.payload?.headers || [];

      const getHeader = (name) => {
        const item = headers.find((h) => h.name === name);
        return item ? item.value : "";
      };

      emails.push({
        id: messageData.data.id,
        snippet: messageData.data.snippet,
        subject: getHeader("Subject"),
        from: getHeader("From"),
        date: getHeader("Date"),
      });
    }

    return emails;
  }
}

module.exports = GmailService;