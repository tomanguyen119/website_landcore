using System.Net;

namespace LandcoreWeb.Api.Email;

public sealed record LeadEmailData(string Code, string Type, string FullName, string? CompanyName, string? JobTitle, string? Phone, string? Email,
    string? Industry, string? CompanySize, string? ProjectCount, string? Modules, string? DeploymentMode, string? Requirements, string? PreferredDate,
    string Locale, string? SourcePage, string? UtmSource, string? UtmCampaign, DateTime CreatedAtUtc,
    string? Package = null, string? LeadSource = null, string? Resource = null);

/// <summary>
/// Plain, inline-styled HTML e-mails in the LandCore brand (Deep Navy #0B1F3B, Refined Gold #D4AF6B). Every user-supplied value is HTML-encoded.
/// The customer receives a confirmation in the language of the page they used; the sales team receives a Vietnamese summary.
/// </summary>
public static class EmailTemplates
{
    private static string E(string? s) => WebUtility.HtmlEncode(s ?? "");

    private static string Shell(string title, string body, bool vi) => $"""
        <!doctype html><html lang="{(vi ? "vi" : "en")}"><body style="margin:0;background:#F8FAFC;font-family:Arial,Helvetica,sans-serif;color:#0B1F3B">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;border:1px solid #E5EAF1">
        <tr><td style="background:#0B1F3B;color:#fff;padding:20px 28px;font-size:20px;font-weight:bold;letter-spacing:2px">LAND<span style="color:#D4AF6B">CORE</span></td></tr>
        <tr><td style="height:3px;background:#D4AF6B;line-height:3px;font-size:0">&nbsp;</td></tr>
        <tr><td style="padding:28px"><h1 style="font-size:20px;margin:0 0 16px;color:#0B1F3B">{E(title)}</h1>{body}</td></tr>
        <tr><td style="background:#0B1F3B;color:#cbd5e1;padding:16px 28px;font-size:12px">LandCore – The Real Estate Operating System · Powered by xFlow AI</td></tr>
        </table></td></tr></table></body></html>
        """;

    private static string RequestVi(string type) => type switch
    {
        "DEMO" => "đặt lịch demo", "QUOTE" => "nhận báo giá", "CALLBACK" => "gọi lại", "RESOURCE" => "nhận tài liệu", _ => "liên hệ tư vấn",
    };
    private static string RequestEn(string type) => type switch
    {
        "DEMO" => "demo request", "QUOTE" => "quote request", "CALLBACK" => "call-back request", "RESOURCE" => "resource request", _ => "enquiry",
    };

    public static (string Subject, string Html) Customer(LeadEmailData d)
    {
        var vi = d.Locale == "vi";
        var subject = vi ? $"LandCore đã nhận yêu cầu {d.Code}" : $"LandCore has received your request {d.Code}";
        var next = d.Type switch
        {
            "DEMO" => vi ? "Chuyên viên LandCore sẽ liên hệ để thống nhất thời gian và nội dung buổi demo theo nghiệp vụ của doanh nghiệp."
                         : "A LandCore specialist will contact you to agree on a time and an agenda that follows your business processes.",
            "QUOTE" => vi ? "Chuyên viên LandCore sẽ liên hệ để làm rõ phạm vi (người dùng, dự án, phân hệ, hình thức triển khai) trước khi gửi báo giá."
                          : "A LandCore specialist will contact you to confirm the scope (users, projects, modules, deployment) before sending a quote.",
            _ => vi ? "Chuyên viên LandCore sẽ liên hệ để tìm hiểu nhu cầu và trao đổi phương án phù hợp."
                    : "A LandCore specialist will contact you to understand your needs and discuss a suitable approach.",
        };
        var body = vi
            ? $"<p>Kính gửi {E(d.FullName)},</p><p>Cảm ơn {(d.CompanyName is null ? "anh/chị" : $"Quý doanh nghiệp <strong>{E(d.CompanyName)}</strong>")} đã quan tâm đến LandCore. Chúng tôi đã nhận được yêu cầu {RequestVi(d.Type)}.</p><p>Mã yêu cầu: <strong>{E(d.Code)}</strong></p><p>{next}</p><p style=\"color:#64748b;font-size:13px\">Anh/chị nhận được e-mail này vì đã gửi biểu mẫu trên website LandCore. Nếu không phải anh/chị, vui lòng bỏ qua e-mail.</p>"
            : $"<p>Dear {E(d.FullName)},</p><p>Thank you for your interest in LandCore{(d.CompanyName is null ? "" : $" on behalf of <strong>{E(d.CompanyName)}</strong>")}. We have received your {RequestEn(d.Type)}.</p><p>Reference: <strong>{E(d.Code)}</strong></p><p>{next}</p><p style=\"color:#64748b;font-size:13px\">You received this e-mail because you submitted a form on the LandCore website. If this was not you, please ignore it.</p>";
        return (subject, Shell(vi ? "Cảm ơn anh/chị đã liên hệ LandCore" : "Thank you for contacting LandCore", body, vi));
    }

