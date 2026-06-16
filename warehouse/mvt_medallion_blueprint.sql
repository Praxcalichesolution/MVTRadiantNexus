/*
  MVT Nexus medallion blueprint
  Source focus: RightAngle ETRM + analyst uploads (Excel/PDF)
  Target: SQL Server / MVT_datalake
*/

SET NOCOUNT ON;
GO

IF NOT EXISTS (SELECT 1 FROM sys.schemas WHERE name = 'bronze')
    EXEC('CREATE SCHEMA bronze');
GO
IF NOT EXISTS (SELECT 1 FROM sys.schemas WHERE name = 'silver')
    EXEC('CREATE SCHEMA silver');
GO
IF NOT EXISTS (SELECT 1 FROM sys.schemas WHERE name = 'gold')
    EXEC('CREATE SCHEMA gold');
GO
IF NOT EXISTS (SELECT 1 FROM sys.schemas WHERE name = 'ops')
    EXEC('CREATE SCHEMA ops');
GO

IF OBJECT_ID('ops.source_registry', 'U') IS NULL
CREATE TABLE ops.source_registry (
    source_id            INT IDENTITY(1,1) PRIMARY KEY,
    source_code          VARCHAR(64) NOT NULL UNIQUE,
    source_name          VARCHAR(128) NOT NULL,
    source_type          VARCHAR(64) NOT NULL,
    origin_system        VARCHAR(128) NULL,
    lineage_mode         VARCHAR(32) NOT NULL DEFAULT 'system',
    is_active            BIT NOT NULL DEFAULT 1,
    created_at           DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    updated_at           DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

IF OBJECT_ID('ops.ingestion_batch', 'U') IS NULL
CREATE TABLE ops.ingestion_batch (
    batch_id             UNIQUEIDENTIFIER NOT NULL PRIMARY KEY DEFAULT NEWID(),
    source_id            INT NOT NULL,
    pipeline_name        VARCHAR(128) NOT NULL,
    layer_target         VARCHAR(16) NOT NULL,
    trigger_mode         VARCHAR(32) NOT NULL,
    source_object        VARCHAR(256) NULL,
    source_file_name     VARCHAR(512) NULL,
    source_file_sha256   VARCHAR(128) NULL,
    record_count         INT NULL,
    status               VARCHAR(32) NOT NULL DEFAULT 'received',
    received_at          DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    completed_at         DATETIME2 NULL,
    error_message        NVARCHAR(2000) NULL,
    CONSTRAINT FK_ingestion_batch_source
        FOREIGN KEY (source_id) REFERENCES ops.source_registry(source_id)
);
GO

IF OBJECT_ID('ops.document_registry', 'U') IS NULL
CREATE TABLE ops.document_registry (
    document_id          UNIQUEIDENTIFIER NOT NULL PRIMARY KEY DEFAULT NEWID(),
    batch_id             UNIQUEIDENTIFIER NOT NULL,
    file_name            VARCHAR(512) NOT NULL,
    file_type            VARCHAR(32) NOT NULL,
    storage_uri          VARCHAR(1024) NULL,
    uploader             VARCHAR(128) NULL,
    ai_detected_type     VARCHAR(128) NULL,
    ai_confidence        DECIMAL(5,2) NULL,
    extracted_summary    NVARCHAR(MAX) NULL,
    created_at           DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_document_registry_batch
        FOREIGN KEY (batch_id) REFERENCES ops.ingestion_batch(batch_id)
);
GO

IF OBJECT_ID('ops.ai_classification_event', 'U') IS NULL
CREATE TABLE ops.ai_classification_event (
    event_id             BIGINT IDENTITY(1,1) PRIMARY KEY,
    document_id          UNIQUEIDENTIFIER NOT NULL,
    proposed_entity      VARCHAR(128) NOT NULL,
    proposed_layer       VARCHAR(16) NOT NULL,
    proposed_tags        NVARCHAR(1000) NULL,
    rationale            NVARCHAR(MAX) NULL,
    confidence_score     DECIMAL(5,2) NULL,
    human_decision       VARCHAR(32) NULL,
    human_notes          NVARCHAR(1000) NULL,
    created_at           DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_ai_classification_document
        FOREIGN KEY (document_id) REFERENCES ops.document_registry(document_id)
);
GO

IF OBJECT_ID('bronze.rightangle_trade_raw', 'U') IS NULL
CREATE TABLE bronze.rightangle_trade_raw (
    bronze_trade_id      BIGINT IDENTITY(1,1) PRIMARY KEY,
    batch_id             UNIQUEIDENTIFIER NOT NULL,
    source_table         VARCHAR(128) NOT NULL DEFAULT 'dbo.RA_Trades',
    source_record_key    VARCHAR(128) NOT NULL,
    source_payload       NVARCHAR(MAX) NOT NULL,
    record_hash          VARCHAR(64) NOT NULL,
    ingested_at          DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    processed_flag       BIT NOT NULL DEFAULT 0,
    CONSTRAINT FK_bronze_trade_batch
        FOREIGN KEY (batch_id) REFERENCES ops.ingestion_batch(batch_id)
);
GO

IF OBJECT_ID('bronze.rightangle_schedule_raw', 'U') IS NULL
CREATE TABLE bronze.rightangle_schedule_raw (
    bronze_schedule_id   BIGINT IDENTITY(1,1) PRIMARY KEY,
    batch_id             UNIQUEIDENTIFIER NOT NULL,
    source_table         VARCHAR(128) NOT NULL DEFAULT 'dbo.RA_Schedules',
    source_record_key    VARCHAR(128) NOT NULL,
    source_payload       NVARCHAR(MAX) NOT NULL,
    record_hash          VARCHAR(64) NOT NULL,
    ingested_at          DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    processed_flag       BIT NOT NULL DEFAULT 0,
    CONSTRAINT FK_bronze_schedule_batch
        FOREIGN KEY (batch_id) REFERENCES ops.ingestion_batch(batch_id)
);
GO

IF OBJECT_ID('bronze.rightangle_invoice_raw', 'U') IS NULL
CREATE TABLE bronze.rightangle_invoice_raw (
    bronze_invoice_id    BIGINT IDENTITY(1,1) PRIMARY KEY,
    batch_id             UNIQUEIDENTIFIER NOT NULL,
    source_table         VARCHAR(128) NOT NULL DEFAULT 'dbo.RA_Invoices',
    source_record_key    VARCHAR(128) NOT NULL,
    source_payload       NVARCHAR(MAX) NOT NULL,
    record_hash          VARCHAR(64) NOT NULL,
    ingested_at          DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    processed_flag       BIT NOT NULL DEFAULT 0,
    CONSTRAINT FK_bronze_invoice_batch
        FOREIGN KEY (batch_id) REFERENCES ops.ingestion_batch(batch_id)
);
GO

IF OBJECT_ID('bronze.manual_intake_raw', 'U') IS NULL
CREATE TABLE bronze.manual_intake_raw (
    bronze_intake_id     BIGINT IDENTITY(1,1) PRIMARY KEY,
    batch_id             UNIQUEIDENTIFIER NOT NULL,
    document_id          UNIQUEIDENTIFIER NOT NULL,
    source_row_number    INT NULL,
    extracted_text       NVARCHAR(MAX) NULL,
    extracted_payload    NVARCHAR(MAX) NULL,
    ai_detected_entity   VARCHAR(128) NULL,
    ai_detected_tags     NVARCHAR(1000) NULL,
    ai_confidence        DECIMAL(5,2) NULL,
    lineage_reference    VARCHAR(256) NULL,
    ingested_at          DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    processed_flag       BIT NOT NULL DEFAULT 0,
    CONSTRAINT FK_bronze_intake_batch
        FOREIGN KEY (batch_id) REFERENCES ops.ingestion_batch(batch_id),
    CONSTRAINT FK_bronze_intake_document
        FOREIGN KEY (document_id) REFERENCES ops.document_registry(document_id)
);
GO

IF OBJECT_ID('silver.trade', 'U') IS NULL
CREATE TABLE silver.trade (
    trade_sk             BIGINT IDENTITY(1,1) PRIMARY KEY,
    source_trade_id      VARCHAR(128) NOT NULL UNIQUE,
    batch_id             UNIQUEIDENTIFIER NOT NULL,
    deal_id              VARCHAR(128) NOT NULL,
    trade_date           DATE NOT NULL,
    commodity_name       VARCHAR(128) NOT NULL,
    commodity_group      VARCHAR(64) NULL,
    deal_type            VARCHAR(64) NULL,
    buy_sell             VARCHAR(16) NOT NULL,
    signed_quantity      DECIMAL(18,4) NOT NULL,
    quantity             DECIMAL(18,4) NOT NULL,
    unit                 VARCHAR(32) NULL,
    price                DECIMAL(18,6) NULL,
    currency_code        CHAR(3) NULL,
    counterparty_name    VARCHAR(256) NULL,
    trader_name          VARCHAR(128) NULL,
    start_date           DATE NULL,
    end_date             DATE NULL,
    location_name        VARCHAR(256) NULL,
    trade_status         VARCHAR(64) NULL,
    total_value          DECIMAL(18,2) NULL,
    pnl_amount           DECIMAL(18,2) NULL,
    risk_limit           DECIMAL(18,2) NULL,
    source_system        VARCHAR(64) NOT NULL DEFAULT 'RightAngle',
    source_table         VARCHAR(128) NOT NULL DEFAULT 'dbo.RA_Trades',
    source_record_key    VARCHAR(128) NOT NULL,
    lineage_json         NVARCHAR(MAX) NULL,
    created_at           DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

IF OBJECT_ID('silver.schedule', 'U') IS NULL
CREATE TABLE silver.schedule (
    schedule_sk          BIGINT IDENTITY(1,1) PRIMARY KEY,
    source_schedule_id   VARCHAR(128) NOT NULL UNIQUE,
    batch_id             UNIQUEIDENTIFIER NOT NULL,
    deal_id              VARCHAR(128) NOT NULL,
    commodity_name       VARCHAR(128) NULL,
    pipeline_name        VARCHAR(128) NULL,
    origin_name          VARCHAR(256) NULL,
    destination_name     VARCHAR(256) NULL,
    quantity             DECIMAL(18,4) NULL,
    unit                 VARCHAR(32) NULL,
    schedule_date        DATE NULL,
    nomination_date      DATE NULL,
    movement_status      VARCHAR(64) NULL,
    tanker_id            VARCHAR(128) NULL,
    source_system        VARCHAR(64) NOT NULL DEFAULT 'RightAngle',
    source_table         VARCHAR(128) NOT NULL DEFAULT 'dbo.RA_Schedules',
    source_record_key    VARCHAR(128) NOT NULL,
    lineage_json         NVARCHAR(MAX) NULL,
    created_at           DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

IF OBJECT_ID('silver.invoice', 'U') IS NULL
CREATE TABLE silver.invoice (
    invoice_sk           BIGINT IDENTITY(1,1) PRIMARY KEY,
    source_invoice_id    VARCHAR(128) NOT NULL UNIQUE,
    batch_id             UNIQUEIDENTIFIER NOT NULL,
    deal_id              VARCHAR(128) NULL,
    counterparty_name    VARCHAR(256) NULL,
    commodity_name       VARCHAR(128) NULL,
    invoice_date         DATE NULL,
    due_date             DATE NULL,
    quantity             DECIMAL(18,4) NULL,
    price_per_unit       DECIMAL(18,6) NULL,
    subtotal_amount      DECIMAL(18,2) NULL,
    tax_amount           DECIMAL(18,2) NULL,
    total_amount         DECIMAL(18,2) NULL,
    currency_code        CHAR(3) NULL,
    invoice_status       VARCHAR(64) NULL,
    payment_reference    VARCHAR(128) NULL,
    source_system        VARCHAR(64) NOT NULL DEFAULT 'RightAngle',
    source_table         VARCHAR(128) NOT NULL DEFAULT 'dbo.RA_Invoices',
    source_record_key    VARCHAR(128) NOT NULL,
    lineage_json         NVARCHAR(MAX) NULL,
    created_at           DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

IF OBJECT_ID('silver.position_snapshot', 'U') IS NULL
CREATE TABLE silver.position_snapshot (
    position_sk          BIGINT IDENTITY(1,1) PRIMARY KEY,
    batch_id             UNIQUEIDENTIFIER NOT NULL,
    source_position_id   VARCHAR(128) NOT NULL,
    as_of_date           DATE NOT NULL,
    commodity_name       VARCHAR(128) NOT NULL,
    long_qty             DECIMAL(18,4) NOT NULL,
    short_qty            DECIMAL(18,4) NOT NULL,
    net_qty              DECIMAL(18,4) NOT NULL,
    avg_price            DECIMAL(18,6) NULL,
    mtm_value            DECIMAL(18,2) NULL,
    unrealized_pnl       DECIMAL(18,2) NULL,
    source_system        VARCHAR(64) NOT NULL DEFAULT 'RightAngle',
    source_table         VARCHAR(128) NOT NULL DEFAULT 'dbo.RA_Positions',
    source_record_key    VARCHAR(128) NOT NULL,
    lineage_json         NVARCHAR(MAX) NULL,
    created_at           DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

IF OBJECT_ID('silver.risk_snapshot', 'U') IS NULL
CREATE TABLE silver.risk_snapshot (
    risk_sk              BIGINT IDENTITY(1,1) PRIMARY KEY,
    batch_id             UNIQUEIDENTIFIER NOT NULL,
    source_risk_id       VARCHAR(128) NOT NULL,
    as_of_date           DATE NOT NULL,
    trader_name          VARCHAR(128) NOT NULL,
    trade_count          INT NULL,
    total_pnl            DECIMAL(18,2) NULL,
    value_at_risk        DECIMAL(18,2) NULL,
    risk_limit           DECIMAL(18,2) NULL,
    utilization_pct      DECIMAL(9,4) NULL,
    source_system        VARCHAR(64) NOT NULL DEFAULT 'RightAngle',
    source_table         VARCHAR(128) NOT NULL DEFAULT 'dbo.RA_RiskMetrics',
    source_record_key    VARCHAR(128) NOT NULL,
    lineage_json         NVARCHAR(MAX) NULL,
    created_at           DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

IF OBJECT_ID('ops.data_quality_issue', 'U') IS NULL
CREATE TABLE ops.data_quality_issue (
    issue_id             BIGINT IDENTITY(1,1) PRIMARY KEY,
    batch_id             UNIQUEIDENTIFIER NOT NULL,
    layer_name           VARCHAR(16) NOT NULL,
    entity_name          VARCHAR(128) NOT NULL,
    source_record_key    VARCHAR(128) NULL,
    rule_code            VARCHAR(64) NOT NULL,
    severity             VARCHAR(16) NOT NULL,
    issue_message        NVARCHAR(1000) NOT NULL,
    issue_status         VARCHAR(32) NOT NULL DEFAULT 'open',
    detected_at          DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_quality_issue_batch
        FOREIGN KEY (batch_id) REFERENCES ops.ingestion_batch(batch_id)
);
GO

IF OBJECT_ID('gold.mvt_movement_fact', 'U') IS NULL
CREATE TABLE gold.mvt_movement_fact (
    movement_fact_sk     BIGINT IDENTITY(1,1) PRIMARY KEY,
    deal_id              VARCHAR(128) NOT NULL,
    schedule_id          VARCHAR(128) NOT NULL,
    commodity_name       VARCHAR(128) NULL,
    pipeline_name        VARCHAR(128) NULL,
    origin_name          VARCHAR(256) NULL,
    destination_name     VARCHAR(256) NULL,
    schedule_date        DATE NULL,
    movement_status      VARCHAR(64) NULL,
    scheduled_quantity   DECIMAL(18,4) NULL,
    trade_value          DECIMAL(18,2) NULL,
    invoice_amount       DECIMAL(18,2) NULL,
    lineage_json         NVARCHAR(MAX) NULL,
    refreshed_at         DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

IF OBJECT_ID('gold.trader_position_mart', 'U') IS NULL
CREATE TABLE gold.trader_position_mart (
    trader_position_sk   BIGINT IDENTITY(1,1) PRIMARY KEY,
    as_of_date           DATE NOT NULL,
    commodity_name       VARCHAR(128) NOT NULL,
    net_qty              DECIMAL(18,4) NULL,
    mtm_value            DECIMAL(18,2) NULL,
    unrealized_pnl       DECIMAL(18,2) NULL,
    active_trade_count   INT NULL,
    lineage_json         NVARCHAR(MAX) NULL,
    refreshed_at         DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

IF OBJECT_ID('gold.credit_exposure_mart', 'U') IS NULL
CREATE TABLE gold.credit_exposure_mart (
    credit_exposure_sk   BIGINT IDENTITY(1,1) PRIMARY KEY,
    counterparty_name    VARCHAR(256) NOT NULL,
    commodity_name       VARCHAR(128) NULL,
    open_trade_value     DECIMAL(18,2) NULL,
    invoiced_amount      DECIMAL(18,2) NULL,
    overdue_amount       DECIMAL(18,2) NULL,
    utilization_pct      DECIMAL(9,4) NULL,
    lineage_json         NVARCHAR(MAX) NULL,
    refreshed_at         DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

IF OBJECT_ID('gold.executive_pipeline_health', 'U') IS NULL
CREATE TABLE gold.executive_pipeline_health (
    health_sk            BIGINT IDENTITY(1,1) PRIMARY KEY,
    snapshot_at          DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    source_name          VARCHAR(128) NOT NULL,
    bronze_status        VARCHAR(32) NOT NULL,
    silver_status        VARCHAR(32) NOT NULL,
    gold_status          VARCHAR(32) NOT NULL,
    records_processed    INT NULL,
    open_quality_issues  INT NULL,
    lineage_json         NVARCHAR(MAX) NULL
);
GO

CREATE OR ALTER VIEW gold.v_rightangle_trade_flow AS
SELECT
    t.deal_id,
    t.trade_date,
    t.commodity_name,
    t.counterparty_name,
    t.trader_name,
    s.source_schedule_id AS schedule_id,
    s.pipeline_name,
    s.origin_name,
    s.destination_name,
    i.source_invoice_id AS invoice_id,
    i.total_amount,
    t.total_value,
    t.pnl_amount
FROM silver.trade t
LEFT JOIN silver.schedule s
    ON s.deal_id = t.deal_id
LEFT JOIN silver.invoice i
    ON i.deal_id = t.deal_id;
GO

/*
Example transformation rules
1. buy_sell -> signed_quantity
2. invoice due date must be >= invoice date
3. quantity * price checked against total value
4. orphan schedule/invoice records logged to ops.data_quality_issue
5. Excel/PDF uploads remain in bronze.manual_intake_raw until AI + human review approves target entity
*/
