/* =====================================================================
   I&D Projects Employee Portal — deployment settings (the same for everyone).

   One file for the whole portal: WorkDesk, Taskana and HR read their
   settings from here (WORKDESK_CONFIG, TASKANA_CONFIG and HR_CONFIG below
   are built from it).

   storage   where the shared data lives:
     "local"     this browser only — the standalone demo
     "github"    data files in a GitHub repository (the testing setup);
                 each device pastes one GitHub access token, once
     "onedrive"  the company OneDrive (needs entra.clientId)
   entra     fill in clientId and sign-in goes through Microsoft Entra ID;
             leave it empty for email + demo password (IDWorkdesk1).

   Everything is stored in ONE file: ID-Projects-Data.json (see shared/datafile.js).
   ===================================================================== */
var PORTAL_CONFIG_BRANCH = "main";   // the branch of the data repository that holds the data file
var PORTAL_CONFIG = {
  domain: "@id-projects.com",

  /* Pilot: only these people can sign in to the portal (WorkDesk, Taskana,
     the Handbook, the Knowledge Base, HR). Everyone else sees
     "The portal is in a closed pilot". Empty the list to open the portal to
     everyone at the domain. */
  pilot: [
    "inon.kanner@id-projects.com",    // Inon Kanner — CEO / Founder
    "danny.gelman@id-projects.com",   // Danny Gelman — CEO / Founder (equal partners, identical permissions)
    "office@id-projects.com",         // Office — Operations
    "daniel.barak@id-projects.com"    // Daniel Barak — HR Manager
  ],

  /* true: the portal also fills itself with made-up clients, projects, tasks and
     HR posts, so there is something to look at. Set it to false for real use: a
     new data file then starts with only the people above, and the "demo data"
     buttons are hidden. */
  demoData: false,

  /* Sign-in: "password" = company email and a personal password (no
     Microsoft button). Everyone starts with the first-time password
     IDWorkdesk1 and must choose their own at the first sign-in; after
     passwordDays the portal asks for a new one. 0 = passwords never expire. */
  signIn: "password",
  passwordDays: 90,

  /* Where the shared data lives. "github": ONE file, ID-Projects-Data.json, in the repository
     below (on the data branch), written through GitHub's API. Each person pastes a GitHub
     access token once per device (it stays in that browser). "local" keeps the data in
     each person's own browser only (a preview). */
  storage: "github",

  /* The separate, PRIVATE repository that holds only the data file. It must stay private:
     the file contains everyone's records and password hashes. */
  github: {
    owner: "DannyGelman95",
    repo: "ID-Projects-Data"
  },
  /* the data file and the branch of that repository it is committed on */
  dataFile: "ID-Projects-Data.json",
  dataBranch: PORTAL_CONFIG_BRANCH,

  entra: {
    clientId: "",                 // Application (client) ID — one app registration for the whole portal
    tenantId: ""                  // Directory (tenant) ID of the company domain
  },

  workdesk: {
    branch: PORTAL_CONFIG_BRANCH,
    path: "",
    folderLink: "",               // OneDrive: sharing link to the WorkDesk folder ("People in I&D Projects", Can edit)
    folderName: "WorkDesk",
    fileName: "workdesk-data.json"
  },

  /* Business Expenses. repo: a PRIVATE repository of its own (same owner), opened with a second access token that
     only the founders and the bookkeeper have. Empty: the expenses are kept in the data file above, where everyone
     with the portal's token can technically read them. */
  expenses: {
    repo: ""
  },

  taskana: {
    branch: PORTAL_CONFIG_BRANCH,
    path: "",
    folderLink: "",               // OneDrive: sharing link to the Taskana folder
    folderName: "Taskana",
    fileName: "taskana-data.json"
  },

  hr: {
    branch: PORTAL_CONFIG_BRANCH,
    path: "",
    folderLink: "",               // OneDrive: sharing link to the HR folder
    folderName: "HR",
    fileName: "hr-data.json"
  }
};

/* ---- what each app reads (no need to edit below this line) ---- */
var PORTAL_DEMO = PORTAL_CONFIG.demoData !== false;
var PORTAL_PILOT = (PORTAL_CONFIG.pilot || []).map(function (e) { return String(e).trim().toLowerCase(); });
var WORKDESK_CONFIG = {
  domain: PORTAL_CONFIG.domain,
  storage: PORTAL_CONFIG.storage,
  github: { owner: PORTAL_CONFIG.github.owner, repo: PORTAL_CONFIG.github.repo, branch: PORTAL_CONFIG.workdesk.branch, path: PORTAL_CONFIG.workdesk.path },
  entra: { clientId: PORTAL_CONFIG.entra.clientId, tenantId: PORTAL_CONFIG.entra.tenantId },
  onedrive: { folderLink: PORTAL_CONFIG.workdesk.folderLink, folderName: PORTAL_CONFIG.workdesk.folderName, fileName: PORTAL_CONFIG.workdesk.fileName }
};
var TASKANA_CONFIG = {
  domain: PORTAL_CONFIG.domain,
  storage: PORTAL_CONFIG.storage,
  github: { owner: PORTAL_CONFIG.github.owner, repo: PORTAL_CONFIG.github.repo, branch: PORTAL_CONFIG.taskana.branch, path: PORTAL_CONFIG.taskana.path },
  entra: { clientId: PORTAL_CONFIG.entra.clientId, tenantId: PORTAL_CONFIG.entra.tenantId },
  onedrive: { folderLink: PORTAL_CONFIG.taskana.folderLink, folderName: PORTAL_CONFIG.taskana.folderName, fileName: PORTAL_CONFIG.taskana.fileName }
};
var HR_CONFIG = {
  domain: PORTAL_CONFIG.domain,
  storage: PORTAL_CONFIG.storage,
  github: { owner: PORTAL_CONFIG.github.owner, repo: PORTAL_CONFIG.github.repo, branch: PORTAL_CONFIG.hr.branch, path: PORTAL_CONFIG.hr.path },
  entra: { clientId: PORTAL_CONFIG.entra.clientId, tenantId: PORTAL_CONFIG.entra.tenantId },
  onedrive: { folderLink: PORTAL_CONFIG.hr.folderLink, folderName: PORTAL_CONFIG.hr.folderName, fileName: PORTAL_CONFIG.hr.fileName }
};

