# WIMVA Projects Website — ASP.NET Core MVC

**Client:** WIMVA Projects (Pty) Ltd  
**Built by:** M-Tech Business Solutions  
**Stack:** ASP.NET Core 8 MVC · Bootstrap 5 · Bootstrap Icons

## Running Locally

```bash
cd WimvaWeb
dotnet restore
dotnet run
```
Then open http://localhost:5000 (or the port shown in the terminal).

## Project Structure

```
WimvaWeb/
├── Controllers/
│   └── HomeController.cs       # All page actions + Contact POST
├── Models/
│   └── ContactFormModel.cs     # Contact form + ErrorViewModel
├── Views/
│   ├── Home/
│   │   ├── Index.cshtml        # Home page
│   │   ├── About.cshtml        # About page
│   │   ├── Services.cshtml     # Services page
│   │   ├── Gallery.cshtml      # Photo gallery with filter
│   │   └── Contact.cshtml      # Contact form
│   └── Shared/
│       ├── _Layout.cshtml      # Master layout (navbar, footer)
│       └── _ViewStart.cshtml
├── wwwroot/
│   ├── css/site.css            # Brand styles (navy + gold)
│   ├── js/site.js              # Gallery lightbox, counters, scroll FX
│   └── images/                 # 80 project images + Logo.png
└── WimvaWeb.csproj
```

## Brand Colours
- Navy: `#1B2B5E`
- Gold: `#C9A84C`

## Contact Details (from company profile)
- **Contact:** Wilfred
- **Phone:** 065 649 9256
- **Email:** enquiries@wimvaprojects.co.za

## Contact Form Email

Enquiries from the Contact page are emailed to `Smtp:ToAddress` (default
enquiries@wimvaprojects.co.za), with Reply-To set to the visitor's address.

- **Development:** emails are written as `.eml` files to `App_Data/sent-mail/`
  instead of being sent (see `appsettings.Development.json`).
- **Production:** set the SMTP details from the hosting / email provider. Keep the
  password out of `appsettings.json`; use environment variables instead:

```
Smtp__Host=mail.wimvaprojects.co.za
Smtp__Port=587
Smtp__Username=website@wimvaprojects.co.za
Smtp__Password=********
Smtp__FromAddress=website@wimvaprojects.co.za
```

If sending fails, the visitor sees an error with Wilfred's phone/WhatsApp number
and their form input is kept; the failure is written to the app log.