    private static readonly Dictionary<string, string> TypeVi = new()
    {
        ["CONTACT"] = "Liên hệ", ["DEMO"] = "Đặt lịch demo", ["QUOTE"] = "Yêu cầu báo giá", ["CALLBACK"] = "Yêu cầu gọi lại", ["RESOURCE"] = "Tải tài liệu",
    };
    private static readonly Dictionary<string, string> DeploymentVi = new()
    {
        ["CLOUD"] = "Cloud", ["ON_PREMISE"] = "On-premise (máy chủ doanh nghiệp)", ["HYBRID"] = "Kết hợp (hybrid)", ["UNDECIDED"] = "Chưa xác định",
    };

    public static (string Subject, string Html) Sales(LeadEmailData d, string? adminUrl)
    {
        var rows = new (string, string?)[]
        {
            ("Mã lead", d.Code), ("Loại", TypeVi.GetValueOrDefault(d.Type, d.Type)), ("Gói quan tâm", d.Package), ("Nguồn lead", d.LeadSource), ("Tài liệu", d.Resource),
            ("Họ tên", d.FullName), ("Công ty", d.CompanyName), ("Chức vụ", d.JobTitle), ("Điện thoại", d.Phone), ("Email", d.Email),
            ("Ngành nghề", d.Industry), ("Quy mô", d.CompanySize), ("Số dự án", d.ProjectCount), ("Nhu cầu triển khai", d.Modules),
            ("Hình thức triển khai", d.DeploymentMode is null ? null : DeploymentVi.GetValueOrDefault(d.DeploymentMode, d.DeploymentMode)),
            ("Ngày demo mong muốn", d.PreferredDate), ("Nội dung yêu cầu", d.Requirements),
            ("Ngôn ngữ", d.Locale), ("Trang gửi", d.SourcePage), ("UTM source", d.UtmSource), ("UTM campaign", d.UtmCampaign), ("Thời điểm (UTC)", d.CreatedAtUtc.ToString("yyyy-MM-dd HH:mm")),
        };
        var table = string.Concat(rows.Where(r => !string.IsNullOrEmpty(r.Item2)).Select(r =>
            $"<tr><td style=\"padding:6px 12px 6px 0;color:#64748b;vertical-align:top;white-space:nowrap\">{E(r.Item1)}</td><td style=\"padding:6px 0\">{E(r.Item2).Replace("\n", "<br>")}</td></tr>"));
        var link = string.IsNullOrEmpty(adminUrl) ? "" : $"<p><a href=\"{E(adminUrl)}\" style=\"color:#0B1F3B;font-weight:bold\">Mở trang quản lý lead</a></p>";
        var tag = d.Type switch { "CALLBACK" => "[Yêu cầu gọi lại]", "QUOTE" => "[Yêu cầu báo giá]", "DEMO" => "[Đặt lịch demo]", _ => "[Lead mới]" };
        return ($"{tag} {d.Code} – {d.CompanyName ?? d.FullName}", Shell($"Lead mới {d.Code}", $"<table>{table}</table>{link}", true));
    }
}
