using Microsoft.AspNetCore.Mvc;
using System.Diagnostics;
using WimvaWeb.Models;
using WimvaWeb.Services;

namespace WimvaWeb.Controllers;

public class HomeController : Controller
{
    private readonly ILogger<HomeController> _logger;
    private readonly IEnquiryEmailSender _emailSender;

    public HomeController(ILogger<HomeController> logger, IEnquiryEmailSender emailSender)
    {
        _logger = logger;
        _emailSender = emailSender;
    }

    public IActionResult Index() => View();
    public IActionResult About() => View();
    public IActionResult Services() => View();
    public IActionResult Gallery() => View();
    public IActionResult Shop() => View();
    public IActionResult Contact() => View();

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Contact(ContactFormModel model, CancellationToken ct)
    {
        if (!ModelState.IsValid)
            return View(model);

        if (await _emailSender.SendAsync(model, ct))
        {
            TempData["Success"] = "Thank you for your enquiry! We will be in touch shortly.";
            return RedirectToAction(nameof(Contact));
        }

        // Keep what the visitor typed and give them another way to reach us.
        ViewData["SendError"] = "Sorry, your enquiry could not be sent right now. Please try again, or call or WhatsApp Wilfred on 065 649 9256.";
        return View(model);
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }
}
