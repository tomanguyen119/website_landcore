-- LandBase DEMO tenant only (dữ liệu mẫu cho ảnh chụp website LandCore) – NEVER run on a real tenant.
-- Phase 10 (realism), part 2 – run AFTER `LB_SALES_REALISM=1 seed-landbase-demo.mjs sales` and AFTER backdate-landbase-demo.sql.
--
-- The seed replays business dates through the simulated API clock, but SQL Server writes its own SYSUTCDATETIME() into the technical
-- CreatedAt columns (and the API expires lapsed holds lazily, at real time). Detail pages then show "Lập / Soạn 20/12" after "Duyệt 05/12".
-- This script only moves technical timestamps back onto the business dates already stored, so every trail reads in order:
-- created → submitted → reviewed → approved → signed → verified. No amount, status, allocation or business date is changed,
-- except section 1 which re-times two lapsed October holds of the realism wave by a few days (whole trail moved together).
--
--   sqlcmd … -d LandBase_dev -i phase-10-realism.sql        (as sa; RLS session context of tenant 1 = DEMO). Idempotent.
SET NOCOUNT ON; SET QUOTED_IDENTIFIER ON; SET ANSI_NULLS ON; SET ANSI_PADDING ON; SET ANSI_WARNINGS ON; SET ARITHABORT ON; SET CONCAT_NULL_YIELDS_NULL ON;
EXEC sp_set_session_context N'TenantId', 1;
EXEC sp_set_session_context N'LegalEntityIds', N'1,2,3';
DECLARE @now datetime2 = SYSUTCDATETIME();
DECLARE @run datetime2 = '2026-12-20T15:00:00';   -- the seed ran after this instant (real time): anything later on a historical record is technical

-- The state-machine triggers also freeze closed documents as a whole (e.g. "a closed hold cannot change"). They guard business fields; here only
-- technical timestamps move, so they are switched off for the duration of this script and always switched back on (see the CATCH below).
DECLARE @trg TABLE (n int IDENTITY, tbl nvarchar(200), trg nvarchar(200));
INSERT @trg (tbl, trg) SELECT QUOTENAME(OBJECT_SCHEMA_NAME(parent_id)) + '.' + QUOTENAME(OBJECT_NAME(parent_id)), QUOTENAME(OBJECT_SCHEMA_NAME(parent_id)) + '.' + QUOTENAME(name)
FROM sys.triggers WHERE parent_class = 1 AND is_disabled = 0 AND OBJECT_SCHEMA_NAME(parent_id) + '.' + OBJECT_NAME(parent_id) IN
  ('sal.Hold', 'sal.Transaction', 'sal.Quotation', 'sal.Deposit', 'sal.Cancellation', 'sal.PromotionReservation', 'pay.ReceiptVoucher', 'col.Installment',
   'ctr.Contract', 'ctr.ContractTemplate', 'hdo.HandoverPlan', 'hdo.HandoverItem', 'bud.Budget', 'pur.PurchaseRequest', 'pur.PurchaseOrder', 'fin.PaymentRequest',
   'gl.JournalEntry', 'agy.AgencyContract', 'agy.CommissionPolicy', 'prop.PriceListVersion', 'ivm.AnalyticsSnapshot', 'cs.Ticket');
DECLARE @i int = 1, @n int = (SELECT COUNT(*) FROM @trg), @ddl nvarchar(600);
WHILE @i <= @n BEGIN SELECT @ddl = N'DISABLE TRIGGER ' + trg + N' ON ' + tbl FROM @trg WHERE n = @i; EXEC (@ddl); SET @i += 1; END;
DECLARE @err nvarchar(4000) = NULL;
BEGIN TRY

------------------------------------------------------------------------------------------------------------------------------------------------
-- 1. Two October holds of the realism wave (HOLD-only deals that lapsed) start a little earlier, so one lapse falls in October, not November.
--    Every timestamp of those deals moves by the same number of days (hold, transaction, history, parties, unit status history).
------------------------------------------------------------------------------------------------------------------------------------------------
DECLARE @shift TABLE (TransactionId bigint PRIMARY KEY, Days int);
INSERT @shift SELECT h.TransactionId, CASE CAST(h.HeldAt AS date) WHEN '2026-10-06' THEN -5 WHEN '2026-10-15' THEN -17 END
FROM sal.Hold h JOIN sal.[Transaction] t ON t.Id = h.TransactionId
WHERE t.Id > 136 AND t.Status = 'EXPIRED' AND CAST(h.HeldAt AS date) IN ('2026-10-06', '2026-10-15');   -- idempotent: shifted holds no longer match
UPDATE h SET HeldAt = DATEADD(DAY, s.Days, HeldAt), ExpiresAt = DATEADD(DAY, s.Days, ExpiresAt), CreatedAt = DATEADD(DAY, s.Days, h.HeldAt)
FROM sal.Hold h JOIN @shift s ON s.TransactionId = h.TransactionId;
UPDATE x SET CreatedAt = DATEADD(DAY, s.Days, x.CreatedAt) FROM sal.TransactionStatusHistory x JOIN @shift s ON s.TransactionId = x.TransactionId WHERE x.CreatedAt < @run;
UPDATE p SET ValidFrom = DATEADD(DAY, s.Days, p.ValidFrom) FROM sal.TransactionParty p JOIN @shift s ON s.TransactionId = p.TransactionId WHERE p.ValidFrom < @run;
UPDATE x SET EffectiveAt = DATEADD(DAY, s.Days, x.EffectiveAt) FROM prop.PropertyStatusHistory x JOIN @shift s ON s.TransactionId = x.TransactionId WHERE x.EffectiveAt < @run;

------------------------------------------------------------------------------------------------------------------------------------------------
-- 2. Lapsed holds: the lapse happened at the expiry time, not when the API noticed it.
------------------------------------------------------------------------------------------------------------------------------------------------
UPDATE h SET ClosedAt = h.ExpiresAt FROM sal.Hold h WHERE h.Status = 'EXPIRED' AND h.ClosedAt > h.ExpiresAt AND h.ExpiresAt < @now;
UPDATE x SET CreatedAt = h.ExpiresAt
FROM sal.TransactionStatusHistory x JOIN sal.Hold h ON h.TransactionId = x.TransactionId AND h.Status = 'EXPIRED'
WHERE x.ToStatus = 'EXPIRED' AND x.CreatedAt > h.ExpiresAt;
UPDATE x SET EffectiveAt = h.ExpiresAt
FROM prop.PropertyStatusHistory x JOIN sal.Hold h ON h.TransactionId = x.TransactionId AND h.Status = 'EXPIRED'
WHERE x.DimensionCode = 'SALES' AND x.FromStatus = 'HOLD' AND x.ToStatus = 'AVAILABLE' AND x.EffectiveAt > h.ExpiresAt;
UPDATE t SET StatusChangedAt = h.ExpiresAt
FROM sal.[Transaction] t JOIN sal.Hold h ON h.TransactionId = t.Id WHERE t.Status = 'EXPIRED' AND h.Status = 'EXPIRED' AND t.StatusChangedAt > h.ExpiresAt;

