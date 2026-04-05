const { google } = require("googleapis");
const GmailService = require("../integrations/GmailService");
const GoogleDriveService = require("../integrations/GoogleDriveService");

let globalTokens = null; // TEMP storage (no DB)

// create OAuth client
function createOAuth2Client() {
  console.log("GOOGLE_CLIENT_ID:", process.env.GOOGLE_CLIENT_ID);
  console.log("GOOGLE_CLIENT_SECRET:", process.env.GOOGLE_CLIENT_SECRET);
  console.log("GOOGLE_CALLBACK_URL:", process.env.GOOGLE_CALLBACK_URL);

  if (
    !process.env.GOOGLE_CLIENT_ID ||
    !process.env.GOOGLE_CLIENT_SECRET ||
    !process.env.GOOGLE_CALLBACK_URL
  ) {
    throw new Error("Google OAuth environment variables are missing");
  }

  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_CALLBACK_URL
  );
}

const SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/drive.readonly",
  "https://www.googleapis.com/auth/userinfo.email",
];

// STEP 1 → redirect
const redirectToGoogle = (req, res) => {
  const oauth2Client = createOAuth2Client();

  const url = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPES,
  });

  console.log("Redirecting to Google...");
  res.redirect(url);
};

// STEP 2 → callback
const googleCallback = async (req, res) => {
  try {
    console.log("Callback hit");
    console.log("Query:", req.query);

    const { code } = req.query;

    if (!code) {
      return res.status(400).send("No authorization code received");
    }

    const oauth2Client = createOAuth2Client();

    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    console.log("TOKENS RECEIVED:");
    console.log(tokens);

    res.send("Google Login Success! Check terminal.");
  } catch (error) {
    console.error("Callback error full:");
    console.error(error);

    res.status(500).send(`Error in callback: ${error.message}`);
  }
};

// STEP 3 → get Gmail
const getGmailMessages = async (req, res) => {
  try {
    if (!globalTokens) {
      return res.send("Login first");
    }

    const oauth2Client = createOAuth2Client();
    oauth2Client.setCredentials(globalTokens);

    const gmailService = new GmailService(oauth2Client);
    const emails = await gmailService.fetchEmails("", 5);

    console.log("📧 EMAILS:");
    console.log(emails);

    res.json(emails);
  } catch (err) {
    console.error(err);
    res.send("Error fetching Gmail");
  }
};

// STEP 4 → get Drive PDFs
const getDrivePdfs = async (req, res) => {
  try {
    if (!globalTokens) {
      return res.send("Login first");
    }

    const oauth2Client = createOAuth2Client();
    oauth2Client.setCredentials(globalTokens);

    const driveService = new GoogleDriveService(oauth2Client);
    const files = await driveService.getPdfFiles();

    console.log("📁 PDF FILES:");
    console.log(files);

    res.json(files);
  } catch (err) {
    console.error(err);
    res.send("Error fetching Drive files");
  }
};

module.exports = {
  redirectToGoogle,
  googleCallback,
  getGmailMessages,
  getDrivePdfs,
};