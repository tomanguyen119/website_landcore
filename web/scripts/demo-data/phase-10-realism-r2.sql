-- LandBase DEMO tenant only (local demo database for the LandCore website screenshots) – NEVER run on a real tenant.
-- Phase 10 (realism), round 2 – technical timestamps of the round-2 API work (LB_REALISM_ROUND=2 … seed-landbase-demo.mjs realism):
-- the handover plan KHBG000001, the December contracts and the Sao Việt agency deals. Run after backdate-landbase-demo.sql and
-- phase-10-realism.sql (and phase-10-realism-names.sql). Idempotent. Only technical CreatedAt-type columns move onto the business times the API
-- already stored (simulated clock); no status, amount or business date changes.
SET NOCOUNT ON; SET QUOTED_IDENTIFIER ON; SET ANSI_NULLS ON; SET ANSI_PADDING ON; SET ANSI_WARNINGS ON; SET ARITHABORT ON; SET CONCAT_NULL_YIELDS_NULL ON;
EXEC sp_set_session_context N'TenantId', 1;
EXEC sp_set_session_context N'LegalEntityIds', N'1,2,3';
DECLARE @run datetime2 = '2026-12-20T15:00:00';   -- anything written after this real instant on a historical record is technical

DECLARE @trg TABLE (n int IDENTITY, tbl nvarchar(200), trg nvarchar(200));
INSERT @trg (tbl, trg) SELECT QUOTENAME(OBJECT_SCHEMA_NAME(parent_id)) + '.' + QUOTENAME(OBJECT_NAME(parent_id)), QUOTENAME(OBJECT_SCHEMA_NAME(parent_id)) + '.' + QUOTENAME(name)
FROM sys.triggers WHERE parent_class = 1 AND is_disabled = 0 AND OBJECT_SCHEMA_NAME(parent_id) + '.' + OBJECT_NAME(parent_id) IN
  ('ctr.Contract', 'hdo.HandoverItem', 'hdo.HandoverItemStatusHistory', 'hdo.EligibilityCheck', 'hdo.HandoverMinutes', 'core.BusinessRuleVersion', 'sal.[Transaction]');
DECLARE @i int = 1, @n int = (SELECT COUNT(*) FROM @trg), @ddl nvarchar(600);
WHILE @i <= @n BEGIN SELECT @ddl = N'DISABLE TRIGGER ' + trg + N' ON ' + tbl FROM @trg WHERE n = @i; EXEC (@ddl); SET @i += 1; END;
DECLARE @err nvarchar(4000) = NULL;
BEGIN TRY

------------------------------------------------------------------------------------------------------------------------------------------------
-- 1. Handover rule (project Biển Xanh): drafted and submitted by the CFO on 16/11 10:05, approved by the CEO on 17/11 09:40 (Vietnam time).
------------------------------------------------------------------------------------------------------------------------------------------------
UPDATE v SET CreatedAt = '2026-11-16T03:05:00', SubmittedAt = '2026-11-16T03:07:00', ApprovedAt = '2026-11-17T02:40:00'
FROM core.BusinessRuleVersion v
WHERE v.ScopeProjectId = 4 AND v.EffectiveFrom = '2026-11-16' AND v.CreatedAt > @run;

------------------------------------------------------------------------------------------------------------------------------------------------
-- 2. Handover KHBG000001: eligibility checks prepared 09:20 and confirmed 14:35; status history at the act it records.
------------------------------------------------------------------------------------------------------------------------------------------------
UPDATE c SET CreatedAt = DATEADD(MINUTE, -315, c.ConfirmedAt) FROM hdo.EligibilityCheck c WHERE c.ConfirmedAt IS NOT NULL AND c.CreatedAt > c.ConfirmedAt;
IF COL_LENGTH('hdo.EligibilityCheckResult', 'CreatedAt') IS NOT NULL
  EXEC (N'UPDATE r SET CreatedAt = c.CreatedAt FROM hdo.EligibilityCheckResult r JOIN hdo.EligibilityCheck c ON c.Id = r.CheckId WHERE r.CreatedAt > c.CreatedAt;');
