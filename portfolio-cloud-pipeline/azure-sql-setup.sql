-- ============================================================
-- Portfolio Cloud Pipeline — Azure SQL Setup
-- Run in Azure SQL Query Editor or SSMS
-- ============================================================

-- Visitor counter table
CREATE TABLE VisitorCount (
  PageName  NVARCHAR(100)  PRIMARY KEY,
  Views     INT            NOT NULL DEFAULT 0
);

-- Seed the home page row
INSERT INTO VisitorCount (PageName, Views) VALUES ('Home', 0);

-- Contact form messages table
CREATE TABLE ContactMessages (
  Id               INT            IDENTITY(1,1) PRIMARY KEY,
  Name             NVARCHAR(200)  NOT NULL,
  Email            NVARCHAR(200)  NOT NULL,
  MessageText      NVARCHAR(MAX)  NOT NULL,
  SubmissionDate   DATETIME       NOT NULL DEFAULT GETDATE()
);
