using System.Globalization;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Mvc;
using Nop.Core;
using Nop.Core.Domain.Catalog;
using Nop.Core.Domain.Orders;
using Nop.Services.Catalog;
using Nop.Services.Common.Pdf;
using Nop.Services.Localization;
using Nop.Services.Media;
using Nop.Services.Orders;
using Nop.Services.Seo;
using Nop.Web.Factories;
using PdfRpt.Core.Contracts;

namespace Nop.Web.Controllers;

/// <summary>
/// CodeVault storefront routes and intelligent AI Script Architect assistant.
/// </summary>
public class CodeVaultController(
    IProductService productService,
    ICategoryService categoryService,
    IUrlRecordService urlRecordService,
    IPictureService pictureService,
    ILocalizationService localizationService,
    IProductModelFactory productModelFactory,
    IShoppingCartService shoppingCartService,
    IStoreContext storeContext,
    IWorkContext workContext,
    IWebHostEnvironment webHostEnvironment,
    ILogger<CodeVaultController> logger) : BasePublicController
{
    private static readonly HttpClient AiHttp = new() { Timeout = TimeSpan.FromSeconds(85) };
    private static readonly SemaphoreSlim AiSlots = new(4, 4);
    private static readonly string[] PreferredModels = ["qwen3:4b-instruct", "qwen2.5:latest", "llama3.1:latest"];
    private static readonly string[] ValidCategories = ["ecommerce-scripts", "saas-dashboards", "booking-lms-portals", "corporate-landing-kits"];

    private static string _cachedModel;
    private static DateTime _modelCheckedUtc = DateTime.MinValue;

    [HttpGet("scripts")]
    public async Task<IActionResult> Catalog()
    {
        var store = await storeContext.GetCurrentStoreAsync();
        var products = await productService.SearchProductsAsync(pageSize: 200, storeId: store.Id, visibleIndividuallyOnly: true);
        var models = await productModelFactory.PrepareProductOverviewModelsAsync(products, preparePriceModel: true, preparePictureModel: true, productThumbPictureSize: 420);
        return View(models);
    }

    [HttpGet("ai-architect")]
    public IActionResult Architect() => View();

    [HttpGet("codevault/presentation")]
    public IActionResult Presentation()
    {
        var path = Path.GetFullPath(Path.Combine(webHostEnvironment.ContentRootPath, "..", "..", "..", "docs", "CodeVault-Presentation.html"));
        if (!System.IO.File.Exists(path))
            return NotFound("Presentation not found.");
        return PhysicalFile(path, "text/html; charset=utf-8");
    }

    [HttpGet("codevault/sample-invoice")]
    public async Task<IActionResult> SampleInvoice()
    {
        var language = await workContext.GetWorkingLanguageAsync();
        var ar = language.Rtl;
        var document = new InvoiceDocument
        {
            Language = language,
            FontName = ar ? "Vazirmatn" : "OpenSans",
            FontSize = 10,
            ImageTargetSize = 60,
            PageSize = PdfPageSize.A4,
            OrderNumberText = "CV-2026-1042",
            OrderDateUser = DateTime.Today.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            StoreUrl = "http://localhost:5095",
            BillingAddress = new()
            {
                Name = ar ? "استوديو أفق للحلول الرقمية" : "Horizon Digital Studio",
                AddressLine = ar ? "الرياض، المملكة العربية السعودية" : "San Francisco, CA, USA",
                PaymentMethod = ar ? "الدفع الفوري للترخيص الرقمي" : "Instant Digital License Checkout"
            },
            ShippingAddress = new(),
            Products =
            [
                new() { Name = "CartPulse Pro — Multi-Vendor Marketplace (CV-EC-001)", Price = "$189.00", Quantity = "1", Total = "$189.00" },
                new() { Name = "MetricForge — Multi-Tenant SaaS Starter Kit (CV-SA-001)", Price = "$199.00", Quantity = "1", Total = "$199.00" }
            ],
            Totals = new()
            {
                SubTotal = "$388.00",
                Discount = "-$58.20 (VAULT15)",
                Shipping = "$0.00 (Instant Digital Delivery)",
                OrderTotal = "$329.80"
            },
            OrderNotes = [],
            CheckoutAttributes = ar ? "ترخيص تجاري كامل مع الكود المصدري" : "Full Commercial Source Code License",
            FooterTextColumn1 = [ar ? "تسليم رقمي فوري مع التوثيق والتحديثات" : "Instant Digital Source Code Delivery & Documentation"],
            FooterTextColumn2 = ["CodeVault Marketplace · codevault.dev"],
            GetResourceAsync = (key, id) => localizationService.GetResourceAsync(key, id)
        };

        using var stream = new MemoryStream();
        document.Generate(stream);
        return File(stream.ToArray(), "application/pdf");
    }

    [HttpGet("codevault/ai-status")]
    public async Task<IActionResult> AiStatus(CancellationToken cancellationToken)
    {
        var model = await DetectBackendModelAsync(cancellationToken);
        return Json(new
        {
            online = !string.IsNullOrEmpty(model),
            status = "ready"
        });
    }

    [HttpGet("codevault/quick-search")]
    public async Task<IActionResult> QuickSearch(string q)
    {
        var store = await storeContext.GetCurrentStoreAsync();
        var lang = await workContext.GetWorkingLanguageAsync();
        var ar = lang.Rtl;
        var term = (q ?? "").Trim();
        var all = (await productService.SearchProductsAsync(pageSize: 200, storeId: store.Id, visibleIndividuallyOnly: true))
            .Where(p => !p.Deleted && p.Published)
            .ToList();

        var matches = new List<(Product Product, double Score, string Name)>();
        var tokens = Tokenize(term);
        foreach (var p in all)
        {
            var locName = await localizationService.GetLocalizedAsync(p, x => x.Name);
            var locShort = await localizationService.GetLocalizedAsync(p, x => x.ShortDescription);
            if (string.IsNullOrWhiteSpace(term))
            {
                if (p.ShowOnHomepage) matches.Add((p, 10, locName));
            }
            else
            {
                var corpus = $"{p.Name} {locName} {p.ShortDescription} {locShort} {PlainText(p.FullDescription)} {p.Sku}".ToLowerInvariant();
                var score = ComputeRelevanceScore(tokens, corpus, $"{p.Name} {locName}".ToLowerInvariant(), null);
                if (score > 0) matches.Add((p, score, locName));
            }
        }

        var top = matches.OrderByDescending(m => m.Score).ThenBy(m => m.Product.DisplayOrder).Take(8).ToList();
        var items = new List<object>();
        foreach (var m in top)
        {
            var pic = (await pictureService.GetPicturesByProductIdAsync(m.Product.Id, 1)).FirstOrDefault();
            items.Add(new
            {
                id = m.Product.Id,
                sku = m.Product.Sku,
                name = m.Name,
                url = "/" + await urlRecordService.GetSeNameAsync(m.Product),
                image = await pictureService.GetPictureUrlAsync(pic?.Id ?? 0, 180),
                price = "$" + m.Product.Price.ToString("0.00", CultureInfo.InvariantCulture)
            });
        }
        return Json(new { query = term, count = matches.Count, items, rtl = ar });
    }

    [HttpGet("codevault/script-preview/{id:int}")]
    public async Task<IActionResult> ScriptPreview(int id)
    {
        var p = await productService.GetProductByIdAsync(id);
        if (p is null || p.Deleted || !p.Published)
            return NotFound();

        var pic = (await pictureService.GetPicturesByProductIdAsync(p.Id, 1)).FirstOrDefault();
        var name = await localizationService.GetLocalizedAsync(p, x => x.Name);
        var shortDesc = await localizationService.GetLocalizedAsync(p, x => x.ShortDescription);
        var fullDesc = await localizationService.GetLocalizedAsync(p, x => x.FullDescription);
        var features = Regex.Matches(fullDesc ?? "", "<li>(.*?)</li>", RegexOptions.Singleline | RegexOptions.IgnoreCase)
            .Select(m => PlainText(m.Groups[1].Value))
            .Where(s => !string.IsNullOrWhiteSpace(s))
            .Take(6)
            .ToArray();

        return Json(new
        {
            id = p.Id,
            sku = p.Sku,
            name,
            shortDescription = PlainText(shortDesc),
            url = "/" + await urlRecordService.GetSeNameAsync(p),
            image = await pictureService.GetPictureUrlAsync(pic?.Id ?? 0, 720),
            price = "$" + p.Price.ToString("0.00", CultureInfo.InvariantCulture),
            oldPrice = p.OldPrice > p.Price ? "$" + p.OldPrice.ToString("0.00", CultureInfo.InvariantCulture) : null,
            features
        });
    }

    [HttpPost("codevault/ai-recommend")]
    [ValidateAntiForgeryToken]
    [RequestSizeLimit(32768)]
    public async Task<IActionResult> Recommend(
        string query,
        decimal? budget,
        string category,
        string stack,
        string language,
        string history,
        string mode,
        CancellationToken cancellationToken)
    {
        var ar = string.Equals(language, "ar", StringComparison.OrdinalIgnoreCase);
        var isBundle = string.Equals(mode, "bundle", StringComparison.OrdinalIgnoreCase);
        if (string.IsNullOrWhiteSpace(query) || query.Trim().Length < 2 || query.Length > 800)
        {
            return BadRequest(new
            {
                message = ar
                    ? "اكتب وصفًا مختصرًا لفكرة مشروعك أو ما تبحث عنه."
                    : "Please describe your website idea or what you are looking for."
            });
        }

        // Auto-extract inline budget from natural language if user typed e.g. "under $150" or "تحت 150"
        if (!budget.HasValue)
        {
            var budgetMatch = Regex.Match(query, @"(?:under|below|max|less than|<=|<|تحت|أقل من|بحد أقصى|ميزانية)\s*\$?\s*(\d{2,4})", RegexOptions.IgnoreCase);
            if (budgetMatch.Success && decimal.TryParse(budgetMatch.Groups[1].Value, out var parsedBudget) && parsedBudget >= 30 && parsedBudget <= 10000)
                budget = parsedBudget;
        }

        if (budget is <= 0 or > 10000)
        {
            return BadRequest(new
            {
                message = ar
                    ? "أدخل ميزانية صحيحة بالدولار (حتى 10,000$)."
                    : "Please enter a valid positive USD budget (up to $10,000)."
            });
        }

        if (!string.IsNullOrEmpty(category) && !ValidCategories.Contains(category))
            return BadRequest(new { message = "Invalid category filter." });

        if (!await AiSlots.WaitAsync(TimeSpan.FromSeconds(5), cancellationToken))
        {
            return StatusCode(429, new
            {
                message = ar ? "المساعد الذكي يعالج طلبًا آخر الآن، حاول بعد لحظات." : "AI Advisor is processing another request right now. Please try again shortly."
            });
        }

        try
        {
            var store = await storeContext.GetCurrentStoreAsync();
            var allProducts = (await productService.SearchProductsAsync(pageSize: 200, storeId: store.Id, visibleIndividuallyOnly: true))
                .Where(p => !p.Deleted && p.Published && !p.DisableBuyButton && !p.CallForPrice)
                .ToList();

            var eligibleIds = allProducts.Select(p => p.Id).ToHashSet();
            if (!string.IsNullOrEmpty(category))
            {
                int? categoryId = null;
                foreach (var c in await categoryService.GetAllCategoriesAsync(store.Id))
                {
                    if (string.Equals(await urlRecordService.GetSeNameAsync(c, 0), category, StringComparison.OrdinalIgnoreCase))
                    {
                        categoryId = c.Id;
                        break;
                    }
                }

                if (!categoryId.HasValue)
                    eligibleIds.Clear();
                else
                    eligibleIds.IntersectWith((await productService.SearchProductsAsync(
                        pageSize: 200, storeId: store.Id, categoryIds: [categoryId.Value], visibleIndividuallyOnly: true))
                        .Select(p => p.Id));
            }

            var filtered = allProducts
                .Where(p => eligibleIds.Contains(p.Id) && (isBundle || !budget.HasValue || p.Price <= budget.Value))
                .ToList();

            if (!string.IsNullOrWhiteSpace(stack))
            {
                var stackMatches = filtered
                    .Where(p => $"{p.Name} {p.ShortDescription} {p.FullDescription}".Contains(stack.Trim(), StringComparison.OrdinalIgnoreCase))
                    .ToList();
                if (stackMatches.Count > 0)
                    filtered = stackMatches;
            }

            if (filtered.Count == 0)
            {
                return Json(new
                {
                    aiActive = true,
                    summary = ar
                        ? "لم نجد سكربتًا يطابق جميع الشروط الحالية (الميزانية والتصنيف معًا). جرّب رفع الميزانية قليلًا أو اختيار «كل التصنيفات» لعرض أقرب الحلول الجاهزة."
                        : "No scripts matched every active constraint simultaneously. Try raising your max budget slightly or selecting All Categories to explore the closest production fits.",
                    roadmap = Array.Empty<string>(),
                    products = Array.Empty<object>()
                });
            }

            // Combine current query with brief recent conversation context for accurate follow-ups
            var combinedQuery = string.IsNullOrWhiteSpace(history)
                ? query
                : $"{query} {history}";
            var queryTokens = Tokenize(combinedQuery + " " + (stack ?? ""));

            var scored = new List<(Product Product, double Score, string NameAr, string ShortAr)>();
            foreach (var p in filtered)
            {
                var nameAr = await localizationService.GetLocalizedAsync(p, x => x.Name);
                var shortAr = await localizationService.GetLocalizedAsync(p, x => x.ShortDescription);
                var plainFull = PlainText(p.FullDescription);
                var corpus = $"{p.Name} {nameAr} {p.ShortDescription} {shortAr} {plainFull} {p.Sku}".ToLowerInvariant();
                var score = ComputeRelevanceScore(queryTokens, corpus, $"{p.Name} {nameAr}".ToLowerInvariant(), stack);
                scored.Add((p, score, nameAr, shortAr));
            }

            var shortlist = scored
                .OrderByDescending(x => x.Score)
                .ThenBy(x => x.Product.Price)
                .Take(6)
                .ToList();

            var modelName = await DetectBackendModelAsync(cancellationToken);
            AiLlmResult llmResult = null;
            if (!string.IsNullOrEmpty(modelName))
            {
                llmResult = await AskAiRecommendAsync(modelName, query.Trim(), history, budget, stack, ar, shortlist, cancellationToken);
            }

            var finalPicks = new List<(Product Product, int MatchScore, string Reason)>();
            if (llmResult?.Picks is { Count: > 0 })
            {
                foreach (var pick in llmResult.Picks)
                {
                    var match = shortlist.FirstOrDefault(x => string.Equals(x.Product.Sku, pick.Sku, StringComparison.OrdinalIgnoreCase));
                    if (match.Product is not null && finalPicks.All(fp => fp.Product.Id != match.Product.Id))
                    {
                        var clamped = Math.Clamp(pick.MatchScore, 78, 99);
                        var reasonText = !string.IsNullOrWhiteSpace(pick.Reason)
                            ? pick.Reason
                            : PlainText(ar ? match.ShortAr : match.Product.ShortDescription);
                        finalPicks.Add((match.Product, clamped, reasonText));
                    }
                }
            }

            var fallbackRank = 95;
            foreach (var cand in shortlist)
            {
                if (finalPicks.Count >= 4) break;
                if (finalPicks.Any(fp => fp.Product.Id == cand.Product.Id)) continue;
                var localizedShort = ar ? cand.ShortAr : cand.Product.ShortDescription;
                finalPicks.Add((cand.Product, fallbackRank, PlainText(localizedShort)));
                fallbackRank = Math.Max(80, fallbackRank - 4);
            }

            // In Complete Stack Bundle mode, curate a complementary 2-3 script launch kit (Core App + Landing/Docs companion)
            if (isBundle && finalPicks.Count > 0)
            {
                var core = finalPicks[0];
                var bundle = new List<(Product Product, int MatchScore, string Reason)> { core };
                var usedSkus = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { core.Product.Sku ?? "" };
                var coreCatPrefix = (core.Product.Sku ?? "").Length >= 6 ? core.Product.Sku[..6] : "";
                var remainingBudget = budget.HasValue ? Math.Max(0, budget.Value - core.Product.Price) : decimal.MaxValue;

                // Pick complementary corporate/landing/docs or SaaS companion scripts that fit remaining budget
                var companionCandidates = allProducts
                    .Where(p => !usedSkus.Contains(p.Sku ?? "") &&
                                !(p.Sku ?? "").StartsWith(coreCatPrefix, StringComparison.OrdinalIgnoreCase) &&
                                p.Price <= remainingBudget)
                    .OrderByDescending(p => (p.Sku ?? "").StartsWith("CV-CL-", StringComparison.OrdinalIgnoreCase) ? 2 : 1)
                    .ThenBy(p => p.Price)
                    .ToList();

                foreach (var comp in companionCandidates)
                {
                    if (bundle.Count >= 3) break;
                    if (budget.HasValue && bundle.Sum(b => b.Product.Price) + comp.Price > budget.Value) continue;
                    var compDesc = await localizationService.GetLocalizedAsync(comp, x => x.ShortDescription);
                    var roleNote = (comp.Sku ?? "").StartsWith("CV-CL-", StringComparison.OrdinalIgnoreCase)
                        ? (ar ? "موقع تسويقي أو توثيق مكمل لإطلاق الحزمة بالكامل." : "Complementary marketing site or docs portal to complete your launch.")
                        : PlainText(compDesc);
                    bundle.Add((comp, 92 - bundle.Count * 2, roleNote));
                    usedSkus.Add(comp.Sku ?? "");
                    if (bundle.Count >= 2 && comp.Price > 90) break;
                }

                if (bundle.Count >= 2)
                    finalPicks = bundle;
            }

            var productDtos = new List<object>();
            var selectedProducts = new List<Product>();
            foreach (var item in finalPicks.Take(isBundle ? 3 : 4))
            {
                var p = item.Product;
                selectedProducts.Add(p);
                var picture = (await pictureService.GetPicturesByProductIdAsync(p.Id, 1)).FirstOrDefault();
                var imageUrl = await pictureService.GetPictureUrlAsync(picture?.Id ?? 0, 420);
                var localizedName = await localizationService.GetLocalizedAsync(p, x => x.Name);
                var seName = await urlRecordService.GetSeNameAsync(p);
                var bestForItem = ComputeBestVoucher([(p, 1)]);
                productDtos.Add(new
                {
                    id = p.Id,
                    sku = p.Sku,
                    name = localizedName,
                    url = "/" + seName,
                    image = imageUrl,
                    price = "$" + p.Price.ToString("0.00", CultureInfo.InvariantCulture),
                    rawPrice = p.Price,
                    matchScore = item.MatchScore,
                    reason = item.Reason,
                    bestVoucher = bestForItem.Code,
                    voucherSavings = "$" + bestForItem.Savings.ToString("0.00", CultureInfo.InvariantCulture)
                });
            }

            var summary = !string.IsNullOrWhiteSpace(llmResult?.Summary)
                ? llmResult.Summary
                : (ar
                    ? "بناءً على متطلبات مشروعك، رشّحنا لك أقوى السكربتات الجاهزة للإنتاج التي توفر لك الوقت وتغطي احتياجاتك التقنية مباشرة."
                    : "Based on your project goals, we selected the highest-fit production scripts from CodeVault to get you launched fast with full source code.");

            var roadmap = llmResult?.Roadmap is { Count: > 0 }
                ? llmResult.Roadmap.Take(3).ToArray()
                : (ar
                    ? new[]
                    {
                        "اختر السكربت الأعلى توافقًا وأضفه للسلة مع كود الخصم VAULT15 لتوفير 15%.",
                        "خصّص الهوية البصرية والشعار وإعدادات قاعدة البيانات وبوابة الدفع.",
                        "انشر موقعك على خادمك السحابي مع كامل الكود المصدري والترخيص التجاري."
                    }
                    : new[]
                    {
                        "Pick your highest-matched script and apply voucher VAULT15 in Cart to save 15%.",
                        "Customize brand colors, logo, environment variables, and database setup.",
                        "Deploy straight to production with full commercial source code ownership."
                    });

            object bundleInfo = null;
            if (isBundle && selectedProducts.Count >= 2)
            {
                var subtotal = selectedProducts.Sum(x => x.Price);
                var bestBundleVoucher = ComputeBestVoucher(selectedProducts.Select(x => (x, 1)));
                var finalTotal = Math.Max(0, subtotal - bestBundleVoucher.Savings);
                bundleInfo = new
                {
                    count = selectedProducts.Count,
                    subtotal = "$" + subtotal.ToString("0.00", CultureInfo.InvariantCulture),
                    bestVoucher = bestBundleVoucher.Code,
                    savings = "$" + bestBundleVoucher.Savings.ToString("0.00", CultureInfo.InvariantCulture),
                    finalTotal = "$" + finalTotal.ToString("0.00", CultureInfo.InvariantCulture)
                };
            }

            return Json(new
            {
                aiActive = llmResult is not null,
                mode = isBundle ? "bundle" : "single",
                bundle = bundleInfo,
                summary,
                roadmap,
                products = productDtos
            });
        }
        finally
        {
            AiSlots.Release();
        }
    }

    [HttpPost("codevault/ai-compare")]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Compare(int firstId, int secondId, string goal, string language, CancellationToken cancellationToken)
    {
        var ar = string.Equals(language, "ar", StringComparison.OrdinalIgnoreCase);
        var p1 = await productService.GetProductByIdAsync(firstId);
        var p2 = await productService.GetProductByIdAsync(secondId);
        if (p1 is null || p2 is null || p1.Deleted || p2.Deleted || !p1.Published || !p2.Published)
            return BadRequest(new { message = ar ? "اختر سكربتين صالحين للمقارنة." : "Please select two valid scripts to compare." });

        var n1 = await localizationService.GetLocalizedAsync(p1, x => x.Name);
        var n2 = await localizationService.GetLocalizedAsync(p2, x => x.Name);
        var s1 = PlainText(await localizationService.GetLocalizedAsync(p1, x => x.ShortDescription));
        var s2 = PlainText(await localizationService.GetLocalizedAsync(p2, x => x.ShortDescription));
        var modelName = await DetectBackendModelAsync(cancellationToken);

        if (!string.IsNullOrEmpty(modelName))
        {
            try
            {
                var prompt = ar
                    ? $"قارن باختصار ووضوح بين هذين السكربتين لمشروع: {goal ?? "إطلاق موقع تجاري احترافي"}. أرجع JSON فقط بالحقول: winner, summary, bestForFirst, bestForSecond.\n1) {n1} (${p1.Price:0}): {s1}\n2) {n2} (${p2.Price:0}): {s2}"
                    : $"Compare these two website scripts clearly for this goal: {goal ?? "launching a production web business"}. Return ONLY compact JSON with keys: winner, summary, bestForFirst, bestForSecond.\n1) {n1} (${p1.Price:0}): {s1}\n2) {n2} (${p2.Price:0}): {s2}";

                var rawJson = await CallAiJsonAsync(modelName, prompt, cancellationToken);
                if (!string.IsNullOrWhiteSpace(rawJson))
                {
                    using var doc = JsonDocument.Parse(rawJson);
                    var root = doc.RootElement;
                    return Json(new
                    {
                        aiActive = true,
                        firstName = n1,
                        secondName = n2,
                        winner = GetJsonStr(root, "winner") ?? n1,
                        summary = GetJsonStr(root, "summary") ?? "",
                        bestForFirst = GetJsonStr(root, "bestForFirst") ?? s1,
                        bestForSecond = GetJsonStr(root, "bestForSecond") ?? s2
                    });
                }
            }
            catch (Exception ex)
            {
                logger.LogWarning("AI compare fallback: {Message}", ex.Message);
            }
        }

        return Json(new
        {
            aiActive = false,
            firstName = n1,
            secondName = n2,
            winner = n1,
            summary = ar
                ? $"كلا السكربتين جاهزان للإنتاج بكود مصدري كامل؛ يتميز {n1} بسعر ${p1.Price:0} مقابل {n2} بسعر ${p2.Price:0} بحسب نطاق الميزات المطلوب."
                : $"Both scripts ship with full source code; {n1} (${p1.Price:0}) and {n2} (${p2.Price:0}) differ primarily in architecture focus and target workflow.",
            bestForFirst = s1,
            bestForSecond = s2
        });
    }

    private async Task<string> DetectBackendModelAsync(CancellationToken cancellationToken)
    {
        if (DateTime.UtcNow - _modelCheckedUtc < TimeSpan.FromSeconds(45) && !string.IsNullOrEmpty(_cachedModel))
            return _cachedModel;

        try
        {
            using var cts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
            cts.CancelAfter(TimeSpan.FromSeconds(3));
            using var resp = await AiHttp.GetAsync("http://127.0.0.1:11434/api/tags", cts.Token);
            if (!resp.IsSuccessStatusCode) return null;
            using var doc = JsonDocument.Parse(await resp.Content.ReadAsStringAsync(cts.Token));
            var names = doc.RootElement.GetProperty("models")
                .EnumerateArray()
                .Select(m => m.GetProperty("name").GetString())
                .Where(n => !string.IsNullOrWhiteSpace(n))
                .ToList();

            var chosen = PreferredModels.FirstOrDefault(pref => names.Any(n => n.Equals(pref, StringComparison.OrdinalIgnoreCase)))
                         ?? names.FirstOrDefault(n => !n.Contains("embed", StringComparison.OrdinalIgnoreCase));
            _cachedModel = chosen;
            _modelCheckedUtc = DateTime.UtcNow;
            return chosen;
        }
        catch
        {
            return null;
        }
    }

    private async Task<AiLlmResult> AskAiRecommendAsync(
        string modelName,
        string query,
        string history,
        decimal? budget,
        string stack,
        bool ar,
        List<(Product Product, double Score, string NameAr, string ShortAr)> shortlist,
        CancellationToken cancellationToken)
    {
        try
        {
            var sb = new StringBuilder();
            sb.AppendLine(ar
                ? "أنت مستشار CodeVault الذكي لمساعدة العملاء على اختيار أفضل سكربت موقع جاهز. أجب بوضوح ومهنية باللغة العربية وأرجع JSON فقط:"
                : "You are CodeVault AI Script Architect helping customers pick the best ready-made website script. Reply helpfully and concisely in English. Return ONLY compact JSON:");
            sb.AppendLine("{\"summary\":\"2 helpful sentences tailored to the user goal\",\"roadmap\":[\"actionable step 1\",\"actionable step 2\",\"actionable step 3\"],\"picks\":[{\"sku\":\"CV-...\",\"matchScore\":96,\"reason\":\"specific 1-sentence fit explanation\"}]}");
            sb.AppendLine($"User Request: {query}");
            if (!string.IsNullOrWhiteSpace(history))
                sb.AppendLine($"Previous Context: {(history.Length > 180 ? history[..180] : history)}");
            if (budget.HasValue) sb.AppendLine($"Max Budget: ${budget.Value:0}");
            if (!string.IsNullOrWhiteSpace(stack)) sb.AppendLine($"Preferred Stack: {stack}");
            sb.AppendLine("Available Scripts (pick top 3 only from this list):");
            foreach (var c in shortlist.Take(4))
            {
                var brief = PlainText(ar ? c.ShortAr : c.Product.ShortDescription);
                if (brief.Length > 95) brief = brief[..95];
                sb.AppendLine($"- {c.Product.Sku} | {c.Product.Name} | ${c.Product.Price:0} | {brief}");
            }

            var rawJson = await CallAiJsonAsync(modelName, sb.ToString(), cancellationToken);
            if (string.IsNullOrWhiteSpace(rawJson)) return null;

            using var doc = JsonDocument.Parse(rawJson);
            var root = doc.RootElement;
            var res = new AiLlmResult
            {
                Summary = GetJsonStr(root, "summary"),
                Roadmap = [],
                Picks = []
            };

            if (root.TryGetProperty("roadmap", out var rm) && rm.ValueKind == JsonValueKind.Array)
            {
                foreach (var item in rm.EnumerateArray())
                    if (item.ValueKind == JsonValueKind.String && !string.IsNullOrWhiteSpace(item.GetString()))
                        res.Roadmap.Add(item.GetString());
            }

            if (root.TryGetProperty("picks", out var picks) && picks.ValueKind == JsonValueKind.Array)
            {
                foreach (var item in picks.EnumerateArray())
                {
                    var sku = GetJsonStr(item, "sku");
                    if (string.IsNullOrWhiteSpace(sku)) continue;
                    var score = 92;
                    if (item.TryGetProperty("matchScore", out var ms) && ms.ValueKind == JsonValueKind.Number && ms.TryGetInt32(out var parsed))
                        score = parsed;
                    res.Picks.Add(new AiPick(sku, score, GetJsonStr(item, "reason") ?? ""));
                }
            }

            return res;
        }
        catch (Exception ex)
        {
            logger.LogWarning("AI recommend fallback: {Message}", ex.Message);
            return null;
        }
    }

    private static async Task<string> CallAiJsonAsync(string modelName, string prompt, CancellationToken cancellationToken)
    {
        using var cts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        cts.CancelAfter(TimeSpan.FromSeconds(75));

        var payload = new
        {
            model = modelName,
            stream = false,
            think = false,
            keep_alive = "20m",
            format = "json",
            options = new { temperature = 0.25, num_predict = 260 },
            messages = new[]
            {
                new { role = "system", content = "You return strictly valid compact JSON without markdown fences. Never mention AI model names or internal engines." },
                new { role = "user", content = prompt }
            }
        };

        using var response = await AiHttp.PostAsJsonAsync("http://127.0.0.1:11434/api/chat", payload, cts.Token);
        if (!response.IsSuccessStatusCode) return null;
        using var doc = JsonDocument.Parse(await response.Content.ReadAsStringAsync(cts.Token));
        var content = doc.RootElement.GetProperty("message").GetProperty("content").GetString()?.Trim();
        if (string.IsNullOrWhiteSpace(content)) return null;

        content = Regex.Replace(content, "<think>[\\s\\S]*?</think>", "", RegexOptions.IgnoreCase).Trim();
        if (content.StartsWith("```", StringComparison.Ordinal))
            content = Regex.Replace(content, "^```(?:json)?\\s*|\\s*```$", "", RegexOptions.Singleline).Trim();

        var start = content.IndexOf('{');
        var end = content.LastIndexOf('}');
        return start >= 0 && end > start ? content[start..(end + 1)] : null;
    }

    private static string GetJsonStr(JsonElement element, string propertyName)
    {
        if (element.TryGetProperty(propertyName, out var prop) && prop.ValueKind == JsonValueKind.String)
            return prop.GetString();
        return null;
    }

    private static string[] Tokenize(string text)
    {
        return Regex.Matches((text ?? "").ToLowerInvariant(), @"[\p{L}\p{N}\.#\+]{2,}")
            .Select(m => m.Value)
            .Distinct()
            .ToArray();
    }

    private static double ComputeRelevanceScore(string[] tokens, string corpus, string titleLower, string stack)
    {
        double score = 0;
        foreach (var tok in tokens)
        {
            if (titleLower.Contains(tok, StringComparison.Ordinal)) score += 6.5;
            if (corpus.Contains(tok, StringComparison.Ordinal)) score += 2.5;
        }

        var synonyms = new (string Ar, string En)[]
        {
            ("متجر", "store"), ("سوق", "marketplace"), ("بائع", "vendor"), ("تجار", "multi-vendor"),
            ("مطعم", "restaurant"), ("أكل", "restaurant"), ("دورة", "course"), ("دورات", "lms"),
            ("تعليم", "academy"), ("أكاديمية", "academy"), ("منصة تعليمية", "lms"), ("عيادة", "clinic"),
            ("طبيب", "doctor"), ("مستشفى", "clinic"), ("فندق", "hotel"), ("شاليه", "vacation"),
            ("عقار", "real estate"), ("عقارات", "real estate"), ("توظيف", "job"), ("وظائف", "job"),
            ("تذاكر", "ticket"), ("فعاليات", "event"), ("مؤتمر", "conference"), ("سيارات", "car rental"),
            ("محاسبة", "accounting"), ("مخازن", "inventory"), ("نقاط بيع", "pos"), ("فواتير", "invoice"),
            ("عملاء", "crm"), ("مبيعات", "crm"), ("مشاريع", "kanban"), ("مهام", "kanban"),
            ("موارد", "hr"), ("رواتب", "payroll"), ("شركة", "corporate"), ("وكالة", "agency"),
            ("هبوط", "landing"), ("مدونة", "blog"), ("مطور", "portfolio"), ("شخصي", "portfolio"),
            ("ذكاء", "ai"), ("شحن", "courier"), ("طرود", "parcel"), ("مزاد", "auction"),
            ("صيدلية", "pharmacy"), ("أزياء", "fashion"), ("ملابس", "fashion"), ("بقالة", "grocery"),
            ("جملة", "wholesale"), ("صالون", "salon"), ("نادي", "fitness"), ("رياضي", "gym"),
            ("سفر", "travel"), ("سياحة", "travel"), ("قانون", "law"), ("محاماة", "legal"),
            ("دعم فني", "helpdesk"), ("تذاكر دعم", "ticketing"), ("مستقلين", "freelance"),
            ("اختبارات", "exam"), ("شهادات", "certification"), ("مجوهرات", "jewelry"), ("طباعة", "print")
        };

        var joinedQuery = string.Join(' ', tokens);
        foreach (var (arWord, enWord) in synonyms)
        {
            if (joinedQuery.Contains(arWord, StringComparison.Ordinal) && corpus.Contains(enWord, StringComparison.Ordinal))
                score += 8.0;
            if (joinedQuery.Contains(enWord, StringComparison.Ordinal) && corpus.Contains(arWord, StringComparison.Ordinal))
                score += 4.5;
        }

        if (!string.IsNullOrWhiteSpace(stack) && corpus.Contains(stack.Trim().ToLowerInvariant(), StringComparison.Ordinal))
            score += 9.5;

        return score;
    }

    [HttpPost("codevault/ai-product-qa")]
    [ValidateAntiForgeryToken]
    [RequestSizeLimit(16384)]
    public async Task<IActionResult> ProductQa(int productId, string question, string language, CancellationToken cancellationToken)
    {
        var ar = string.Equals(language, "ar", StringComparison.OrdinalIgnoreCase);
        if (string.IsNullOrWhiteSpace(question) || question.Trim().Length < 3 || question.Length > 400)
            return BadRequest(new { message = ar ? "اكتب سؤالك حول هذا السكربت (3–400 حرف)." : "Please enter your question about this script (3–400 characters)." });

        var p = await productService.GetProductByIdAsync(productId);
        if (p is null || p.Deleted || !p.Published)
            return NotFound();

        var name = await localizationService.GetLocalizedAsync(p, x => x.Name);
        var fullPlain = PlainText(await localizationService.GetLocalizedAsync(p, x => x.FullDescription));
        var bestVoucher = ComputeBestVoucher([(p, 1)]);
        var modelName = await DetectBackendModelAsync(cancellationToken);

        string answer = null;
        string tip = null;

        if (!string.IsNullOrEmpty(modelName))
        {
            try
            {
                var specSnippet = fullPlain.Length > 600 ? fullPlain[..600] : fullPlain;
                var prompt = ar
                    ? $"أنت مهندس حلول CodeVault. أجب العميل بوضوح وإيجاز عن هذا السكربت تحديدًا ({name} - {p.Sku} - ${p.Price:0}). الكوبون الأفضل له هو {bestVoucher.Code} (يوفر ${bestVoucher.Savings:0.00}).\nالمواصفات: {specSnippet}\nسؤال العميل: {question.Trim()}\nأرجع JSON فقط: {{\"answer\":\"إجابة واضحة في 2-3 جمل\",\"tip\":\"نصيحة تقنية أو ترخيص في جملة واحدة\"}}"
                    : $"You are a CodeVault Solutions Architect. Answer the customer's question specifically about this script ({name}, SKU {p.Sku}, ${p.Price:0}). Best voucher for it is {bestVoucher.Code} (saves ${bestVoucher.Savings:0.00}).\nSpecs: {specSnippet}\nQuestion: {question.Trim()}\nReturn ONLY compact JSON: {{\"answer\":\"clear 2-3 sentence answer\",\"tip\":\"1 practical launch/stack tip\"}}";

                var rawJson = await CallAiJsonAsync(modelName, prompt, cancellationToken);
                if (!string.IsNullOrWhiteSpace(rawJson))
                {
                    using var doc = JsonDocument.Parse(rawJson);
                    answer = GetJsonStr(doc.RootElement, "answer");
                    tip = GetJsonStr(doc.RootElement, "tip");
                }
            }
            catch (Exception ex)
            {
                logger.LogWarning("AI product QA fallback: {Message}", ex.Message);
            }
        }

        if (string.IsNullOrWhiteSpace(answer))
        {
            answer = ar
                ? $"يشمل سكربت {name} ({p.Sku}) الكود المصدري الكامل والنظيف 100% مع التوثيق وتهيئة قاعدة البيانات، ويمكنك تخصيص الهوية والألوان وإطلاقه مباشرة خلال ساعات."
                : $"{name} ({p.Sku}) ships with 100% unobfuscated full source code, database schema, and setup documentation so your team can rebrand and deploy directly to production.";
        }

        if (string.IsNullOrWhiteSpace(tip))
        {
            tip = ar
                ? $"طبّق كود {bestVoucher.Code} في السلة لتوفير ${bestVoucher.Savings:0.00} على هذا السكربت."
                : $"Apply voucher {bestVoucher.Code} in Cart to save ${bestVoucher.Savings:0.00} on this license.";
        }

        return Json(new
        {
            aiActive = !string.IsNullOrEmpty(modelName),
            answer,
            tip,
            bestVoucher = bestVoucher.Code,
            savings = "$" + bestVoucher.Savings.ToString("0.00", CultureInfo.InvariantCulture)
        });
    }

    [HttpGet("codevault/ai-cart-coach")]
    public async Task<IActionResult> CartCoach(CancellationToken cancellationToken)
    {
        var store = await storeContext.GetCurrentStoreAsync();
        var customer = await workContext.GetCurrentCustomerAsync();
        var lang = await workContext.GetWorkingLanguageAsync();
        var ar = lang.Rtl;

        var cartItems = await shoppingCartService.GetShoppingCartAsync(customer, ShoppingCartType.ShoppingCart, store.Id);
        if (cartItems.Count == 0)
            return Json(new { empty = true });

        var cartProducts = new List<(Product Product, int Quantity)>();
        var cartProductIds = new HashSet<int>();
        foreach (var item in cartItems)
        {
            var prod = await productService.GetProductByIdAsync(item.ProductId);
            if (prod is null || prod.Deleted) continue;
            cartProducts.Add((prod, item.Quantity));
            cartProductIds.Add(prod.Id);
        }

        var subtotal = cartProducts.Sum(x => x.Product.Price * x.Quantity);
        var best = ComputeBestVoucher(cartProducts);

        // Suggest 1 complementary script not already in cart (e.g., Landing/Docs companion for app scripts, or SaaS/E-Com core)
        var allProducts = (await productService.SearchProductsAsync(pageSize: 200, storeId: store.Id, visibleIndividuallyOnly: true))
            .Where(p => !p.Deleted && p.Published && !cartProductIds.Contains(p.Id))
            .ToList();

        var hasSaasOrEcom = cartProducts.Any(x => (x.Product.Sku ?? "").StartsWith("CV-SA-") || (x.Product.Sku ?? "").StartsWith("CV-EC-") || (x.Product.Sku ?? "").StartsWith("CV-BL-"));
        var companion = allProducts
            .Where(p => hasSaasOrEcom ? (p.Sku ?? "").StartsWith("CV-CL-") : (p.Sku ?? "").StartsWith("CV-SA-"))
            .OrderBy(p => p.Price)
            .FirstOrDefault() ?? allProducts.FirstOrDefault();

        object companionDto = null;
        if (companion is not null)
        {
            var pic = (await pictureService.GetPicturesByProductIdAsync(companion.Id, 1)).FirstOrDefault();
            var cName = await localizationService.GetLocalizedAsync(companion, x => x.Name);
            var cShort = await localizationService.GetLocalizedAsync(companion, x => x.ShortDescription);
            companionDto = new
            {
                id = companion.Id,
                sku = companion.Sku,
                name = cName,
                url = "/" + await urlRecordService.GetSeNameAsync(companion),
                image = await pictureService.GetPictureUrlAsync(pic?.Id ?? 0, 220),
                price = "$" + companion.Price.ToString("0.00", CultureInfo.InvariantCulture),
                reason = PlainText(cShort)
            };
        }

        var savingsStr = "$" + best.Savings.ToString("0.00", CultureInfo.InvariantCulture);
        var headline = ar
            ? $"أفضل قسيمة لسلتك الآن هي {best.Code} — توفّر لك {savingsStr} فورًا!"
            : $"Best voucher for your cart right now: {best.Code} — saves you {savingsStr}!";

        return Json(new
        {
            empty = false,
            subtotal = "$" + subtotal.ToString("0.00", CultureInfo.InvariantCulture),
            bestVoucher = best.Code,
            bestVoucherReason = best.Reason(ar),
            savings = savingsStr,
            headline,
            companion = companionDto
        });
    }

    private static (string Code, decimal Savings, Func<bool, string> Reason) ComputeBestVoucher(IEnumerable<(Product Product, int Quantity)> items)
    {
        var list = items.ToList();
        var subtotal = list.Sum(x => x.Product.Price * x.Quantity);
        var saasSubtotal = list.Where(x => (x.Product.Sku ?? "").StartsWith("CV-SA-", StringComparison.OrdinalIgnoreCase)).Sum(x => x.Product.Price * x.Quantity);

        var vault15 = Math.Round(subtotal * 0.15m, 2, MidpointRounding.AwayFromZero);
        var dev10 = Math.Min(10m, subtotal);
        var pro25 = Math.Round(saasSubtotal * 0.25m, 2, MidpointRounding.AwayFromZero);

        if (pro25 >= vault15 && pro25 >= dev10 && pro25 > 0)
            return ("PRO25", pro25, ar => ar ? "خصم 25% حصري على سكربتات SaaS ولوحات التحكم" : "25% OFF exclusive to SaaS & Dashboards");

        if (vault15 >= dev10)
            return ("VAULT15", vault15, ar => ar ? "خصم 15% على إجمالي قيمة السلة" : "15% OFF your entire cart subtotal");

        return ("DEV10", dev10, ar => ar ? "خصم فوري $10 (الأفضل للطلبات الأقل من $67)" : "$10 instant discount (optimal under $67)");
    }

    private static string PlainText(string html) =>
        System.Net.WebUtility.HtmlDecode(Regex.Replace(html ?? "", "<[^>]+>", " ")).Trim();

    private sealed class AiLlmResult
    {
        public string Summary { get; set; }
        public List<string> Roadmap { get; set; }
        public List<AiPick> Picks { get; set; }
    }

    private sealed record AiPick(string Sku, int MatchScore, string Reason);
}