UPDATE m SET CreatedAt = DATEADD(MINUTE, 260, CAST(m.HandoverDate AS datetime2)) FROM hdo.HandoverMinutes m WHERE m.CreatedAt > @run;   -- 11:20 on the day
UPDATE h SET CreatedAt = x.At
FROM hdo.HandoverItemStatusHistory h JOIN hdo.HandoverItem i ON i.Id = h.ItemId
CROSS APPLY (SELECT CASE
    WHEN h.FromStatus = 'NEW' THEN i.CreatedAt
    WHEN h.SourceType = 'hdo.EligibilityCheck' THEN (SELECT ConfirmedAt FROM hdo.EligibilityCheck WHERE Id = h.SourceId)
    WHEN h.ToStatus = 'SCHEDULED' THEN DATEADD(MINUTE, 195, CAST(COALESCE(CAST(i.NoticeSentAt AS date), DATEADD(DAY, -5, CAST(i.AppointmentAt AS date))) AS datetime2))   -- 10:15 on the notice day
    WHEN h.ToStatus = 'NOTIFIED' THEN DATEADD(MINUTE, 2, i.NoticeSentAt)
    WHEN h.ToStatus = 'INSPECTING' THEN i.InspectionStartedAt
    WHEN h.ToStatus = 'MINUTES_DRAFTING' THEN DATEADD(MINUTE, 230, CAST(CAST(i.InspectionStartedAt AS date) AS datetime2))     -- 10:50
    WHEN h.ToStatus IN ('HANDED_OVER', 'HANDED_OVER_WITH_DEFECTS') THEN i.ClosedAt
    END AS At) x
WHERE (h.CreatedAt > @run OR h.ToStatus = 'SCHEDULED') AND x.At IS NOT NULL AND h.CreatedAt <> x.At;
-- the scanned minutes and the handover notices were uploaded when they were recorded / sent
UPDATE d SET CreatedAt = DATEADD(MINUTE, -5, m.CreatedAt)
FROM doc.Document d JOIN hdo.HandoverMinutes m ON m.SignedDocumentId = d.Id WHERE d.CreatedAt > @run;
UPDATE d SET CreatedAt = DATEADD(MINUTE, -3, i.NoticeSentAt)
FROM doc.Document d JOIN hdo.HandoverItem i ON i.NoticeDocumentId = d.Id WHERE d.CreatedAt > @run;
-- uploads of a retried run that were never attached (same title): dated with the attached copy
UPDATE d SET CreatedAt = a.CreatedAt
FROM doc.Document d CROSS APPLY (SELECT TOP 1 x.CreatedAt FROM doc.Document x WHERE x.Title = d.Title AND x.CreatedAt < @run ORDER BY x.Id) a
WHERE d.CreatedAt > @run AND (d.Title LIKE N'Biên bản bàn giao %' OR d.Title LIKE N'Thông báo bàn giao %');
UPDATE dv SET CreatedAt = d.CreatedAt FROM doc.DocumentVersion dv JOIN doc.Document d ON d.Id = dv.DocumentId WHERE dv.VersionNo = 1 AND dv.CreatedAt > d.CreatedAt;

------------------------------------------------------------------------------------------------------------------------------------------------
-- 3. December contracts: drafted at 09:20 on the business day of the flow (contracts not yet submitted have no other trace of that day).
------------------------------------------------------------------------------------------------------------------------------------------------
DECLARE @draft TABLE (TransactionId bigint PRIMARY KEY, At datetime2);
INSERT @draft VALUES (41, '2026-12-01T02:20:00'), (42, '2026-12-07T02:20:00'), (43, '2026-12-11T02:20:00'), (110, '2026-12-14T02:20:00'), (46, '2026-12-16T02:20:00'),
  (113, '2026-12-18T02:20:00'), (163, '2026-12-05T02:20:00'), (164, '2026-12-07T02:20:00'), (165, '2026-12-09T02:20:00'), (166, '2026-12-17T02:20:00'),
  (114, '2026-12-19T02:20:00');
UPDATE c SET CreatedAt = d.At FROM ctr.Contract c JOIN @draft d ON d.TransactionId = c.TransactionId WHERE c.CreatedAt <> d.At;
UPDATE h SET CreatedAt = c.CreatedAt
FROM sal.TransactionStatusHistory h JOIN ctr.Contract c ON c.Id = h.SourceId AND c.TransactionId = h.TransactionId JOIN @draft d ON d.TransactionId = c.TransactionId
WHERE h.ToStatus = 'CONTRACT_DRAFTING' AND h.CreatedAt <> c.CreatedAt;
UPDATE t SET StatusChangedAt = c.CreatedAt
FROM sal.[Transaction] t JOIN ctr.Contract c ON c.TransactionId = t.Id JOIN @draft d ON d.TransactionId = t.Id
WHERE t.Status = 'CONTRACT_DRAFTING' AND t.StatusChangedAt <> c.CreatedAt;
UPDATE v SET CreatedAt = c.CreatedAt FROM ctr.ContractVersion v JOIN ctr.Contract c ON c.Id = v.ContractId JOIN @draft d ON d.TransactionId = c.TransactionId
WHERE v.VersionNo = 1 AND v.CreatedAt <> c.CreatedAt;
UPDATE x SET CreatedAt = DATEADD(MINUTE, -10, c.CreatedAt)
FROM doc.Document x JOIN ctr.ContractVersion v ON v.DocumentId = x.Id AND v.VersionNo = 1 JOIN ctr.Contract c ON c.Id = v.ContractId JOIN @draft d ON d.TransactionId = c.TransactionId
WHERE x.CreatedAt <> DATEADD(MINUTE, -10, c.CreatedAt);
UPDATE dv SET CreatedAt = d.CreatedAt FROM doc.DocumentVersion dv JOIN doc.Document d ON d.Id = dv.DocumentId WHERE dv.VersionNo = 1 AND dv.CreatedAt > d.CreatedAt;

