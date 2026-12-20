using System.Text.RegularExpressions;

namespace LandcoreWeb.Api.Leads;

public sealed record LeadRequest(
    string? Type, string? FullName, string? CompanyName, string? JobTitle, string? Phone, string? Email,
    string? Industry, string? CompanySize, string? ProjectCount, string[]? Modules, string? DeploymentMode, string? Requirements,
    string? PreferredDate, bool Consent, string? ConsentVersion, string? Locale, string? SourcePage,
    string? Website, long ElapsedMs,
    string? Package, string? LeadSource, string? Resource,
    string? UtmSource, string? UtmMedium, string? UtmCampaign, string? UtmTerm, string? UtmContent, string? Referrer, string? LandingPage);

/// <summary>
/// Allowed values of the LandCore lead forms (/contact, /demo, /pricing/request-a-quote, call-back, resource download).
/// They mirror the CHECK constraints of Migrations/0001_initial.sql and the option lists of web/src/content/{vi,en}/ui.ts (form).
/// </summary>
public static partial class LeadRules
{
    public static readonly string[] Types = ["CONTACT", "DEMO", "QUOTE", "CALLBACK", "RESOURCE"];
    /// <summary>Full forms ask for company, e-mail, phone, industry and size; CALLBACK (name + phone) and RESOURCE (name + email + company) are short.</summary>
    public static bool IsFullForm(string? type) => type is "CONTACT" or "DEMO" or "QUOTE";
    /// <summary>LandCore packages (pricing page). No prices: the package is only a starting point for the quote.</summary>
    public static readonly string[] Packages = ["STARTER", "BUSINESS", "PROFESSIONAL", "ENTERPRISE", "ON_PREMISE", "UNSURE"];
    public static readonly string[] LeadSources = ["WEBSITE", "PRICING_PAGE"];
    public static readonly string[] Statuses = ["NEW", "CONTACTED", "QUALIFIED", "DEMO_SCHEDULED", "PROPOSAL_SENT", "NEGOTIATION", "WON", "LOST"];
    /// <summary>Customer groups of the website (routes.ts industryKeys) + OTHER.</summary>
    public static readonly string[] Industries = ["DEVELOPER", "INVESTMENT", "AGENCY", "BROKERAGE", "PROPERTY_MANAGEMENT", "INDUSTRIAL", "COMMERCIAL", "RESIDENTIAL", "OTHER"];
    public static readonly string[] JobTitles = ["OWNER_CEO", "BOARD", "DIRECTOR", "MANAGER", "IT", "SPECIALIST", "OTHER"];
    public static readonly string[] Sizes = ["1-50", "51-200", "201-500", "501-1000", "1000+"];
    public static readonly string[] ProjectCounts = ["0", "1-2", "3-5", "6-10", "11-20", "20+"];
    public static readonly string[] DeploymentModes = ["CLOUD", "ON_PREMISE", "HYBRID", "UNDECIDED"];
    /// <summary>LandCore modules (routes.ts featureKeys, upper case) + AI.</summary>
    public static readonly string[] Modules = ["PROJECTS", "INVENTORY", "PLANNING", "LEGAL", "PRICING", "CRM", "SALES", "BROKERS", "MARKETING", "CONTRACTS",
        "FINANCE", "ACCOUNTING", "INVESTMENT", "HANDOVER", "DOCUMENTS", "ANALYTICS", "OPERATIONS", "PORTALS", "ADMINISTRATION", "AI"];
    public static readonly string[] ActivityTypes = ["CALL", "EMAIL", "MEETING", "NOTE"];
    public const long MinFillMs = 2000;

    [GeneratedRegex(@"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")] public static partial Regex EmailRx();
    [GeneratedRegex(@"[\s().+\-]")] private static partial Regex PhoneStrip();
    [GeneratedRegex(@"^\d{9,15}$")] private static partial Regex PhoneDigits();
    [GeneratedRegex(@"^[a-z0-9][a-z0-9-]{2,59}$")] private static partial Regex ResourceKey();
    [GeneratedRegex(@"[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]")] private static partial Regex ControlChars();

    /// <summary>Trims, removes control characters and caps length. Output is still treated as untrusted (HTML-encoded on display).</summary>
    public static string? Clean(string? s, int max)
    {
        if (s is null) return null;
        var t = ControlChars().Replace(s, "").Trim();
        if (t.Length == 0) return null;
        return t.Length > max ? t[..max] : t;
    }

    public static Dictionary<string, string> Validate(LeadRequest r)
    {
        var e = new Dictionary<string, string>();
        void Req(string field, string? v) { if (string.IsNullOrWhiteSpace(v)) e[field] = "required"; }
        void Max(string field, string? v, int n) { if (v is not null && v.Trim().Length > n) e[field] = "too_long"; }
        void OneOf(string field, string? v, string[] allowed, bool required)
        {
            if (string.IsNullOrWhiteSpace(v)) { if (required) e[field] = "required"; }
            else if (!allowed.Contains(v)) e[field] = "invalid";
        }

        OneOf("type", r.Type, Types, true);
        var full = IsFullForm(r.Type);
        var callback = r.Type == "CALLBACK";
        var resource = r.Type == "RESOURCE";
        Req("fullName", r.FullName); Max("fullName", r.FullName, 120);
        if (!callback) Req("companyName", r.CompanyName);
        Max("companyName", r.CompanyName, 200);
        if (!resource) Req("phone", r.Phone);
        if (!string.IsNullOrWhiteSpace(r.Phone) && (r.Phone.Length > 30 || !PhoneDigits().IsMatch(PhoneStrip().Replace(r.Phone, "")))) e["phone"] = "invalid";
        if (!callback) Req("email", r.Email);
        if (!string.IsNullOrWhiteSpace(r.Email) && (r.Email.Trim().Length > 200 || !EmailRx().IsMatch(r.Email.Trim()))) e["email"] = "invalid";
        OneOf("industry", r.Industry, Industries, full);
        OneOf("companySize", r.CompanySize, Sizes, full);
        OneOf("jobTitle", r.JobTitle, JobTitles, false);
        OneOf("projectCount", r.ProjectCount, ProjectCounts, false);
        OneOf("deploymentMode", r.DeploymentMode, DeploymentModes, false);
        OneOf("package", r.Package, Packages, r.Type == "QUOTE");
        OneOf("leadSource", r.LeadSource, LeadSources, false);
        if (string.IsNullOrWhiteSpace(r.Resource)) { if (resource) e["resource"] = "required"; }
        else if (!ResourceKey().IsMatch(r.Resource)) e["resource"] = "invalid";
        // Demo and quote need at least one module ("Nhu cầu triển khai"); the general contact form may leave it empty.
        if (r.Modules is null || r.Modules.Length == 0) { if (r.Type is "DEMO" or "QUOTE") e["modules"] = "required"; }
        else if (r.Modules.Length > Modules.Length || r.Modules.Any(m => !Modules.Contains(m))) e["modules"] = "invalid";
        Max("requirements", r.Requirements, 2000);
        if (!string.IsNullOrWhiteSpace(r.PreferredDate) && !DateOnly.TryParseExact(r.PreferredDate, "yyyy-MM-dd", out _)) e["preferredDate"] = "invalid";
        if (!r.Consent) e["consent"] = "required";
        if (string.IsNullOrWhiteSpace(r.ConsentVersion) || r.ConsentVersion.Length > 30) e["consentVersion"] = "required";
        if (r.Locale is not ("vi" or "en")) e["locale"] = "invalid";
        return e;
    }
}
