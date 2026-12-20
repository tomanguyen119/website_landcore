-- LandBase DEMO tenant only (dữ liệu mẫu cho ảnh chụp website LandCore) – NEVER run on a real tenant.
-- The seed replays business dates through the simulated API clock (lib.at → libfaketime), so every business date (hold time, quotation,
-- deposit due date, receipt date, contract approval / signing date…) is historical. A few technical columns are written with
-- SYSUTCDATETIME() by SQL Server itself and therefore carry the real run time; the report views read three of them
-- (sales status history, lead creation, customer creation). This script aligns those technical timestamps with the business
-- dates already stored, so the monthly charts show the 9-month history the seed actually simulated. Nothing else is changed.
--
--   sqlcmd … -d LandBase_dev -i backdate-landbase-demo.sql        (as sa; sets the RLS session context of tenant 1 = DEMO)
SET NOCOUNT ON; SET QUOTED_IDENTIFIER ON; SET ANSI_NULLS ON; SET ANSI_PADDING ON; SET ANSI_WARNINGS ON; SET ARITHABORT ON; SET CONCAT_NULL_YIELDS_NULL ON;
EXEC sp_set_session_context N'TenantId', 1;
EXEC sp_set_session_context N'LegalEntityIds', N'1,2,3';
DECLARE @now datetime2 = SYSUTCDATETIME();

-- 1. Sales status history → the business time of the source document
UPDATE h SET CreatedAt = x.BizAt
FROM sal.TransactionStatusHistory h
CROSS APPLY (SELECT CASE
    WHEN h.ToStatus = 'HOLD'               THEN (SELECT HeldAt FROM sal.Hold WHERE Id = h.SourceId)
    WHEN h.ToStatus = 'EXPIRED'            THEN (SELECT ExpiresAt FROM sal.Hold WHERE Id = h.SourceId)
    WHEN h.ToStatus = 'BOOKED'             THEN (SELECT DATEADD(HOUR, 3, CAST(DATEADD(DAY, -3, DueDate) AS datetime2)) FROM sal.Deposit WHERE Id = h.SourceId)
    WHEN h.ToStatus = 'DEPOSITED'          THEN (SELECT MIN(DATEADD(HOUR, 9, CAST(r.ReceivedDate AS datetime2))) FROM pay.ReceiptVoucher r
                                                 WHERE r.TransactionId = h.TransactionId AND r.Status = 'CONFIRMED')
    WHEN h.ToStatus = 'CONTRACT_DRAFTING'  THEN (SELECT DATEADD(HOUR, -5, SubmittedAt) FROM ctr.Contract WHERE Id = h.SourceId)
    WHEN h.ToStatus = 'CONTRACT_SIGNED'    THEN (SELECT DATEADD(HOUR, 8, CAST(SignedDate AS datetime2)) FROM ctr.Contract WHERE Id = h.SourceId)
    END AS BizAt) x
WHERE x.BizAt IS NOT NULL AND x.BizAt < @now AND h.CreatedAt > x.BizAt;

-- rows still on the run time (e.g. a contract drafted but not submitted, a cancellation): one day after the previous event of the deal
UPDATE h SET CreatedAt = p.PrevAt
FROM sal.TransactionStatusHistory h
CROSS APPLY (SELECT DATEADD(DAY, 1, MAX(h2.CreatedAt)) AS PrevAt FROM sal.TransactionStatusHistory h2
             WHERE h2.TransactionId = h.TransactionId AND h2.Id < h.Id) p
WHERE h.CreatedAt > DATEADD(HOUR, -12, @now) AND p.PrevAt IS NOT NULL AND p.PrevAt < DATEADD(HOUR, -12, @now);

-- 2. Leads: creation spread over the last 9 months
;-- deterministic and idempotent: every lead, statuses mixed across months (pseudo-random order), density growing towards today (sqrt curve)
WITH l AS (SELECT Id, CreatedAt, ROW_NUMBER() OVER (ORDER BY (Id * 7919) % 997, Id) AS rn, COUNT(*) OVER () AS n FROM crm.Lead)
UPDATE l SET CreatedAt = DATEADD(MINUTE, (rn * 397) % 540, DATEADD(DAY, -270 + CAST(266 * SQRT(CAST(rn AS float) / n) AS int), CAST(CAST(@now AS date) AS datetime2)));

-- 3. Customers: created before their first deal (or spread over the year when they have none)
UPDATE c SET CreatedAt = COALESCE(DATEADD(DAY, -12, (SELECT MIN(h.HeldAt) FROM sal.Hold h JOIN sal.[Transaction] t ON t.Id = h.TransactionId WHERE t.PrimaryCustomerId = c.Id)),
                                  DATEADD(DAY, -300 + (c.Id * 37) % 290, @now))
FROM crm.Customer c WHERE c.CreatedAt > DATEADD(DAY, -2, @now);

-- (customer-service tickets are not touched: their trigger TR_Ticket_Transition guards every change of their timestamps.)

SELECT 'status history by month' AS what, FORMAT(DATEADD(HOUR, 7, CreatedAt), 'yyyy-MM') AS m, COUNT(*) AS n FROM sal.TransactionStatusHistory GROUP BY FORMAT(DATEADD(HOUR, 7, CreatedAt), 'yyyy-MM') ORDER BY m;
