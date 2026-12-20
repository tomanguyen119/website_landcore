-- LandCore website (landcore.vn): lead capture, admin users, e-mail outbox. Clean baseline for the NEW LandCore database
-- (the ConBase history 0001–0005 was squashed into this file; schema `web` only, nothing else is touched).
-- Allowed values mirror Leads/LeadModels.cs (LeadRules) – keep both in step.
IF SCHEMA_ID('web') IS NULL EXEC('CREATE SCHEMA web');
GO
IF OBJECT_ID('web.LeadCodeSeq', 'SO') IS NULL CREATE SEQUENCE web.LeadCodeSeq AS INT START WITH 1 INCREMENT BY 1;
GO
CREATE TABLE web.AdminUser (
  Id             INT IDENTITY(1,1) CONSTRAINT PK_AdminUser PRIMARY KEY,
  Email          NVARCHAR(200) NOT NULL CONSTRAINT UQ_AdminUser_Email UNIQUE,
  DisplayName    NVARCHAR(120) NOT NULL,
  PasswordHash   VARCHAR(400)  NOT NULL,
  Role           VARCHAR(20)   NOT NULL CONSTRAINT DF_AdminUser_Role DEFAULT 'SALES' CONSTRAINT CK_AdminUser_Role CHECK (Role IN ('ADMIN','SALES')),
  IsActive       BIT           NOT NULL CONSTRAINT DF_AdminUser_IsActive DEFAULT 1,
  FailedLogins   INT           NOT NULL CONSTRAINT DF_AdminUser_Failed DEFAULT 0,
  LockedUntil    DATETIME2(0)  NULL,
  LastLoginAt    DATETIME2(0)  NULL,
  CreatedAt      DATETIME2(0)  NOT NULL CONSTRAINT DF_AdminUser_CreatedAt DEFAULT SYSUTCDATETIME()
);
GO
CREATE TABLE web.Lead (
  Id              BIGINT IDENTITY(1,1) CONSTRAINT PK_Lead PRIMARY KEY,
  Code            VARCHAR(20)    NOT NULL CONSTRAINT UQ_Lead_Code UNIQUE,
  Type            VARCHAR(20)    NOT NULL CONSTRAINT CK_Lead_Type CHECK (Type IN ('CONTACT','DEMO','QUOTE','CALLBACK','RESOURCE')),
  Status          VARCHAR(20)    NOT NULL CONSTRAINT DF_Lead_Status DEFAULT 'NEW'
                  CONSTRAINT CK_Lead_Status CHECK (Status IN ('NEW','CONTACTED','QUALIFIED','DEMO_SCHEDULED','PROPOSAL_SENT','NEGOTIATION','WON','LOST')),
  FullName        NVARCHAR(120)  NOT NULL,
  CompanyName     NVARCHAR(200)  NULL,
  JobTitle        VARCHAR(30)    NULL CONSTRAINT CK_Lead_JobTitle CHECK (JobTitle IS NULL OR JobTitle IN ('OWNER_CEO','BOARD','DIRECTOR','MANAGER','IT','SPECIALIST','OTHER')),
  Phone           VARCHAR(30)    NULL,
  Email           NVARCHAR(200)  NULL,
  Industry        VARCHAR(30)    NULL CONSTRAINT CK_Lead_Industry CHECK (Industry IS NULL OR Industry IN
                  ('DEVELOPER','INVESTMENT','AGENCY','BROKERAGE','PROPERTY_MANAGEMENT','INDUSTRIAL','COMMERCIAL','RESIDENTIAL','OTHER')),
  CompanySize     VARCHAR(20)    NULL CONSTRAINT CK_Lead_CompanySize CHECK (CompanySize IS NULL OR CompanySize IN ('1-50','51-200','201-500','501-1000','1000+')),
  ProjectCount    VARCHAR(20)    NULL CONSTRAINT CK_Lead_ProjectCount CHECK (ProjectCount IS NULL OR ProjectCount IN ('0','1-2','3-5','6-10','11-20','20+')),
  Modules         VARCHAR(400)   NULL,
  DeploymentMode  VARCHAR(20)    NULL CONSTRAINT CK_Lead_DeploymentMode CHECK (DeploymentMode IS NULL OR DeploymentMode IN ('CLOUD','ON_PREMISE','HYBRID','UNDECIDED')),
  Package         VARCHAR(20)    NULL CONSTRAINT CK_Lead_Package CHECK (Package IS NULL OR Package IN ('STARTER','BUSINESS','PROFESSIONAL','ENTERPRISE','ON_PREMISE','UNSURE')),
  Requirements    NVARCHAR(2000) NULL,
  PreferredDate   DATE           NULL,
  Resource        VARCHAR(60)    NULL,
  LeadSource      VARCHAR(30)    NOT NULL CONSTRAINT DF_Lead_LeadSource DEFAULT 'WEBSITE' CONSTRAINT CK_Lead_LeadSource CHECK (LeadSource IN ('WEBSITE','PRICING_PAGE')),
  Locale          VARCHAR(5)     NOT NULL CONSTRAINT CK_Lead_Locale CHECK (Locale IN ('vi','en')),
  SourcePage      NVARCHAR(300)  NULL,
  LandingPage     NVARCHAR(300)  NULL,
  Referrer        NVARCHAR(500)  NULL,
  UtmSource       NVARCHAR(100)  NULL,
  UtmMedium       NVARCHAR(100)  NULL,
  UtmCampaign     NVARCHAR(150)  NULL,
  UtmTerm         NVARCHAR(150)  NULL,
  UtmContent      NVARCHAR(150)  NULL,
  ConsentVersion  VARCHAR(30)    NOT NULL,
  ConsentAt       DATETIME2(0)   NOT NULL,
  IpHash          CHAR(64)       NULL,
  UserAgent       NVARCHAR(300)  NULL,
  AssignedToId    INT            NULL CONSTRAINT FK_Lead_AssignedTo REFERENCES web.AdminUser(Id),
  CreatedAt       DATETIME2(0)   NOT NULL CONSTRAINT DF_Lead_CreatedAt DEFAULT SYSUTCDATETIME(),
  UpdatedAt       DATETIME2(0)   NOT NULL CONSTRAINT DF_Lead_UpdatedAt DEFAULT SYSUTCDATETIME()
);
GO
CREATE INDEX IX_Lead_Status_CreatedAt ON web.Lead(Status, CreatedAt DESC);
CREATE INDEX IX_Lead_Type_CreatedAt ON web.Lead(Type, CreatedAt DESC);
GO
CREATE TABLE web.LeadActivity (
  Id          BIGINT IDENTITY(1,1) CONSTRAINT PK_LeadActivity PRIMARY KEY,
  LeadId      BIGINT        NOT NULL CONSTRAINT FK_LeadActivity_Lead REFERENCES web.Lead(Id),
  Type        VARCHAR(20)   NOT NULL CONSTRAINT CK_LeadActivity_Type CHECK (Type IN ('CREATED','STATUS_CHANGE','ASSIGNMENT','CALL','EMAIL','MEETING','NOTE')),
  Note        NVARCHAR(2000) NULL,
  FromStatus  VARCHAR(20)   NULL,
  ToStatus    VARCHAR(20)   NULL,
  ActorId     INT           NULL CONSTRAINT FK_LeadActivity_Actor REFERENCES web.AdminUser(Id),
  CreatedAt   DATETIME2(0)  NOT NULL CONSTRAINT DF_LeadActivity_CreatedAt DEFAULT SYSUTCDATETIME()
);
GO
CREATE INDEX IX_LeadActivity_Lead ON web.LeadActivity(LeadId, CreatedAt DESC);
GO
CREATE TABLE web.EmailOutbox (
  Id          BIGINT IDENTITY(1,1) CONSTRAINT PK_EmailOutbox PRIMARY KEY,
  LeadId      BIGINT         NULL CONSTRAINT FK_EmailOutbox_Lead REFERENCES web.Lead(Id),
  Kind        VARCHAR(20)    NOT NULL CONSTRAINT CK_EmailOutbox_Kind CHECK (Kind IN ('CUSTOMER','SALES')),
  ToAddress   NVARCHAR(200)  NOT NULL,
  Subject     NVARCHAR(300)  NOT NULL,
  BodyHtml    NVARCHAR(MAX)  NOT NULL,
  Status      VARCHAR(10)    NOT NULL CONSTRAINT DF_EmailOutbox_Status DEFAULT 'PENDING' CONSTRAINT CK_EmailOutbox_Status CHECK (Status IN ('PENDING','SENT','FAILED')),
  Attempts    INT            NOT NULL CONSTRAINT DF_EmailOutbox_Attempts DEFAULT 0,
  LastError   NVARCHAR(1000) NULL,
  NextAttemptAt DATETIME2(0) NOT NULL CONSTRAINT DF_EmailOutbox_Next DEFAULT SYSUTCDATETIME(),
  CreatedAt   DATETIME2(0)   NOT NULL CONSTRAINT DF_EmailOutbox_CreatedAt DEFAULT SYSUTCDATETIME(),
  SentAt      DATETIME2(0)   NULL
);
GO
CREATE INDEX IX_EmailOutbox_Pending ON web.EmailOutbox(Status, NextAttemptAt);
-- Per-recipient cap on customer confirmation e-mails.
CREATE INDEX IX_EmailOutbox_ToAddress ON web.EmailOutbox (ToAddress, CreatedAt) INCLUDE (Kind);
GO
