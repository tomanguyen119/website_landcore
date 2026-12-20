-- LandBase DEMO tenant only (local demo database for the LandCore website screenshots) – NEVER run on a real tenant.
-- Phase 10 (realism), round 2 – clean names. Run after phase-10-realism.sql. Idempotent.
--
-- The seed suffixed the demo companies, customers, suppliers and accounts with "(mẫu)" / "(dữ liệu mẫu)" / "(dự án mẫu)" so nobody mistook
-- them for real parties. On screenshots this reads as unfinished data, so the suffix is dropped from plain data (names, titles, notes and
-- their denormalised copies: workflow titles, notifications, payee names, normalised search names). Untouched on purpose:
--   * "nhà mẫu" / "căn hộ mẫu" (show house), "Mẫu hợp đồng" / "Mẫu HĐMB" (contract template) – real Vietnamese words, not a suffix;
--   * system reference catalogues (admin units such as Xã Mẫu Sơn, catalogue items, workflow definitions, permissions, business rules);
--   * core.AuditLog and core.IdempotencyRecord (append-only technical history).
SET NOCOUNT ON; SET QUOTED_IDENTIFIER ON; SET ANSI_NULLS ON; SET ANSI_PADDING ON; SET ANSI_WARNINGS ON; SET ARITHABORT ON; SET CONCAT_NULL_YIELDS_NULL ON;
EXEC sp_set_session_context N'TenantId', 1;
EXEC sp_set_session_context N'LegalEntityIds', N'1,2,3';

-- Columns that carry a suffix (text columns of demo data tables only).
DECLARE @col TABLE (n int IDENTITY, sch sysname, tbl sysname, col sysname);
INSERT @col (sch, tbl, col)
SELECT s.name, t.name, c.name
FROM sys.columns c JOIN sys.tables t ON t.object_id = c.object_id JOIN sys.schemas s ON s.schema_id = t.schema_id
WHERE TYPE_NAME(c.user_type_id) IN ('nvarchar', 'varchar') AND (c.max_length = -1 OR c.max_length >= 20) AND c.is_computed = 0
  AND s.name NOT IN ('sys', 'rpt')
  AND s.name + '.' + t.name NOT IN ('core.AuditLog', 'core.IdempotencyRecord', 'core.AdminUnit', 'core.CatalogueItem', 'core.Permission',
                                    'core.BusinessRuleVersion', 'core.FormulaVariable', 'core.FormulaVersion', 'wf.WorkflowDefinition');

DECLARE @trg TABLE (n int IDENTITY, tbl nvarchar(300), trg nvarchar(300));
INSERT @trg (tbl, trg) SELECT DISTINCT QUOTENAME(OBJECT_SCHEMA_NAME(tr.parent_id)) + '.' + QUOTENAME(OBJECT_NAME(tr.parent_id)),
       QUOTENAME(OBJECT_SCHEMA_NAME(tr.parent_id)) + '.' + QUOTENAME(tr.name)