------------------------------------------------------------------------------------------------------------------------------------------------
-- 3. Sales documents: created when the business event happened.
------------------------------------------------------------------------------------------------------------------------------------------------
-- transaction status changes: the time of its last status-history row
UPDATE t SET StatusChangedAt = x.LastAt
FROM sal.[Transaction] t CROSS APPLY (SELECT MAX(CreatedAt) AS LastAt FROM sal.TransactionStatusHistory WHERE TransactionId = t.Id) x
WHERE x.LastAt IS NOT NULL AND t.StatusChangedAt > DATEADD(MINUTE, 5, x.LastAt) AND t.StatusChangedAt > @run;
-- transaction = first hold
UPDATE t SET CreatedAt = x.FirstAt
FROM sal.[Transaction] t CROSS APPLY (SELECT MIN(CreatedAt) AS FirstAt FROM sal.TransactionStatusHistory WHERE TransactionId = t.Id) x
WHERE x.FirstAt IS NOT NULL AND t.CreatedAt > x.FirstAt;
UPDATE h SET CreatedAt = h.HeldAt FROM sal.Hold h WHERE h.CreatedAt > h.HeldAt;
UPDATE p SET CreatedAt = p.ValidFrom FROM sal.TransactionParty p WHERE p.CreatedAt > p.ValidFrom;
UPDATE q SET CreatedAt = q.CalculatedAt FROM sal.Quotation q WHERE q.CalculatedAt IS NOT NULL AND q.CreatedAt > q.CalculatedAt;
UPDATE l SET CreatedAt = q.CreatedAt FROM sal.QuotationPolicyLine l JOIN sal.Quotation q ON q.Id = l.QuotationId WHERE l.CreatedAt > q.CreatedAt;
UPDATE r SET CreatedAt = COALESCE(q.CreatedAt, r.ConfirmedAt)
FROM sal.PromotionReservation r LEFT JOIN sal.Quotation q ON q.Id = r.QuotationId
WHERE r.CreatedAt > COALESCE(q.CreatedAt, r.ConfirmedAt);
-- deposit agreement: when the deal was booked (status history BOOKED), else 3 days before its due date
UPDATE d SET CreatedAt = COALESCE(b.BookedAt, DATEADD(HOUR, 3, CAST(DATEADD(DAY, -3, d.DueDate) AS datetime2)))
FROM sal.Deposit d
OUTER APPLY (SELECT MIN(CreatedAt) AS BookedAt FROM sal.TransactionStatusHistory x WHERE x.TransactionId = d.TransactionId AND x.ToStatus = 'BOOKED') b
WHERE d.CreatedAt > COALESCE(b.BookedAt, DATEADD(HOUR, 3, CAST(DATEADD(DAY, -3, d.DueDate) AS datetime2)));
UPDATE c SET CreatedAt = DATEADD(HOUR, -2, c.SubmittedAt) FROM sal.Cancellation c WHERE c.SubmittedAt IS NOT NULL AND c.CreatedAt > c.SubmittedAt;
-- receipts entered later for money that arrived on an earlier business date (e.g. the portal customer's April deposit): confirmed that afternoon;
-- the allocation and the paid installment follow the confirmation
DECLARE @late TABLE (Id bigint PRIMARY KEY, At datetime2);
INSERT @late SELECT Id, DATEADD(MINUTE, 8 * 60 + Id % 50, CAST(ReceivedDate AS datetime2)) FROM pay.ReceiptVoucher
WHERE Status = 'CONFIRMED' AND ConfirmedAt > @run AND CAST(ReceivedDate AS datetime2) < DATEADD(DAY, -1, @run);
UPDATE r SET ConfirmedAt = l.At FROM pay.ReceiptVoucher r JOIN @late l ON l.Id = r.Id;
UPDATE a SET AllocatedAt = l.At FROM col.InstallmentAllocation a JOIN @late l ON l.Id = a.ReceiptVoucherId WHERE a.AllocatedAt > l.At;
UPDATE i SET PaidAt = x.LastAt FROM col.Installment i
  CROSS APPLY (SELECT MAX(a.AllocatedAt) AS LastAt FROM col.InstallmentAllocation a WHERE a.InstallmentId = i.Id AND a.IsDeleted = 0) x
  WHERE i.PaidAt > @run AND x.LastAt < @run;
-- receipts: recorded on the morning money arrived (≤ the confirmation by the second person)
UPDATE r SET CreatedAt = x.At
FROM pay.ReceiptVoucher r
CROSS APPLY (SELECT CASE WHEN r.ConfirmedAt IS NOT NULL AND r.ConfirmedAt < DATEADD(DAY, 2, CAST(r.ReceivedDate AS datetime2)) THEN DATEADD(MINUTE, -(20 + 7 * (r.Id % 9)), r.ConfirmedAt)
                         ELSE DATEADD(MINUTE, 7 * (r.Id % 9), DATEADD(HOUR, 2, CAST(r.ReceivedDate AS datetime2))) END AS At) x
WHERE CAST(r.ReceivedDate AS datetime2) < DATEADD(DAY, -1, @run) AND r.CreatedAt > x.At;
UPDATE a SET CreatedAt = a.AllocatedAt FROM col.InstallmentAllocation a WHERE a.CreatedAt > a.AllocatedAt;

------------------------------------------------------------------------------------------------------------------------------------------------
-- 4. Contracts: draft → checks → legal review → approval → signing (recorded the afternoon of the signing day) → verification next morning.
------------------------------------------------------------------------------------------------------------------------------------------------
UPDATE c SET CreatedAt = x.DraftAt
FROM ctr.Contract c
CROSS APPLY (SELECT COALESCE(DATEADD(HOUR, -25, c.SubmittedAt),
                             (SELECT MIN(h.CreatedAt) FROM sal.TransactionStatusHistory h WHERE h.TransactionId = c.TransactionId AND h.ToStatus = 'CONTRACT_DRAFTING')) AS DraftAt) x
WHERE x.DraftAt IS NOT NULL AND c.CreatedAt > x.DraftAt;
-- the sales history row "contract drafting" is the moment the draft was created
UPDATE h SET CreatedAt = c.CreatedAt
FROM sal.TransactionStatusHistory h JOIN ctr.Contract c ON c.Id = h.SourceId AND c.TransactionId = h.TransactionId
WHERE h.ToStatus = 'CONTRACT_DRAFTING' AND h.CreatedAt > c.CreatedAt;
UPDATE c SET SignedRecordedAt = DATEADD(HOUR, 8, CAST(c.SignedDate AS datetime2))     -- 15:00 Vietnam time on the signing day
FROM ctr.Contract c WHERE c.SignedDate IS NOT NULL AND c.SignedRecordedAt > DATEADD(HOUR, 8, CAST(c.SignedDate AS datetime2))
  AND (c.SignedVerifiedAt IS NULL OR c.SignedVerifiedAt > DATEADD(HOUR, 8, CAST(c.SignedDate AS datetime2)));
UPDATE v SET CreatedAt = c.CreatedAt FROM ctr.ContractVersion v JOIN ctr.Contract c ON c.Id = v.ContractId WHERE v.VersionNo = 1 AND v.CreatedAt > c.CreatedAt;
-- automatic checks: before the submission for legal review, or on the signing afternoon for the run made at signing
UPDATE k SET CreatedAt = x.At
FROM ctr.ContractCheck k JOIN ctr.Contract c ON c.Id = k.ContractId
CROSS APPLY (SELECT CASE WHEN c.SignedDate IS NOT NULL AND k.AsOfDate = c.SignedDate AND c.SignedRecordedAt IS NOT NULL THEN DATEADD(MINUTE, -10, c.SignedRecordedAt)
                         WHEN c.SubmittedAt IS NOT NULL THEN DATEADD(MINUTE, -20, c.SubmittedAt)
                         ELSE DATEADD(HOUR, 1, c.CreatedAt) END AS At) x
WHERE k.CreatedAt > x.At AND k.CreatedAt > @run;
UPDATE t SET CreatedAt = DATEADD(HOUR, -2, t.SubmittedAt) FROM ctr.ContractTemplate t WHERE t.SubmittedAt IS NOT NULL AND t.CreatedAt > t.SubmittedAt;
-- documents uploaded for a contract (draft / signed scan): the day they were attached
UPDATE d SET CreatedAt = c.CreatedAt FROM doc.Document d JOIN ctr.ContractVersion v ON v.DocumentId = d.Id JOIN ctr.Contract c ON c.Id = v.ContractId WHERE d.CreatedAt > c.CreatedAt;
UPDATE d SET CreatedAt = c.SignedRecordedAt FROM doc.Document d JOIN ctr.Contract c ON c.SignedDocumentId = d.Id WHERE c.SignedRecordedAt IS NOT NULL AND d.CreatedAt > c.SignedRecordedAt;
UPDATE dv SET CreatedAt = d.CreatedAt FROM doc.DocumentVersion dv JOIN doc.Document d ON d.Id = dv.DocumentId WHERE dv.VersionNo = 1 AND dv.CreatedAt > d.CreatedAt;

-- payment schedules / installments: created with the quotation (first schedule) or at signing (contract schedule)
UPDATE s SET CreatedAt = x.At
FROM col.PaymentSchedule s
CROSS APPLY (SELECT COALESCE((SELECT DATEADD(HOUR, 1, c.SignedRecordedAt) FROM ctr.Contract c WHERE c.Id = s.ContractId),
                             (SELECT MIN(h.CreatedAt) FROM sal.TransactionStatusHistory h WHERE h.TransactionId = s.TransactionId AND h.ToStatus IN ('BOOKED', 'QUOTED')),
                             (SELECT MIN(h.CreatedAt) FROM sal.TransactionStatusHistory h WHERE h.TransactionId = s.TransactionId)) AS At) x
WHERE x.At IS NOT NULL AND s.CreatedAt > x.At AND s.CreatedAt > @run;
-- a schedule exists before the first money is allocated to it (the deposit installment is paid before the contract is signed)
UPDATE s SET CreatedAt = DATEADD(HOUR, -1, x.FirstPaid)
FROM col.PaymentSchedule s CROSS APPLY (SELECT MIN(i.PaidAt) AS FirstPaid FROM col.Installment i WHERE i.ScheduleId = s.Id) x
WHERE x.FirstPaid IS NOT NULL AND s.CreatedAt > DATEADD(HOUR, -1, x.FirstPaid);
UPDATE i SET CreatedAt = s.CreatedAt FROM col.Installment i JOIN col.PaymentSchedule s ON s.Id = i.ScheduleId WHERE i.CreatedAt > s.CreatedAt;

------------------------------------------------------------------------------------------------------------------------------------------------
-- 5. Approval workflows: instance created at submission, each task when the previous step finished, history rows at the act they record.
------------------------------------------------------------------------------------------------------------------------------------------------
UPDATE w SET CreatedAt = w.SubmittedAt FROM wf.WorkflowInstance w WHERE w.SubmittedAt IS NOT NULL AND w.CreatedAt > w.SubmittedAt;
UPDATE k SET CreatedAt = x.At
FROM wf.WorkflowTask k JOIN wf.WorkflowInstance w ON w.Id = k.InstanceId
CROSS APPLY (SELECT COALESCE((SELECT MAX(p.ActedAt) FROM wf.WorkflowTask p WHERE p.InstanceId = k.InstanceId AND p.StepNo < k.StepNo AND p.ActedAt IS NOT NULL), w.SubmittedAt) AS At) x
WHERE x.At IS NOT NULL AND k.CreatedAt > x.At AND (k.ActedAt IS NULL OR x.At <= k.ActedAt);
-- reminders / escalations the worker sent (at real time) for a task that the replay had already acted on: sent the hour before the act
UPDATE k SET RemindedAt = CASE WHEN k.RemindedAt > k.ActedAt THEN DATEADD(HOUR, -2, k.ActedAt) ELSE k.RemindedAt END,
             EscalatedAt = CASE WHEN k.EscalatedAt > k.ActedAt THEN DATEADD(HOUR, -1, k.ActedAt) ELSE k.EscalatedAt END
FROM wf.WorkflowTask k WHERE k.ActedAt IS NOT NULL AND (k.RemindedAt > k.ActedAt OR k.EscalatedAt > k.ActedAt);
UPDATE h SET CreatedAt = x.At
FROM wf.WorkflowHistory h JOIN wf.WorkflowInstance w ON w.Id = h.InstanceId LEFT JOIN wf.WorkflowTask k ON k.Id = h.TaskId
CROSS APPLY (SELECT CASE h.Action WHEN 'SUBMIT' THEN w.SubmittedAt WHEN 'COMPLETE' THEN w.CompletedAt WHEN 'ESCALATE' THEN k.EscalatedAt WHEN 'REMIND' THEN k.RemindedAt
                         ELSE k.ActedAt END AS At) x
WHERE x.At IS NOT NULL AND h.CreatedAt > DATEADD(MINUTE, 1, x.At);

DECLARE @wfFirst TABLE (DocumentType nvarchar(60), DocumentId bigint, FirstAt datetime2, PRIMARY KEY (DocumentType, DocumentId));
INSERT @wfFirst SELECT DocumentType, DocumentId, MIN(SubmittedAt) FROM wf.WorkflowInstance WHERE SubmittedAt IS NOT NULL GROUP BY DocumentType, DocumentId;
-- back-office approvals the replay made within seconds of the submission: the approvers act over the working day instead
-- (step n about n × 1 h 35 after the submission); the approved document carries the same time.
DECLARE @spread TABLE (InstanceId bigint PRIMARY KEY, DocumentType nvarchar(60), DocumentId bigint, SubmittedAt datetime2);
INSERT @spread SELECT Id, DocumentType, DocumentId, SubmittedAt FROM wf.WorkflowInstance
WHERE Status = 'APPROVED' AND CompletedAt IS NOT NULL AND DATEDIFF(SECOND, SubmittedAt, CompletedAt) < 120 AND SubmittedAt < DATEADD(DAY, -1, @run)
  AND DocumentType IN ('HANDOVER_PLAN', 'BUDGET', 'PURCHASE_REQUEST', 'PAYMENT_REQUEST', 'AGENCY_CONTRACT', 'AGENCY_COMMISSION_POLICY', 'CONTRACT_TEMPLATE');
UPDATE k SET ActedAt = DATEADD(MINUTE, 95 * k.StepNo + 7 * (k.Id % 5), s.SubmittedAt)
FROM wf.WorkflowTask k JOIN @spread s ON s.InstanceId = k.InstanceId WHERE k.ActedAt IS NOT NULL;
UPDATE w SET CompletedAt = x.LastAt FROM wf.WorkflowInstance w JOIN @spread s ON s.InstanceId = w.Id
  CROSS APPLY (SELECT MAX(ActedAt) AS LastAt FROM wf.WorkflowTask k WHERE k.InstanceId = w.Id) x WHERE x.LastAt IS NOT NULL;
UPDATE h SET CreatedAt = CASE h.Action WHEN 'COMPLETE' THEN w.CompletedAt ELSE k.ActedAt END
FROM wf.WorkflowHistory h JOIN @spread s ON s.InstanceId = h.InstanceId JOIN wf.WorkflowInstance w ON w.Id = h.InstanceId LEFT JOIN wf.WorkflowTask k ON k.Id = h.TaskId
WHERE h.Action IN ('APPROVE', 'COMPLETE') AND (h.Action = 'COMPLETE' OR k.ActedAt IS NOT NULL);
UPDATE k SET CreatedAt = COALESCE((SELECT MAX(p.ActedAt) FROM wf.WorkflowTask p WHERE p.InstanceId = k.InstanceId AND p.StepNo < k.StepNo), s.SubmittedAt)
FROM wf.WorkflowTask k JOIN @spread s ON s.InstanceId = k.InstanceId;
UPDATE d SET ApprovedAt = w.CompletedAt FROM hdo.HandoverPlan d JOIN wf.WorkflowInstance w ON w.DocumentId = d.Id JOIN @spread s ON s.InstanceId = w.Id WHERE s.DocumentType = 'HANDOVER_PLAN';
UPDATE d SET ApprovedAt = w.CompletedAt FROM bud.Budget d JOIN wf.WorkflowInstance w ON w.DocumentId = d.Id JOIN @spread s ON s.InstanceId = w.Id WHERE s.DocumentType = 'BUDGET';
UPDATE d SET ApprovedAt = w.CompletedAt FROM pur.PurchaseRequest d JOIN wf.WorkflowInstance w ON w.DocumentId = d.Id JOIN @spread s ON s.InstanceId = w.Id WHERE s.DocumentType = 'PURCHASE_REQUEST';
UPDATE d SET ApprovedAt = w.CompletedAt FROM fin.PaymentRequest d JOIN wf.WorkflowInstance w ON w.DocumentId = d.Id JOIN @spread s ON s.InstanceId = w.Id WHERE s.DocumentType = 'PAYMENT_REQUEST';
UPDATE d SET ApprovedAt = w.CompletedAt FROM agy.AgencyContract d JOIN wf.WorkflowInstance w ON w.DocumentId = d.Id JOIN @spread s ON s.InstanceId = w.Id WHERE s.DocumentType = 'AGENCY_CONTRACT';
UPDATE d SET ApprovedAt = w.CompletedAt FROM agy.CommissionPolicy d JOIN wf.WorkflowInstance w ON w.DocumentId = d.Id JOIN @spread s ON s.InstanceId = w.Id WHERE s.DocumentType = 'AGENCY_COMMISSION_POLICY';
UPDATE d SET ApprovedAt = w.CompletedAt FROM ctr.ContractTemplate d JOIN wf.WorkflowInstance w ON w.DocumentId = d.Id JOIN @spread s ON s.InstanceId = w.Id WHERE s.DocumentType = 'CONTRACT_TEMPLATE';

-- parallel approvers of one step: the others are skipped at the moment one of them approves; the workflow completes then
DECLARE @skip TABLE (TaskId bigint PRIMARY KEY, At datetime2, InstanceId bigint);
INSERT @skip SELECT k.Id, a.At, k.InstanceId FROM wf.WorkflowTask k
CROSS APPLY (SELECT MAX(p.ActedAt) AS At FROM wf.WorkflowTask p WHERE p.InstanceId = k.InstanceId AND p.StepNo = k.StepNo AND p.Status <> 'SKIPPED' AND p.ActedAt IS NOT NULL) a
WHERE k.Status = 'SKIPPED' AND a.At IS NOT NULL AND k.ActedAt <> a.At AND k.InstanceId IN (SELECT InstanceId FROM wf.WorkflowTask GROUP BY InstanceId)
  AND EXISTS (SELECT 1 FROM wf.WorkflowInstance w WHERE w.Id = k.InstanceId AND w.DocumentType IN
      ('HANDOVER_PLAN', 'BUDGET', 'PURCHASE_REQUEST', 'PAYMENT_REQUEST', 'AGENCY_CONTRACT', 'AGENCY_COMMISSION_POLICY', 'CONTRACT_TEMPLATE'));
UPDATE k SET ActedAt = s.At FROM wf.WorkflowTask k JOIN @skip s ON s.TaskId = k.Id;
UPDATE h SET CreatedAt = s.At FROM wf.WorkflowHistory h JOIN @skip s ON s.TaskId = h.TaskId;
UPDATE w SET CompletedAt = x.LastAt FROM wf.WorkflowInstance w
  CROSS APPLY (SELECT MAX(ActedAt) AS LastAt FROM wf.WorkflowTask k WHERE k.InstanceId = w.Id) x
  WHERE w.Id IN (SELECT InstanceId FROM @skip) AND w.CompletedAt <> x.LastAt;
UPDATE h SET CreatedAt = w.CompletedAt FROM wf.WorkflowHistory h JOIN wf.WorkflowInstance w ON w.Id = h.InstanceId WHERE h.Action = 'COMPLETE' AND w.Id IN (SELECT InstanceId FROM @skip);
UPDATE d SET ApprovedAt = w.CompletedAt FROM hdo.HandoverPlan d JOIN wf.WorkflowInstance w ON w.DocumentType = 'HANDOVER_PLAN' AND w.DocumentId = d.Id WHERE w.Id IN (SELECT InstanceId FROM @skip);
UPDATE d SET ApprovedAt = w.CompletedAt FROM bud.Budget d JOIN wf.WorkflowInstance w ON w.DocumentType = 'BUDGET' AND w.DocumentId = d.Id WHERE w.Id IN (SELECT InstanceId FROM @skip);
UPDATE d SET ApprovedAt = w.CompletedAt FROM pur.PurchaseRequest d JOIN wf.WorkflowInstance w ON w.DocumentType = 'PURCHASE_REQUEST' AND w.DocumentId = d.Id WHERE w.Id IN (SELECT InstanceId FROM @skip);
UPDATE d SET ApprovedAt = w.CompletedAt FROM fin.PaymentRequest d JOIN wf.WorkflowInstance w ON w.DocumentType = 'PAYMENT_REQUEST' AND w.DocumentId = d.Id WHERE w.Id IN (SELECT InstanceId FROM @skip);
UPDATE d SET ApprovedAt = w.CompletedAt FROM agy.AgencyContract d JOIN wf.WorkflowInstance w ON w.DocumentType = 'AGENCY_CONTRACT' AND w.DocumentId = d.Id WHERE w.Id IN (SELECT InstanceId FROM @skip);
UPDATE d SET ApprovedAt = w.CompletedAt FROM agy.CommissionPolicy d JOIN wf.WorkflowInstance w ON w.DocumentType = 'AGENCY_COMMISSION_POLICY' AND w.DocumentId = d.Id WHERE w.Id IN (SELECT InstanceId FROM @skip);
UPDATE d SET ApprovedAt = w.CompletedAt FROM ctr.ContractTemplate d JOIN wf.WorkflowInstance w ON w.DocumentType = 'CONTRACT_TEMPLATE' AND w.DocumentId = d.Id WHERE w.Id IN (SELECT InstanceId FROM @skip);

-- submissions the API stamped with the real time although the workflow was submitted on the business date
UPDATE d SET SubmittedAt = f.FirstAt FROM hdo.HandoverPlan d JOIN @wfFirst f ON f.DocumentType = 'HANDOVER_PLAN' AND f.DocumentId = d.Id WHERE d.SubmittedAt > d.ApprovedAt;
UPDATE d SET SubmittedAt = f.FirstAt FROM bud.Budget d JOIN @wfFirst f ON f.DocumentType = 'BUDGET' AND f.DocumentId = d.Id WHERE d.SubmittedAt > d.ApprovedAt;
UPDATE d SET SubmittedAt = f.FirstAt FROM pur.PurchaseRequest d JOIN @wfFirst f ON f.DocumentType = 'PURCHASE_REQUEST' AND f.DocumentId = d.Id WHERE d.SubmittedAt > d.ApprovedAt;
UPDATE d SET SubmittedAt = f.FirstAt FROM fin.PaymentRequest d JOIN @wfFirst f ON f.DocumentType = 'PAYMENT_REQUEST' AND f.DocumentId = d.Id WHERE d.SubmittedAt > d.ApprovedAt;
UPDATE d SET SubmittedAt = f.FirstAt FROM agy.AgencyContract d JOIN @wfFirst f ON f.DocumentType = 'AGENCY_CONTRACT' AND f.DocumentId = d.Id WHERE d.SubmittedAt > d.ApprovedAt;
UPDATE d SET SubmittedAt = f.FirstAt FROM agy.CommissionPolicy d JOIN @wfFirst f ON f.DocumentType = 'AGENCY_COMMISSION_POLICY' AND f.DocumentId = d.Id WHERE d.SubmittedAt > d.ApprovedAt;

-- the documents behind those workflows: drafted a couple of hours before they were submitted (or approved, when no submission is stored)
UPDATE p SET CreatedAt = DATEADD(HOUR, -2, x.At) FROM hdo.HandoverPlan p
  CROSS APPLY (SELECT (SELECT MIN(v) FROM (VALUES (p.SubmittedAt), (p.ApprovedAt), ((SELECT FirstAt FROM @wfFirst f WHERE f.DocumentType = 'HANDOVER_PLAN' AND f.DocumentId = p.Id))) z(v)) AS At) x
  WHERE x.At IS NOT NULL AND p.CreatedAt > x.At;
UPDATE i SET CreatedAt = p.CreatedAt FROM hdo.HandoverItem i JOIN hdo.HandoverPlan p ON p.Id = i.PlanId WHERE i.CreatedAt > @run AND p.CreatedAt < @run AND i.CreatedAt > p.CreatedAt;
UPDATE b SET CreatedAt = DATEADD(HOUR, -2, x.At) FROM bud.Budget b
  CROSS APPLY (SELECT (SELECT MIN(v) FROM (VALUES (b.SubmittedAt), (b.ApprovedAt), ((SELECT FirstAt FROM @wfFirst f WHERE f.DocumentType = 'BUDGET' AND f.DocumentId = b.Id))) z(v)) AS At) x
  WHERE x.At IS NOT NULL AND b.CreatedAt > x.At;
UPDATE r SET CreatedAt = DATEADD(HOUR, -2, x.At) FROM pur.PurchaseRequest r
  CROSS APPLY (SELECT (SELECT MIN(v) FROM (VALUES (r.SubmittedAt), (r.ApprovedAt), ((SELECT FirstAt FROM @wfFirst f WHERE f.DocumentType = 'PURCHASE_REQUEST' AND f.DocumentId = r.Id))) z(v)) AS At) x
  WHERE x.At IS NOT NULL AND r.CreatedAt > x.At;
UPDATE o SET CreatedAt = DATEADD(HOUR, -3, o.IssuedAt) FROM pur.PurchaseOrder o WHERE o.IssuedAt IS NOT NULL AND o.CreatedAt > o.IssuedAt;
UPDATE r SET CreatedAt = DATEADD(HOUR, -2, x.At) FROM fin.PaymentRequest r
  CROSS APPLY (SELECT (SELECT MIN(v) FROM (VALUES (r.SubmittedAt), (r.ApprovedAt), ((SELECT FirstAt FROM @wfFirst f WHERE f.DocumentType = 'PAYMENT_REQUEST' AND f.DocumentId = r.Id))) z(v)) AS At) x
  WHERE x.At IS NOT NULL AND r.CreatedAt > x.At;
UPDATE j SET CreatedAt = DATEADD(HOUR, -1, x.At) FROM gl.JournalEntry j
  CROSS APPLY (SELECT (SELECT MIN(v) FROM (VALUES (j.SubmittedAt), (j.PostedAt)) z(v)) AS At) x
  WHERE x.At IS NOT NULL AND j.CreatedAt > x.At;
UPDATE a SET CreatedAt = DATEADD(HOUR, -2, x.At) FROM agy.AgencyContract a
  CROSS APPLY (SELECT (SELECT MIN(v) FROM (VALUES (a.SubmittedAt), (a.ApprovedAt), ((SELECT FirstAt FROM @wfFirst f WHERE f.DocumentType = 'AGENCY_CONTRACT' AND f.DocumentId = a.Id))) z(v)) AS At) x
  WHERE x.At IS NOT NULL AND a.CreatedAt > x.At;
UPDATE a SET CreatedAt = DATEADD(HOUR, -2, x.At) FROM agy.CommissionPolicy a
  CROSS APPLY (SELECT (SELECT MIN(v) FROM (VALUES (a.SubmittedAt), (a.ApprovedAt), ((SELECT FirstAt FROM @wfFirst f WHERE f.DocumentType = 'AGENCY_COMMISSION_POLICY' AND f.DocumentId = a.Id))) z(v)) AS At) x
  WHERE x.At IS NOT NULL AND a.CreatedAt > x.At;
UPDATE v SET CreatedAt = DATEADD(HOUR, -2, x.At) FROM prop.PriceListVersion v
  CROSS APPLY (SELECT (SELECT MIN(z.v) FROM (VALUES (v.SubmittedAt), (v.ApprovedAt), (v.ActivatedAt), (v.CalculatedAt), (DATEADD(DAY, -3, CAST(v.EffectiveFrom AS datetime2)))) z(v)) AS At) x
  WHERE x.At IS NOT NULL AND v.CreatedAt > x.At;
UPDATE s SET CreatedAt = s.ComputedAt FROM ivm.AnalyticsSnapshot s WHERE s.CreatedAt > s.ComputedAt;
UPDATE x SET CreatedAt = x.EffectiveAt FROM prop.PropertyStatusHistory x WHERE x.CreatedAt > DATEADD(MINUTE, 1, x.EffectiveAt);
-- units were set up (project phase 2) the day before their first status change
UPDATE p SET CreatedAt = DATEADD(DAY, -1, x.FirstAt)
FROM prop.Property p CROSS APPLY (SELECT MIN(EffectiveAt) AS FirstAt FROM prop.PropertyStatusHistory h WHERE h.PropertyId = p.Id) x
WHERE x.FirstAt IS NOT NULL AND p.CreatedAt > DATEADD(DAY, -1, x.FirstAt);
UPDATE p SET SalesStatusAt = x.LastAt
FROM prop.Property p CROSS APPLY (SELECT MAX(EffectiveAt) AS LastAt FROM prop.PropertyStatusHistory h WHERE h.PropertyId = p.Id AND h.DimensionCode = 'SALES') x
WHERE x.LastAt IS NOT NULL AND p.SalesStatusAt > DATEADD(MINUTE, 1, x.LastAt);

------------------------------------------------------------------------------------------------------------------------------------------------
-- 6. Customer-service tickets: the seed stamped assignment / SLA deadlines on the business date, but creation, first response, resolution and
--    closing with the real time (months after the deadline). Received 40 min before assignment, first answer well inside the response SLA
--    (one in nine a little late), resolved inside the resolution SLA, closed the next day; the ticket log follows the same steps.
------------------------------------------------------------------------------------------------------------------------------------------------
UPDATE t SET CreatedAt = DATEADD(MINUTE, -40, t.AssignedAt) FROM cs.Ticket t WHERE t.AssignedAt IS NOT NULL AND t.CreatedAt > t.AssignedAt;
UPDATE t SET FirstRespondedAt = DATEADD(MINUTE, DATEDIFF(MINUTE, t.AssignedAt, t.FirstResponseDueAt) * (CASE WHEN t.Id % 9 = 4 THEN 125 ELSE 15 + t.Id % 55 END) / 100, t.AssignedAt)
FROM cs.Ticket t WHERE t.FirstRespondedAt IS NOT NULL AND t.FirstResponseDueAt IS NOT NULL AND t.FirstRespondedAt > @run AND t.AssignedAt < @run;
UPDATE t SET ResolvedAt = DATEADD(MINUTE, DATEDIFF(MINUTE, t.AssignedAt, t.ResolutionDueAt) * (45 + t.Id % 45) / 100, t.AssignedAt)
FROM cs.Ticket t WHERE t.ResolvedAt IS NOT NULL AND t.ResolutionDueAt IS NOT NULL AND t.ResolvedAt > @run AND t.AssignedAt < @run;
UPDATE t SET ResolvedAt = DATEADD(MINUTE, 30, t.FirstRespondedAt) FROM cs.Ticket t WHERE t.ResolvedAt < t.FirstRespondedAt;
UPDATE t SET ClosedAt = DATEADD(HOUR, 20 + t.Id % 30, t.ResolvedAt) FROM cs.Ticket t WHERE t.ClosedAt IS NOT NULL AND t.ResolvedAt IS NOT NULL AND t.ClosedAt > @run AND t.ResolvedAt < @run;
UPDATE a SET CreatedAt = x.At
FROM cs.TicketActivity a JOIN cs.Ticket t ON t.Id = a.TicketId
CROSS APPLY (SELECT CASE a.ActionType WHEN 'CREATE' THEN t.CreatedAt WHEN 'ASSIGN' THEN t.AssignedAt
                       WHEN 'START' THEN COALESCE(t.FirstRespondedAt, DATEADD(MINUTE, 25, t.AssignedAt))
                       WHEN 'WAIT_CUSTOMER' THEN DATEADD(HOUR, 3, COALESCE(t.FirstRespondedAt, t.AssignedAt))
                       WHEN 'RESOLVE' THEN t.ResolvedAt WHEN 'CLOSE' THEN t.ClosedAt END AS At) x
WHERE x.At IS NOT NULL AND a.CreatedAt > @run AND x.At < @run;

------------------------------------------------------------------------------------------------------------------------------------------------
-- 7. CRM: customers before their first deal; leads answered within minutes to hours; activity trails in order; next steps in the future.
--    Relative to "now" for the newest leads – RE-RUN THIS SCRIPT RIGHT BEFORE A CAPTURE: the leads still "Mới" are then 10–80 minutes old,
--    inside the 120-minute first-contact SLA (CRM_LEAD_ASSIGNMENT), and exactly one fresh lead is a few hours past it.
------------------------------------------------------------------------------------------------------------------------------------------------
UPDATE c SET CreatedAt = DATEADD(DAY, -12, x.FirstHold)
FROM crm.Customer c CROSS APPLY (SELECT MIN(h.HeldAt) AS FirstHold FROM sal.Hold h JOIN sal.[Transaction] t ON t.Id = h.TransactionId WHERE t.PrimaryCustomerId = c.Id) x
WHERE x.FirstHold IS NOT NULL AND c.CreatedAt > DATEADD(DAY, -12, x.FirstHold);

-- the December intake (lead ids of phase 10, i.e. created after the duplicate second entries): newest id = newest lead
DECLARE @firstFresh bigint = (SELECT MIN(Id) FROM crm.Lead WHERE Id > (SELECT MAX(Id) FROM crm.Lead WHERE Note = N'Khách để lại số lần hai qua kênh khác'));
DECLARE @overdue bigint = (SELECT MIN(Id) FROM crm.Lead WHERE Id >= @firstFresh AND Status = 'NEW' AND AssignedUserId IS NOT NULL);
WITH f AS (SELECT Id, ROW_NUMBER() OVER (ORDER BY Id DESC) - 1 AS r FROM crm.Lead WHERE Id >= @firstFresh AND Status = 'NEW' AND Id <> @overdue)
UPDATE l SET CreatedAt = DATEADD(MINUTE, -(10 + 12 * f.r + l.Id % 5), @now) FROM crm.Lead l JOIN f ON f.Id = l.Id;
UPDATE crm.Lead SET CreatedAt = DATEADD(MINUTE, -(5 * 60 + 17), @now) WHERE Id = @overdue;
WITH f AS (SELECT Id, ROW_NUMBER() OVER (ORDER BY Id DESC) - 1 AS r FROM crm.Lead WHERE Id >= @firstFresh AND Status <> 'NEW')
UPDATE l SET CreatedAt = DATEADD(MINUTE, -(150 + 265 * f.r + (l.Id * 37) % 90), @now) FROM crm.Lead l JOIN f ON f.Id = l.Id;
-- second entries still waiting for the duplicate review: came in over the last three days
UPDATE l SET CreatedAt = DATEADD(MINUTE, -(26 * 60 + (l.Id % 7) * 410), @now) FROM crm.Lead l WHERE l.Note = N'Khách để lại số lần hai qua kênh khác' AND l.Status = 'NEW';

-- converted leads: onto a customer who already has deals, the lead story ends when that customer record was created (the lead came first,
-- 4–21 days earlier), except the phase-10 enquiries of existing customers (36, 8, 1), which convert after their own activities
DECLARE @cl TABLE (LeadId bigint PRIMARY KEY, CustomerId bigint, Kind char(1));   -- D = customer with deals (fixed date), E = existing customer, N = new customer
INSERT @cl SELECT l.Id, l.CustomerId,
  CASE WHEN NOT EXISTS (SELECT 1 FROM sal.[Transaction] t WHERE t.PrimaryCustomerId = l.CustomerId) THEN 'N' WHEN l.Id >= @firstFresh THEN 'E' ELSE 'D' END
FROM crm.Lead l WHERE l.Status = 'CONVERTED' AND l.CustomerId IS NOT NULL;
UPDATE l SET CreatedAt = x.At
FROM crm.Lead l JOIN @cl k ON k.LeadId = l.Id AND k.Kind = 'D' JOIN crm.Customer c ON c.Id = l.CustomerId
CROSS APPLY (SELECT CASE WHEN DATEADD(DAY, -(4 + l.Id % 18), c.CreatedAt) < '2026-04-01T02:00:00' AND DATEADD(DAY, -2, c.CreatedAt) > '2026-04-01T02:00:00'
                         THEN CAST('2026-04-01T02:00:00' AS datetime2) ELSE DATEADD(DAY, -(4 + l.Id % 18), c.CreatedAt) END AS At) x   -- the series starts in April
WHERE l.CreatedAt > DATEADD(DAY, -2, c.CreatedAt) OR (l.CreatedAt < '2026-04-01T00:00:00' AND x.At > l.CreatedAt);

-- one late-October enquiry converted in November (keeps the monthly "converted leads" series steady: Oct 4, Nov 4)
UPDATE crm.Lead SET CreatedAt = '2026-10-27T03:12:00' WHERE Id = 75 AND Status = 'CONVERTED' AND CreatedAt > '2026-10-27T03:12:00';
UPDATE l SET FirstContactDueAt = DATEADD(MINUTE, 120, l.CreatedAt),
             AssignedAt = CASE WHEN l.AssignedUserId IS NULL THEN l.AssignedAt ELSE DATEADD(MINUTE, 2 + l.Id % 9, l.CreatedAt) END
FROM crm.Lead l;

-- activity trail of every lead: first contact 6 min – 3 h after the lead arrived, then the next steps a day or so apart, all before the end
-- of the lead (conversion for phase-4 conversions, otherwise now); open next steps are due in the coming days
DECLARE @act TABLE (Id bigint PRIMARY KEY, LeadId bigint, n int, cnt int);
INSERT @act SELECT a.Id, a.LeadId, ROW_NUMBER() OVER (PARTITION BY a.LeadId ORDER BY a.Id), COUNT(*) OVER (PARTITION BY a.LeadId)
FROM crm.Activity a WHERE a.LeadId IS NOT NULL AND a.DoneAt IS NOT NULL AND a.IsDeleted = 0;
DECLARE @lt TABLE (LeadId bigint PRIMARY KEY, FirstAt datetime2, Gap int);
INSERT @lt SELECT l.Id, x.FirstAt,
  (SELECT MAX(w) FROM (VALUES (5), ((SELECT MIN(v) FROM (VALUES (1440 * (1 + l.Id % 3)), (DATEDIFF(MINUTE, x.FirstAt, x.EndAt) / (SELECT MAX(cnt) FROM @act WHERE LeadId = l.Id))) z(v)))) y(w))
FROM crm.Lead l
CROSS APPLY (SELECT DATEADD(MINUTE, (SELECT MIN(v) FROM (VALUES (6 + (l.Id * 37) % 170), (DATEDIFF(MINUTE, l.CreatedAt, @now) / 4)) z(v)), l.CreatedAt) AS FirstAt,
                    CASE WHEN EXISTS (SELECT 1 FROM @cl k WHERE k.LeadId = l.Id AND k.Kind = 'D') THEN DATEADD(HOUR, -2, (SELECT CreatedAt FROM crm.Customer WHERE Id = l.CustomerId))
                         ELSE DATEADD(MINUTE, -40, @now) END AS EndAt) x
WHERE EXISTS (SELECT 1 FROM @act WHERE LeadId = l.Id);
UPDATE a SET DoneAt = DATEADD(MINUTE, (k.n - 1) * t.Gap + CASE WHEN k.n > 1 AND t.Gap > 120 THEN (a.Id * 13) % 50 - 25 ELSE 0 END, t.FirstAt)
FROM crm.Activity a JOIN @act k ON k.Id = a.Id JOIN @lt t ON t.LeadId = a.LeadId;
-- sales reps call between 08:00 and 21:00 Vietnam time: a later / earlier slot moves to the next morning (order is kept)
UPDATE a SET DoneAt = x.At
FROM crm.Activity a JOIN @act k ON k.Id = a.Id
CROSS APPLY (SELECT DATEPART(HOUR, DATEADD(HOUR, 7, a.DoneAt)) AS h, CAST(DATEADD(HOUR, 7, a.DoneAt) AS date) AS d) v
CROSS APPLY (SELECT DATEADD(MINUTE, 8 * 60 + 5 + a.Id % 45 - 7 * 60, CAST(CASE WHEN v.h >= 21 THEN DATEADD(DAY, 1, v.d) ELSE v.d END AS datetime2)) AS At) x
WHERE (v.h < 8 OR v.h >= 21) AND x.At < DATEADD(MINUTE, -20, @now);
UPDATE a SET DueAt = a.DoneAt, CreatedAt = DATEADD(MINUTE, 3, a.DoneAt) FROM crm.Activity a JOIN @act k ON k.Id = a.Id;
UPDATE l SET FirstContactedAt = (SELECT MIN(a.DoneAt) FROM crm.Activity a JOIN @act k ON k.Id = a.Id WHERE a.LeadId = l.Id)
FROM crm.Lead l JOIN @lt t ON t.LeadId = l.Id WHERE l.FirstContactedAt IS NOT NULL OR l.Status <> 'NEW';
UPDATE l SET FirstContactedAt = DATEADD(MINUTE, 6 + (l.Id * 37) % 170, l.CreatedAt) FROM crm.Lead l
WHERE l.FirstContactedAt IS NOT NULL AND NOT EXISTS (SELECT 1 FROM @lt WHERE LeadId = l.Id);
-- open next steps: logged right after the last call, due in the coming days (keep a due date that is already in the future)
UPDATE a SET CreatedAt = DATEADD(MINUTE, 10, COALESCE((SELECT MAX(d.DoneAt) FROM crm.Activity d WHERE d.LeadId = a.LeadId AND d.DoneAt IS NOT NULL), l.CreatedAt)),
             DueAt = CASE WHEN a.DueAt > DATEADD(HOUR, 3, @now) THEN a.DueAt ELSE DATEADD(MINUTE, 60 * (20 + (a.Id % 5) * 22), @now) END
FROM crm.Activity a JOIN crm.Lead l ON l.Id = a.LeadId WHERE a.DoneAt IS NULL AND a.IsDeleted = 0;

-- conversions: the opportunity (and, for a new customer, the customer record) is created 90 minutes after the last activity of the lead
DECLARE @conv TABLE (LeadId bigint PRIMARY KEY, CustomerId bigint, ConvAt datetime2, Kind char(1));
INSERT @conv SELECT k.LeadId, k.CustomerId,
  CASE WHEN k.Kind = 'D' THEN c.CreatedAt
       ELSE DATEADD(MINUTE, 90, COALESCE((SELECT MAX(DoneAt) FROM crm.Activity a WHERE a.LeadId = k.LeadId AND a.DoneAt IS NOT NULL), l.CreatedAt)) END, k.Kind
FROM @cl k JOIN crm.Customer c ON c.Id = k.CustomerId JOIN crm.Lead l ON l.Id = k.LeadId;
UPDATE o SET CreatedAt = v.ConvAt,
             ClosedAt = CASE WHEN o.ClosedAt IS NULL THEN NULL ELSE (SELECT MIN(z) FROM (VALUES (DATEADD(HOUR, 26, v.ConvAt)), (DATEADD(MINUTE, -30, @now))) q(z)) END
FROM crm.Opportunity o JOIN @conv v ON v.LeadId = o.LeadId;
UPDATE c SET CreatedAt = v.ConvAt FROM crm.Customer c JOIN @conv v ON v.CustomerId = c.Id WHERE v.Kind = 'N';
UPDATE x SET CreatedAt = c.CreatedAt FROM crm.CustomerContactPoint x JOIN crm.Customer c ON c.Id = x.CustomerId JOIN @conv v ON v.CustomerId = c.Id AND v.Kind = 'N';
UPDATE x SET CreatedAt = c.CreatedAt FROM crm.CustomerIdentity x JOIN crm.Customer c ON c.Id = x.CustomerId JOIN @conv v ON v.CustomerId = c.Id AND v.Kind = 'N';
UPDATE x SET CreatedAt = c.CreatedAt FROM crm.Consent x JOIN crm.Customer c ON c.Id = x.CustomerId JOIN @conv v ON v.CustomerId = c.Id AND v.Kind = 'N';
-- passports / second phones added to the rich customers now: a couple of weeks ago
UPDATE x SET CreatedAt = DATEADD(DAY, -(9 + x.Id % 11), @now) FROM crm.CustomerIdentity x WHERE x.CreatedAt > @run AND x.IdType = 'PASSPORT';
UPDATE x SET CreatedAt = DATEADD(DAY, -(9 + x.Id % 11), @now) FROM crm.CustomerContactPoint x WHERE x.CreatedAt > @run AND x.IsPrimary = 0;

-- customer activities logged with the real time: done on the day they were planned (never before the customer existed), logged right after
UPDATE a SET DoneAt = x.At, DueAt = x.At, CreatedAt = DATEADD(MINUTE, 4, x.At)
FROM crm.Activity a JOIN crm.Customer c ON c.Id = a.CustomerId
CROSS APPLY (SELECT CASE WHEN a.DueAt < DATEADD(HOUR, -2, @now) AND a.DueAt > c.CreatedAt THEN a.DueAt
                         ELSE (SELECT MAX(z) FROM (VALUES (DATEADD(DAY, 1, c.CreatedAt)), (DATEADD(MINUTE, -(60 * 24 * (2 + (a.Id * 13) % 30) + (a.Id * 7) % 300), @now))) q(z)) END AS At) x
WHERE a.LeadId IS NULL AND a.DoneAt IS NOT NULL AND a.DoneAt > @run;
UPDATE a SET CreatedAt = DATEADD(MINUTE, -(60 * 24 * (1 + a.Id % 3)), @now)
FROM crm.Activity a WHERE a.LeadId IS NULL AND a.DoneAt IS NULL AND a.CreatedAt > DATEADD(MINUTE, -30, @now);

END TRY
BEGIN CATCH
  SET @err = ERROR_MESSAGE();
END CATCH;
SET @i = 1;
WHILE @i <= @n BEGIN SELECT @ddl = N'ENABLE TRIGGER ' + trg + N' ON ' + tbl FROM @trg WHERE n = @i; EXEC (@ddl); SET @i += 1; END;
IF @err IS NOT NULL THROW 50000, @err, 1;

-- check: rows whose creation still follows a later business event (should be 0 / small technical remainder)
SELECT 'contract created after submit' AS chk, COUNT(*) FROM ctr.Contract WHERE CreatedAt > SubmittedAt
UNION ALL SELECT 'contract recorded after verified', COUNT(*) FROM ctr.Contract WHERE SignedRecordedAt > SignedVerifiedAt
UNION ALL SELECT 'wf history after act', COUNT(*) FROM wf.WorkflowHistory h JOIN wf.WorkflowTask k ON k.Id = h.TaskId WHERE h.CreatedAt > DATEADD(MINUTE, 1, k.ActedAt)
UNION ALL SELECT 'handover plan created after approval', COUNT(*) FROM hdo.HandoverPlan WHERE CreatedAt > ApprovedAt
UNION ALL SELECT 'receipt created after confirm', COUNT(*) FROM pay.ReceiptVoucher WHERE CreatedAt > ConfirmedAt;