------------------------------------------------------------------------------------------------------------------------------------------------
-- 4. Lead 126 (showcase): the next steps in office hours (Vietnam time), after the capture date 20/12/2026.
------------------------------------------------------------------------------------------------------------------------------------------------
-- (a first run wrote apartment wording on this villa lead – Hạ Long Bay Villas; the texts are aligned with what phase-10-realism.mjs now writes)
UPDATE crm.Activity SET Content = N'Gia đình ba thế hệ, cần biệt thự 4 phòng ngủ có sân vườn, hướng vịnh. Ngân sách 22–25 tỷ, vay 50% qua Vietcombank (đã có hồ sơ thu nhập). Thích dãy DHB gần bến du thuyền, quan tâm tiến độ bàn giao quý III/2027.'
 WHERE LeadId = 126 AND Subject = N'Ghi chú nhu cầu sau buổi xem dự án' AND Content LIKE N'%3 phòng ngủ tầng trung%';
UPDATE crm.Activity SET Subject = N'Đưa khách xem biệt thự mẫu dãy DHB', Content = N'Xem căn DHB-07 và DHB-09 lúc 9h sáng Chủ nhật để so sánh view vịnh và lối ra bến du thuyền.'
 WHERE LeadId = 126 AND Subject = N'Đưa khách xem căn thực tế tầng 15';
UPDATE crm.Activity SET Content = N'Gửi chính sách chiết khấu thanh toán nhanh, hỗ trợ lãi suất 0% 18 tháng và dự thảo HĐMB biệt thự để khách xem trước.'
 WHERE LeadId = 126 AND Subject = N'Gửi chính sách bán hàng tháng 12' AND Content LIKE N'%mẫu HĐMB%';
DECLARE @next TABLE (Subject nvarchar(300) PRIMARY KEY, DueAt datetime2);
INSERT @next VALUES (N'Gửi bảng tính khoản vay cho khách', '2026-12-21T03:30:00'), (N'Gọi xác nhận lịch hẹn ký phiếu giữ chỗ', '2026-12-21T09:00:00'),
  (N'Xin duyệt chiết khấu 1,5% thanh toán nhanh', '2026-12-22T02:00:00'), (N'Hẹn ký phiếu giữ chỗ tại sàn', '2026-12-22T08:00:00'),
  (N'Chuẩn bị hồ sơ vay cùng ngân hàng', '2026-12-24T03:00:00'), (N'Đưa khách xem biệt thự mẫu dãy DHB', '2026-12-27T02:00:00');
UPDATE a SET DueAt = n.DueAt FROM crm.Activity a JOIN @next n ON n.Subject = a.Subject WHERE a.LeadId = 126 AND a.DoneAt IS NULL AND a.DueAt <> n.DueAt;

END TRY
BEGIN CATCH
  SET @err = ERROR_MESSAGE();
END CATCH;
SET @i = 1;
WHILE @i <= @n BEGIN SELECT @ddl = N'ENABLE TRIGGER ' + trg + N' ON ' + tbl FROM @trg WHERE n = @i; EXEC (@ddl); SET @i += 1; END;
IF @err IS NOT NULL THROW 50000, @err, 1;

SELECT 'handover history after now' AS chk, COUNT(*) FROM hdo.HandoverItemStatusHistory WHERE CreatedAt > @run;
SELECT 'handover history out of order' AS chk, COUNT(*) FROM hdo.HandoverItemStatusHistory a JOIN hdo.HandoverItemStatusHistory b ON b.ItemId = a.ItemId AND b.Id > a.Id AND b.CreatedAt < a.CreatedAt;
SELECT 'contracts created after submit' AS chk, COUNT(*) FROM ctr.Contract WHERE SubmittedAt IS NOT NULL AND CreatedAt > SubmittedAt;
SELECT 'sales history out of order' AS chk, COUNT(*) FROM sal.TransactionStatusHistory a JOIN sal.TransactionStatusHistory b ON b.TransactionId = a.TransactionId AND b.Id > a.Id AND b.CreatedAt < a.CreatedAt
WHERE a.TransactionId IN (41, 42, 43, 46, 110, 113, 114) OR a.TransactionId >= 162;