FROM sys.triggers tr JOIN @col c ON OBJECT_ID(QUOTENAME(c.sch) + '.' + QUOTENAME(c.tbl)) = tr.parent_id
WHERE tr.parent_class = 1 AND tr.is_disabled = 0;
DECLARE @i int = 1, @n int = (SELECT COUNT(*) FROM @trg), @ddl nvarchar(max);
WHILE @i <= @n BEGIN SELECT @ddl = N'DISABLE TRIGGER ' + trg + N' ON ' + tbl FROM @trg WHERE n = @i; EXEC (@ddl); SET @i += 1; END;
DECLARE @err nvarchar(4000) = NULL;
BEGIN TRY
  -- 1. Records whose whole name was a placeholder get a realistic name first.
  UPDATE pur.Supplier SET SupplierName = N'Công ty CP Xây dựng Thuận Phát', BankAccountName = N'CÔNG TY CP XÂY DỰNG THUẬN PHÁT'
   WHERE SupplierName = N'Công ty CP Xây dựng Hòa Bình Mẫu';
  UPDATE pur.Supplier SET SupplierName = N'Công ty TNHH Văn phòng phẩm Minh Châu', BankAccountName = N'CÔNG TY TNHH VĂN PHÒNG PHẨM MINH CHÂU'
   WHERE SupplierName = N'Công ty TNHH Văn phòng phẩm Hồng Hà Mẫu';
  UPDATE b SET BankAccountName = s.BankAccountName FROM pur.SupplierBankChange b JOIN pur.Supplier s ON s.Id = b.SupplierId
   WHERE b.BankAccountName LIKE N'%HÒA BÌNH MẪU' OR b.BankAccountName LIKE N'%HỒNG HÀ MẪU';
  UPDATE lgl.LegalDocument SET IssuedBy = N'Ngân hàng TMCP Đầu tư và Phát triển Việt Nam – CN Sài Gòn' WHERE IssuedBy = N'Ngân hàng TMCP (mẫu)';
  UPDATE crm.CustomerIdentity SET IssuedPlace = N'Cục Quản lý xuất nhập cảnh' WHERE IssuedPlace = N'Cơ quan cấp hộ chiếu (mẫu)';
  UPDATE crm.CustomerIdentity SET IssuedPlace = N'Sở KH&ĐT TP. Hồ Chí Minh' WHERE IssuedPlace = N'Sở KH&ĐT (mẫu)';
  UPDATE col.PenaltyPolicy SET ClauseReference = N'Điều 8 HĐMB' WHERE ClauseReference = N'Điều 8 HĐMB mẫu';
  UPDATE col.PenaltyPolicy SET Note = N'Áp dụng cho các HĐMB ký từ năm 2026; lãi tính trên số tiền chậm trả.' WHERE Note = N'Dữ liệu mẫu';
  UPDATE land.Parcel SET Note = N'Đã đối chiếu ranh giới với bản đồ địa chính.' WHERE Note = N'Dữ liệu mẫu';
  UPDATE mkt.Campaign SET Note = N'Theo kế hoạch marketing năm 2026.' WHERE Note = N'Chiến dịch mẫu';
  UPDATE agy.AgencyContract SET Note = N'Phân phối theo chính sách bán hàng năm 2026.' WHERE Note = N'Hợp đồng phân phối mẫu';

  -- 2. Everything else: drop the suffix wherever it was copied (names, titles, payees, notifications, normalised search names).
  DECLARE @sql nvarchar(max), @c int = 1, @cn int = (SELECT COUNT(*) FROM @col);
  WHILE @c <= @cn BEGIN
    SELECT @sql = N'UPDATE ' + QUOTENAME(sch) + '.' + QUOTENAME(tbl) + N' SET ' + QUOTENAME(col) + N' = '
      + N'REPLACE(REPLACE(REPLACE(REPLACE(' + QUOTENAME(col) + N', N'' (dữ liệu mẫu)'', N''''), N'' (dự án mẫu)'', N''''), N'' (mẫu)'', N''''), N'' (mau)'', N'''')'
      + N' WHERE ' + QUOTENAME(col) + N' LIKE N''%(dữ liệu mẫu)%'' OR ' + QUOTENAME(col) + N' LIKE N''%(dự án mẫu)%'' OR '
      + QUOTENAME(col) + N' LIKE N''%(mẫu)%'' OR ' + QUOTENAME(col) + N' LIKE N''%(mau)%'''
    FROM @col WHERE n = @c;
    EXEC (@sql);
    SET @c += 1;
  END;
END TRY
BEGIN CATCH
  SET @err = ERROR_MESSAGE();
END CATCH;
SET @i = 1;
WHILE @i <= @n BEGIN SELECT @ddl = N'ENABLE TRIGGER ' + trg + N' ON ' + tbl FROM @trg WHERE n = @i; EXEC (@ddl); SET @i += 1; END;
IF @err IS NOT NULL THROW 50000, @err, 1;

SELECT 'partners' AS chk, PartnerName FROM agy.AgencyPartner;
SELECT 'legal entities' AS chk, LegalName FROM core.LegalEntity;
SELECT 'customers' AS chk, Id, FullName, FullNameNormalized FROM crm.Customer WHERE Id IN (8, 31);
