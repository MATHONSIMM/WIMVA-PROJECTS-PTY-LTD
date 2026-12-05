using System.Net;
using System.Net.Mail;
using System.Text;
using Microsoft.Extensions.Options;
using WimvaWeb.Models;

namespace WimvaWeb.Services;

/// <summary>Settings bound from the "Smtp" section of appsettings / environment variables.</summary>
public class SmtpOptions
{
    public string Host { get; set; } = string.Empty;
    public int Port { get; set; } = 587;
    public bool EnableSsl { get; set; } = true;
    public string? Username { get; set; }
    public string? Password { get; set; }

    /// <summary>Address the email is sent from. Must be allowed by the SMTP server.</summary>
    public string FromAddress { get; set; } = string.Empty;
    public string FromName { get; set; } = "WIMVA Projects Website";

    /// <summary>Inbox that receives website enquiries.</summary>
    public string ToAddress { get; set; } = "enquiries@wimvaprojects.co.za";

    /// <summary>
    /// For local testing: if set, emails are written as .eml files to this folder
    /// instead of being sent through an SMTP server.
    /// </summary>
    public string? PickupDirectory { get; set; }
}

public interface IEnquiryEmailSender
{
    Task<bool> SendAsync(ContactFormModel enquiry, CancellationToken ct = default);
}

public class EnquiryEmailSender : IEnquiryEmailSender
{
    private readonly SmtpOptions _options;
    private readonly ILogger<EnquiryEmailSender> _logger;

    public EnquiryEmailSender(IOptions<SmtpOptions> options, ILogger<EnquiryEmailSender> logger)
    {
        _options = options.Value;
        _logger = logger;
    }

    public async Task<bool> SendAsync(ContactFormModel enquiry, CancellationToken ct = default)
    {
        bool usePickup = !string.IsNullOrWhiteSpace(_options.PickupDirectory);

        if ((!usePickup && string.IsNullOrWhiteSpace(_options.Host)) || string.IsNullOrWhiteSpace(_options.FromAddress))
        {
            _logger.LogError("Enquiry from {Email} could not be sent: SMTP is not configured (Smtp:Host / Smtp:FromAddress).", enquiry.Email);
            return false;
        }

        try
        {
            using var message = new MailMessage
            {
                From = new MailAddress(_options.FromAddress, _options.FromName),
                Subject = $"Website enquiry: {OneLine(enquiry.Service)} - {OneLine(enquiry.FullName)}",
                Body = BuildBody(enquiry),
                IsBodyHtml = false,
                BodyEncoding = Encoding.UTF8,
                SubjectEncoding = Encoding.UTF8,
            };
            message.To.Add(_options.ToAddress);
            message.ReplyToList.Add(new MailAddress(enquiry.Email, OneLine(enquiry.FullName)));

            using var client = new SmtpClient();
            if (usePickup)
            {
                Directory.CreateDirectory(_options.PickupDirectory!);
                client.DeliveryMethod = SmtpDeliveryMethod.SpecifiedPickupDirectory;
                client.PickupDirectoryLocation = Path.GetFullPath(_options.PickupDirectory!);
            }
            else
            {
                client.Host = _options.Host;
                client.Port = _options.Port;
                client.EnableSsl = _options.EnableSsl;
                if (!string.IsNullOrWhiteSpace(_options.Username))
                    client.Credentials = new NetworkCredential(_options.Username, _options.Password);
            }

            await client.SendMailAsync(message, ct);
            _logger.LogInformation("Enquiry from {Email} sent to {To}.", enquiry.Email, _options.ToAddress);
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send enquiry from {Email}.", enquiry.Email);
            return false;
        }
    }

    private static string OneLine(string value) =>
        value.Replace("\r", " ").Replace("\n", " ").Trim();

    private static string BuildBody(ContactFormModel e)
    {
        var sb = new StringBuilder();
        sb.AppendLine("New enquiry from the WIMVA Projects website");
        sb.AppendLine();
        sb.AppendLine($"Name:    {e.FullName}");
        sb.AppendLine($"Email:   {e.Email}");
        sb.AppendLine($"Phone:   {(string.IsNullOrWhiteSpace(e.Phone) ? "(not given)" : e.Phone)}");
        sb.AppendLine($"Service: {e.Service}");
        sb.AppendLine();
        sb.AppendLine("Message:");
        sb.AppendLine(e.Message);
        sb.AppendLine();
        sb.AppendLine("Reply to this email to respond to the customer directly.");
        return sb.ToString();
    }
}
