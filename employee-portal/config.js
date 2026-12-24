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

   Setting it up: the administrator section of install/index.html.
   ===================================================================== */
var PORTAL_CONFIG = {
  /* PLACEHOLDER: replace with the real company email domain before anyone signs in. */
  domain: "@idprojects.example",

  /* Pilot: only these people can sign in to the portal (WorkDesk, Taskana,
     the Handbook, the Knowledge Base, HR). Everyone else sees
     "The portal is in a closed pilot". Empty the list to open the portal to
     everyone at the domain. */
  pilot: [
    "inon.kanner@idprojects.example",   // Inon Kanner — CEO & Founder
    "danny.gelman@idprojects.example",  // Danny Gelman — Co-CEO & Founder (Inon and Danny are equal partners)
    "daniel.barak@idprojects.example"   // Daniel Barak — first employee
  ],

  /* true: the portal also fills itself with made-up clients, projects, tasks and
     HR posts, so there is something to look at. Set it to false for real use: a
     new data file then starts with only the people above, and the "demo data"
     buttons are hidden. */
  demoData: true,

  /* Sign-in: "password" = company email and a personal password (no
     Microsoft button). Everyone starts with the first-time password
     IDWorkdesk1 and must choose their own at the first sign-in; after
     passwordDays the portal asks for a new one. 0 = passwords never expire. */
  signIn: "password",
  passwordDays: 90,

  /* "local" keeps the data in each person's own browser (a preview). For the three of
     you to share one set of data, create a PRIVATE GitHub repository for it, fill in
     github below, and change this to "github". */
  storage: "local",

  /* the data lives in a PRIVATE repository, apart from any public website */
  github: {
    owner: "",                    // e.g. the GitHub account or organisation that owns the data repository
    repo: ""                      // e.g. "id-projects-data"
  },

  entra: {
    clientId: "",                 // Application (client) ID — one app registration for the whole portal
    tenantId: ""                  // Directory (tenant) ID of the company domain
  },

  workdesk: {
    branch: "workdesk-data",      // GitHub: created on first use; every save is a commit on this branch
    path: "workdesk",             // GitHub: folder for workdesk-data.json
    folderLink: "",               // OneDrive: sharing link to the WorkDesk folder ("People in I&D Projects", Can edit)
    folderName: "WorkDesk",
    fileName: "workdesk-data.json"
  },

  taskana: {
    branch: "taskana-data",
    path: "taskana",
    folderLink: "",               // OneDrive: sharing link to the Taskana folder
    folderName: "Taskana",
    fileName: "taskana-data.json"
  },

  hr: {
    branch: "hr-data",
    path: "hr",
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

/* design preview: run on this browser's own demo data */
try { if (!localStorage.getItem("idp-workdesk-config")) localStorage.setItem("idp-workdesk-config", JSON.stringify({ storage: "local" })); if (!localStorage.getItem("idp-taskana-config")) localStorage.setItem("idp-taskana-config", JSON.stringify({ storage: "local" })); } catch (e) {}
