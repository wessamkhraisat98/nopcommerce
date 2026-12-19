param(
    [string]$Server = 'localhost',
    [string]$Database = 'CodeVaultStore',
    [string]$StoreUrl = 'http://localhost:5095/'
)
$ErrorActionPreference = 'Stop'
if ($Database -in @('master','model','msdb','tempdb')) { throw 'Refusing to import into a system database.' }

$projectRoot = Split-Path $PSScriptRoot -Parent
Add-Type -AssemblyName System.Web.Extensions

function Read-JsonHashtable([string]$Path) {
    $ser = [System.Web.Script.Serialization.JavaScriptSerializer]::new()
    $ser.MaxJsonLength = 67108864
    return $ser.DeserializeObject([IO.File]::ReadAllText($Path, [Text.Encoding]::UTF8))
}

$catalog = [IO.File]::ReadAllText((Join-Path $projectRoot 'store-data\catalog.json'), [Text.Encoding]::UTF8) | ConvertFrom-Json
$connection = [System.Data.SqlClient.SqlConnection]::new("Server=$Server;Database=$Database;Integrated Security=True;TrustServerCertificate=True")
$connection.Open()
$transaction = $connection.BeginTransaction()

function Query([string]$Sql, [hashtable]$Params = @{}) {
    $cmd = $connection.CreateCommand()
    $cmd.Transaction = $transaction
    $cmd.CommandText = $Sql
    foreach ($key in $Params.Keys) {
        $val = $Params[$key]
        if ($null -eq $val) { $val = [DBNull]::Value }
        $null = $cmd.Parameters.AddWithValue("@$key", $val)
    }
    $dt = [System.Data.DataTable]::new()
    $reader = $cmd.ExecuteReader()
    try { $dt.Load($reader) } finally { $reader.Dispose(); $cmd.Dispose() }
    return ,$dt
}

$schemas = @{}
function InsertRow([string]$Table, [hashtable]$Values) {
    if (!$schemas.ContainsKey($Table)) {
        $schemas[$Table] = Query "SELECT c.name,t.name AS datatype,c.is_nullable FROM sys.columns c JOIN sys.types t ON c.user_type_id=t.user_type_id WHERE c.object_id=OBJECT_ID(@table) AND c.is_identity=0 AND c.is_computed=0" @{ table = $Table }
    }
    $all = @{}
    foreach ($col in $schemas[$Table].Rows) {
        if ($Values.ContainsKey($col.name)) {
            $all[$col.name] = $Values[$col.name]
        } elseif (!$col.is_nullable) {
            $all[$col.name] = switch ($col.datatype) {
                { $_ -in 'datetime','datetime2','date' } { [DateTime]::UtcNow; break }
                'uniqueidentifier' { [Guid]::NewGuid(); break }
                { $_ -in 'nvarchar','varchar','nchar','char','text','ntext' } { ''; break }
                default { 0 }
            }
        }
    }
    $names = @($all.Keys)
    $columns = ($names | ForEach-Object { "[$_]" }) -join ','
    $params = ($names | ForEach-Object { "@$_" }) -join ','
    $res = Query "INSERT INTO [$Table] ($columns) OUTPUT INSERTED.Id VALUES ($params)" $all
    return [int]$res.Rows[0][0]
}

function Setting([string]$Name, [string]$Value) {
    $null = Query "IF EXISTS(SELECT 1 FROM Setting WHERE Name=@name AND StoreId=0) UPDATE Setting SET Value=@value WHERE Name=@name AND StoreId=0 ELSE INSERT INTO Setting(Name,Value,StoreId) VALUES(@name,@value,0)" @{ name = $Name.ToLowerInvariant(); value = $Value }
}

function Localize([string]$Group, [int]$Id, [string]$Key, [string]$Value, [int]$LanguageId) {
    $null = Query "IF EXISTS(SELECT 1 FROM LocalizedProperty WHERE EntityId=@id AND LocaleKeyGroup=@grp AND LocaleKey=@key AND LanguageId=@lang) UPDATE LocalizedProperty SET LocaleValue=@value WHERE EntityId=@id AND LocaleKeyGroup=@grp AND LocaleKey=@key AND LanguageId=@lang ELSE INSERT INTO LocalizedProperty(EntityId,LocaleKeyGroup,LocaleKey,LocaleValue,LanguageId) VALUES(@id,@grp,@key,@value,@lang)" @{ id = $Id; grp = $Group; key = $Key; value = $Value; lang = $LanguageId }
}

function Resource([string]$Name, [string]$Value, [int]$LanguageId) {
    $null = Query "IF EXISTS(SELECT 1 FROM LocaleStringResource WHERE ResourceName=@name AND LanguageId=@lang) UPDATE LocaleStringResource SET ResourceValue=@value WHERE ResourceName=@name AND LanguageId=@lang ELSE INSERT INTO LocaleStringResource(ResourceName,ResourceValue,LanguageId) VALUES(@name,@value,@lang)" @{ name = $Name; value = $Value; lang = $LanguageId }
}

function Slug([string]$Entity, [int]$Id, [string]$Value) {
    $null = Query "IF NOT EXISTS(SELECT 1 FROM UrlRecord WHERE EntityId=@id AND EntityName=@entity AND LanguageId=0) INSERT INTO UrlRecord(EntityId,EntityName,Slug,IsActive,LanguageId) VALUES(@id,@entity,@slug,1,0)" @{ id = $Id; entity = $Entity; slug = $Value }
}

function Topic([string]$SystemName, [string]$SlugValue, [string]$TitleEn, [string]$BodyEn, [string]$TitleAr, [string]$BodyAr, [int]$ArLangId) {
    $existing = Query "SELECT Id FROM Topic WHERE SystemName=@name" @{ name = $SystemName }
    if ($existing.Rows.Count) {
        $id = [int]$existing.Rows[0][0]
        $null = Query "UPDATE Topic SET Title=@title, Body=@body, Published=1 WHERE Id=@id" @{ title = $TitleEn; body = $BodyEn; id = $id }
    } else {
        $id = InsertRow 'Topic' @{ SystemName = $SystemName; Title = $TitleEn; Body = $BodyEn; Published = 1; TopicTemplateId = 1; IncludeInSitemap = 1 }
    }
    Localize 'Topic' $id 'Title' $TitleAr $ArLangId
    Localize 'Topic' $id 'Body' $BodyAr $ArLangId
    $null = Query "UPDATE UrlRecord SET IsActive=0 WHERE EntityId=@id AND EntityName='Topic' AND LanguageId=0 AND Slug<>@slug" @{ id = $id; slug = $SlugValue }
    $null = Query "IF EXISTS(SELECT 1 FROM UrlRecord WHERE EntityId=@id AND EntityName='Topic' AND Slug=@slug AND LanguageId=0) UPDATE UrlRecord SET IsActive=1 WHERE EntityId=@id AND EntityName='Topic' AND Slug=@slug AND LanguageId=0 ELSE INSERT INTO UrlRecord(EntityId,EntityName,Slug,IsActive,LanguageId) VALUES(@id,'Topic',@slug,1,0)" @{ id = $id; slug = $SlugValue }
}

try {
    # 1. Languages: English (Default LTR, DisplayOrder=0) + Arabic (RTL, DisplayOrder=1)
    $enRow = Query "SELECT TOP 1 Id FROM Language WHERE LanguageCulture LIKE 'en-%'"
    if (!$enRow.Rows.Count) { throw 'English language missing. Complete nopCommerce installation first.' }
    $englishId = [int]$enRow.Rows[0][0]

    $arRow = Query "SELECT TOP 1 Id FROM Language WHERE LanguageCulture IN ('ar-SA','ar-JO')"
    $arabicId = if ($arRow.Rows.Count) { [int]$arRow.Rows[0][0] } else {
        InsertRow 'Language' @{ Name = 'العربية'; LanguageCulture = 'ar-SA'; UniqueSeoCode = 'ar'; FlagImageFileName = 'sa.png'; Rtl = 1; Published = 1; DisplayOrder = 1 }
    }
    $null = Query "UPDATE Language SET Name='English', Published=1, DisplayOrder=0, Rtl=0 WHERE Id=@en; UPDATE Language SET Name=N'العربية', Published=1, DisplayOrder=1, Rtl=1 WHERE Id=@ar;" @{ en = $englishId; ar = $arabicId }

    # Bulk-load clean nopCommerce Arabic UI strings
    $arBasePath = Join-Path $projectRoot 'store-data\ar-nop-base.json'
    if (Test-Path $arBasePath) {
        $seedRes = Read-JsonHashtable $arBasePath
        $dtRes = [System.Data.DataTable]::new()
        $null = $dtRes.Columns.Add('ResourceName', [string])
        $null = $dtRes.Columns.Add('ResourceValue', [string])
        foreach ($entry in $seedRes.GetEnumerator()) {
            $null = $dtRes.Rows.Add([string]$entry.Key, [string]$entry.Value)
        }
        $null = Query "CREATE TABLE #CvArSeed(ResourceName nvarchar(400) NOT NULL, ResourceValue nvarchar(max) NOT NULL)"
        $bulk = [System.Data.SqlClient.SqlBulkCopy]::new($connection, [System.Data.SqlClient.SqlBulkCopyOptions]::Default, $transaction)
        try { $bulk.DestinationTableName = '#CvArSeed'; $bulk.WriteToServer($dtRes) } finally { $bulk.Dispose(); $dtRes.Dispose() }
        $null = Query "UPDATE t SET ResourceValue=s.ResourceValue FROM LocaleStringResource t JOIN #CvArSeed s ON s.ResourceName=t.ResourceName WHERE t.LanguageId=@lang; INSERT INTO LocaleStringResource(ResourceName,ResourceValue,LanguageId) SELECT s.ResourceName,s.ResourceValue,@lang FROM #CvArSeed s WHERE NOT EXISTS(SELECT 1 FROM LocaleStringResource t WHERE t.ResourceName=s.ResourceName AND t.LanguageId=@lang);" @{ lang = $arabicId }
    }

    # 2. Primary Currency: USD ($)
    $usdRow = Query "SELECT TOP 1 Id FROM Currency WHERE CurrencyCode='USD'"
    $usdId = if ($usdRow.Rows.Count) { [int]$usdRow.Rows[0][0] } else {
        InsertRow 'Currency' @{ Name = 'US Dollar'; CurrencyCode = 'USD'; Rate = 1; DisplayLocale = 'en-US'; CustomFormatting = '$0.00'; Published = 1; DisplayOrder = 0 }
    }
    $null = Query "UPDATE Currency SET Published = CASE WHEN Id=@usd THEN 1 ELSE 0 END; UPDATE Currency SET Rate=1, DisplayLocale='en-US', CustomFormatting='`$0.00', DisplayOrder=0 WHERE Id=@usd;" @{ usd = $usdId }

    # 3. Store Identity & Branded Settings
    $storeId = [int](Query "SELECT TOP 1 Id FROM Store ORDER BY Id").Rows[0][0]
    $null = Query "UPDATE Store SET Name=N'CodeVault', CompanyName=N'CodeVault Marketplace', Url=@url, SslEnabled=0, DefaultLanguageId=@en, DefaultTitle=N'CodeVault — Ready-Made Website Scripts Marketplace', DefaultMetaDescription=N'Buy production-ready website scripts for E-Commerce, SaaS, Booking, LMS & Startups with full source code and intelligent AI Script Architect.', HomepageTitle=N'CodeVault — Ready-Made Website Scripts', HomepageDescription=N'Launch production websites in hours with 60 audited ready-made scripts and our AI Script Architect.' WHERE Id=@id" @{ url = $StoreUrl; en = $englishId; id = $storeId }
    Localize 'Store' $storeId 'Name' 'كود فولت | CodeVault' $arabicId
    Localize 'Store' $storeId 'DefaultTitle' 'كود فولت — متجر سكربتات المواقع الجاهزة' $arabicId
    Localize 'Store' $storeId 'HomepageTitle' 'كود فولت — سكربتات مواقع احترافية جاهزة' $arabicId
    Localize 'Store' $storeId 'HomepageDescription' 'تصفح 60 سكربت موقع جاهز للتجارة الإلكترونية وSaaS والحجوزات والشركات مع مستشار كود فولت الذكي.' $arabicId

    # Upload CodeVault Logo to Picture for PDF Invoices
    $logoFile = Join-Path $projectRoot 'store-data\images\codevault-logo.png'
    $logoPicId = 0
    if (Test-Path $logoFile) {
        $logoPicId = InsertRow 'Picture' @{ MimeType = 'image/png'; SeoFilename = 'codevault-logo'; AltAttribute = 'CodeVault'; TitleAttribute = 'CodeVault'; IsNew = 1 }
        $null = InsertRow 'PictureBinary' @{ PictureId = $logoPicId; BinaryData = [IO.File]::ReadAllBytes($logoFile) }
    }

    foreach ($entry in @{
        'storeinformationsettings.defaultstoretheme' = 'CodeVault'
        'storeinformationsettings.allowcustomertoselecttheme' = 'False'
        'currencysettings.primarystorecurrencyid' = "$usdId"
        'currencysettings.primaryexchangeratecurrencyid' = "$usdId"
        'currencysettings.autoupdateenabled' = 'False'
        'localizationsettings.useimagesforlanguageselection' = 'False'
        'localizationsettings.automaticallydetectlanguage' = 'False'
        'localizationsettings.seofriendlyurlsforlanguagesenabled' = 'False'
        'catalogsettings.showbestsellersonhomepage' = 'False'
        'catalogsettings.showproductsfromsubcategories' = 'True'
        'catalogsettings.homepageproductsnumber' = '6'
        'catalogsettings.showskuoncatalogpages' = 'True'
        'catalogsettings.showshortdescriptiononcatalogpages' = 'True'
        'catalogsettings.productreviewsmustbeapproved' = 'False'
        'seosettings.defaulttitle' = 'CodeVault — Website Scripts Marketplace'
        'paymentsettings.activepaymentmethodsystemnames' = 'Payments.CheckMoneyOrder'
        'paymentsettings.bypasspaymentmethodselectionifonlyone' = 'False'
        'checkmoneyorderpaymentsettings.descriptiontext' = '<p><strong>Instant Digital License Checkout</strong> — Confirm your order below to immediately activate your commercial source-code license and generate your official CodeVault PDF invoice.</p>'
        'checkmoneyorderpaymentsettings.additionalfee' = '0'
        'checkmoneyorderpaymentsettings.shippableproductrequired' = 'False'
        'ordersettings.anonymouscheckoutallowed' = 'True'
        'ordersettings.onepagecheckoutenabled' = 'True'
        'ordersettings.termsofserviceonshoppingcartpage' = 'False'
        'ordersettings.termsofserviceonorderconfirmpage' = 'False'
        'shoppingcartsettings.showdiscountbox' = 'True'
        'shoppingcartsettings.showgiftcardbox' = 'False'
        'rewardpointssettings.enabled' = 'False'
        'rewardpointssettings.displayhowmuchwillbeearned' = 'False'
        'customersettings.usernamesenabled' = 'False'
        'customersettings.genderenabled' = 'False'
        'customersettings.dateofbirthenabled' = 'False'
        'customersettings.companyenabled' = 'False'
        'customersettings.newsletterenabled' = 'False'
        'addresssettings.companyenabled' = 'False'
        'addresssettings.streetaddress2enabled' = 'False'
        'addresssettings.zippostalcodeenabled' = 'False'
        'addresssettings.faxenabled' = 'False'
        'addresssettings.phoneenabled' = 'False'
        'addresssettings.stateprovinceenabled' = 'False'
        'catalogsettings.compareproductsenabled' = 'False'
        'catalogsettings.emailafriendenabled' = 'False'
        'catalogsettings.showsharebutton' = 'False'
        'catalogsettings.printorderdetailsenabled' = 'False'
        'pdfsettings.logopictureid' = "$logoPicId"
        'pdfsettings.invoicefootertextcolumn1' = 'CodeVault Digital Licensing · Full Source Code Included'
        'pdfsettings.invoicefootertextcolumn2' = 'http://localhost:5095 · support@codevault.local'
        'widgetsettings.activewidgetsystemnames' = ''
    }.GetEnumerator()) { Setting $entry.Key $entry.Value }

    # 4. Create 4 Categories
    $categoryIds = @{}
    $catOrder = 0
    foreach ($cat in $catalog.categories) {
        $existing = Query "SELECT EntityId FROM UrlRecord WHERE EntityName='Category' AND Slug=@slug AND LanguageId=0" @{ slug = $cat.slug }
        if ($existing.Rows.Count) {
            $catId = [int]$existing.Rows[0][0]
            $null = Query "UPDATE Category SET Name=@name, Description=@desc, Published=1, Deleted=0, ShowOnHomepage=1, DisplayOrder=@ord WHERE Id=@id" @{
                name = $cat.nameEn; desc = "<p>$($cat.taglineEn)</p>"; ord = $catOrder; id = $catId
            }
        } else {
            $catId = InsertRow 'Category' @{
                Name = $cat.nameEn
                Description = "<p>$($cat.taglineEn)</p>"
                CategoryTemplateId = 1
                PageSize = 15
                PageSizeOptions = '15,30,60'
                AllowCustomersToSelectPageSize = 1
                ShowOnHomepage = 1
                IncludeInTopMenu = 1
                Published = 1
                DisplayOrder = $catOrder
                PriceRangeFiltering = 1
                ManuallyPriceRange = 1
                PriceFrom = 0
                PriceTo = 300
            }
        }
        Slug 'Category' $catId $cat.slug
        Localize 'Category' $catId 'Name' $cat.nameAr $arabicId
        Localize 'Category' $catId 'Description' "<p>$($cat.taglineAr)</p>" $arabicId
        $categoryIds[$cat.slug] = $catId
        $catOrder++
    }

    # 5. Create 60 Ready-Made Digital Script Products with 60 Custom PNG Mockups
    $prodCount = 0
    foreach ($p in $catalog.products) {
        $stackHtml = [System.Net.WebUtility]::HtmlEncode(($p.stack -join ' · '))
        $featuresEnHtml = ($p.featuresEn | ForEach-Object { "<li>$([System.Net.WebUtility]::HtmlEncode($_))</li>" }) -join ''
        $featuresArHtml = ($p.featuresAr | ForEach-Object { "<li>$([System.Net.WebUtility]::HtmlEncode($_))</li>" }) -join ''

        $fullEn = @"
<p>$([System.Net.WebUtility]::HtmlEncode($p.shortDescriptionEn))</p>
<h3>Technical Specifications</h3>
<ul>
  <li><strong>Tech Stack:</strong> $stackHtml</li>
  <li><strong>Release Version:</strong> $($p.version)</li>
  <li><strong>License Included:</strong> $($p.license) (100% Full Unobfuscated Source Code)</li>
  <li><strong>Delivery:</strong> Instant Digital License &amp; Complete Source Repository (No Physical Shipping)</li>
</ul>
<h3>Key Production Features</h3>
<ul>$featuresEnHtml</ul>
"@

        $fullAr = @"
<p>$([System.Net.WebUtility]::HtmlEncode($p.shortDescriptionAr))</p>
<h3>المواصفات التقنية</h3>
<ul>
  <li><strong>التقنيات المستخدمة:</strong> $stackHtml</li>
  <li><strong>الإصدار:</strong> $($p.version)</li>
  <li><strong>الترخيص المشمول:</strong> $($p.license) مع كامل الكود المصدري النظيف</li>
  <li><strong>التسليم:</strong> تسليم رقمي فوري فور تأكيد الطلب دون شحن فعلي</li>
</ul>
<h3>أبرز الميزات الجاهزة للإنتاج</h3>
<ul>$featuresArHtml</ul>
"@

        $oldPrice = if ($null -ne $p.oldPrice) { [decimal]$p.oldPrice } else { [decimal]0 }
        $existingProd = Query "SELECT Id FROM Product WHERE Sku=@sku" @{ sku = $p.sku }
        $featuredSkus = @('CV-EC-001','CV-SA-001','CV-BL-001','CV-CL-001','CV-EC-003','CV-SA-003')
        $isFeatured = $p.sku -in $featuredSkus
        if ($existingProd.Rows.Count) {
            $productId = [int]$existingProd.Rows[0][0]
            $null = Query "UPDATE Product SET Name=@name, ShortDescription=@short, FullDescription=@full, Price=@price, OldPrice=@oldPrice, ShowOnHomepage=@home, MarkAsNew=@isNew, Published=1, Deleted=0, IsShipEnabled=0 WHERE Id=@id" @{
                name = $p.name; short = $p.shortDescriptionEn; full = $fullEn; price = [decimal]$p.price; oldPrice = $oldPrice; home = $isFeatured; isNew = [bool]$p.isNew; id = $productId
            }
        } else {
            $productId = InsertRow 'Product' @{
                Name = $p.name
                Sku = $p.sku
                ProductTypeId = 5
                VisibleIndividually = 1
                ProductTemplateId = 1
                ShortDescription = $p.shortDescriptionEn
                FullDescription = $fullEn
                Published = 1
                ShowOnHomepage = $isFeatured
                AllowCustomerReviews = 1
                IsShipEnabled = 0
                IsFreeShipping = 1
                IsTaxExempt = 1
                ManageInventoryMethodId = 0
                OrderMinimumQuantity = 1
                OrderMaximumQuantity = 25
                Price = [decimal]$p.price
                OldPrice = $oldPrice
                MarkAsNew = [bool]$p.isNew
                DisplayOrder = $prodCount
            }
        }

        Slug 'Product' $productId "$($p.slug)-$($p.sku.ToLowerInvariant())"
        Localize 'Product' $productId 'Name' $p.nameAr $arabicId
        Localize 'Product' $productId 'ShortDescription' $p.shortDescriptionAr $arabicId
        Localize 'Product' $productId 'FullDescription' $fullAr $arabicId

        $catId = $categoryIds[$p.category]
        if (!(Query "SELECT Id FROM Product_Category_Mapping WHERE ProductId=@pid AND CategoryId=@cid" @{ pid = $productId; cid = $catId }).Rows.Count) {
            $null = InsertRow 'Product_Category_Mapping' @{ ProductId = $productId; CategoryId = $catId; DisplayOrder = $prodCount }
        }

        $picRow = Query "SELECT TOP 1 PictureId FROM Product_Picture_Mapping WHERE ProductId=@pid ORDER BY DisplayOrder" @{ pid = $productId }
        $imgBytes = [IO.File]::ReadAllBytes((Join-Path $projectRoot "store-data\$($p.image)"))
        if ($picRow.Rows.Count) {
            $pictureId = [int]$picRow.Rows[0][0]
            $null = Query "UPDATE PictureBinary SET BinaryData=@bin WHERE PictureId=@pic; UPDATE Picture SET IsNew=1, SeoFilename=@seo WHERE Id=@pic;" @{ bin = $imgBytes; pic = $pictureId; seo = "$($p.slug)-cv2" }
        } else {
            $pictureId = InsertRow 'Picture' @{ MimeType = 'image/png'; SeoFilename = "$($p.slug)-cv2"; AltAttribute = $p.name; TitleAttribute = $p.name; IsNew = 1 }
            $null = InsertRow 'PictureBinary' @{ PictureId = $pictureId; BinaryData = $imgBytes }
            $null = InsertRow 'Product_Picture_Mapping' @{ PictureId = $pictureId; ProductId = $productId; DisplayOrder = 0 }
        }

        if ($prodCount % 15 -eq 0) {
            $null = Query "UPDATE Category SET PictureId=@pic WHERE Id=@cid" @{ pic = $pictureId; cid = $catId }
        }
        $prodCount++
    }

    # 6. Vouchers & Discounts (3 functional coupon codes)
    $discounts = @(
        @{ code = 'VAULT15'; name = 'CodeVault 15% Launch Voucher'; typeId = 20; usePct = 1; pct = 15; amt = 0; catSlug = $null },
        @{ code = 'DEV10';   name = 'Developer $10 Instant Discount'; typeId = 20; usePct = 0; pct = 0;  amt = 10; catSlug = $null },
        @{ code = 'PRO25';   name = 'SaaS & Dashboards 25% Voucher';  typeId = 5;  usePct = 1; pct = 25; amt = 0; catSlug = 'saas-dashboards' }
    )
    foreach ($d in $discounts) {
        $existingDisc = Query "SELECT Id FROM Discount WHERE CouponCode=@code" @{ code = $d.code }
        $discId = if ($existingDisc.Rows.Count) {
            [int]$existingDisc.Rows[0][0]
        } else {
            InsertRow 'Discount' @{
                Name = $d.name
                CouponCode = $d.code
                DiscountTypeId = $d.typeId
                UsePercentage = $d.usePct
                DiscountPercentage = [decimal]$d.pct
                DiscountAmount = [decimal]$d.amt
                RequiresCouponCode = 1
                IsCumulative = 0
                DiscountLimitationId = 0
                LimitationTimes = 1
                IsActive = 1
            }
        }
        if ($null -ne $d.catSlug) {
            $targetCatId = $categoryIds[$d.catSlug]
            if (!(Query "SELECT 1 FROM Discount_AppliedToCategories WHERE Discount_Id=@did AND Category_Id=@cid" @{ did = $discId; cid = $targetCatId }).Rows.Count) {
                $null = Query "INSERT INTO Discount_AppliedToCategories(Discount_Id, Category_Id) VALUES(@did, @cid)" @{ did = $discId; cid = $targetCatId }
            }
        }
    }

    # 7. Localized Store Labels
    Resource 'HomePage.Products' 'Featured Production Scripts' $englishId
    Resource 'HomePage.Products' 'سكربتات مختارة جاهزة للإنتاج' $arabicId
    Resource 'Plugins.FriendlyName.Payments.CheckMoneyOrder' 'Instant Digital License' $englishId
    Resource 'Plugins.FriendlyName.Payments.CheckMoneyOrder' 'الترخيص الرقمي الفوري' $arabicId
    Resource 'Plugins.Payment.CheckMoneyOrder.PaymentMethodDescription' 'Instant Digital License Checkout — immediate source-code activation & PDF invoice' $englishId
    Resource 'Plugins.Payment.CheckMoneyOrder.PaymentMethodDescription' 'إتمام شراء الترخيص الرقمي الفوري — تفعيل فوري للكود وفاتورة PDF' $arabicId
    Resource 'ShoppingCart.DiscountCouponCode.Tooltip' 'Use VAULT15 (15% off), DEV10 ($10 off), or PRO25 (25% off SaaS)' $englishId
    Resource 'ShoppingCart.DiscountCouponCode.Tooltip' 'استخدم VAULT15 لخصم 15% أو DEV10 لخصم 10$ أو PRO25 لخصم 25% على SaaS' $arabicId

    # 8. Branded Information Pages (Topics — canonical clean slugs + Login info)
    Topic 'AboutUs' 'about-us' 'About CodeVault' '<p><strong>CodeVault</strong> is a curated developer marketplace for discovering and licensing production-ready website scripts across E-Commerce, SaaS Dashboards, Booking &amp; LMS Portals, and Corporate Landing Kits.</p><p>Every script includes clean, unobfuscated source code, commercial licensing, and guidance from our integrated <strong>CodeVault AI Script Architect</strong> so founders and teams can ship in hours instead of months.</p>' 'عن كود فولت' '<p><strong>كود فولت (CodeVault)</strong> متجر تقني متخصص في بيع سكربتات المواقع الجاهزة للإنتاج في قطاعات التجارة الإلكترونية، منصات SaaS، الحجوزات والتعليم، ومواقع الشركات.</p><p>يشمل كل سكربت كودًا مصدريًا كاملًا وترخيصًا تجاريًا واضحًا، مع دعم <strong>المعماري الذكي</strong> الذي يرشدك إلى الخيار الأنسب لمشروعك خلال ثوانٍ.</p>' $arabicId
    Topic 'ShippingInfo' 'digital-licensing' 'Digital Delivery & Commercial Licensing' '<p>All 60 CodeVault website scripts are <strong>instant digital products</strong> — no physical shipping is required. Every purchase includes full unobfuscated source code, database migrations, documentation, and an official PDF license invoice.</p>' 'التسليم الرقمي والتراخيص' '<p>جميع سكربتات كود فولت الـ 60 هي <strong>منتجات رقمية فورية</strong> لا تتطلب شحنًا فعليًا. يشمل كل ترخيص الكود المصدري الكامل والتوثيق وفاتورة ترخيص PDF رسمية.</p>' $arabicId
    Topic 'PrivacyInfo' 'privacy-policy' 'Privacy & Data Security' '<p>CodeVault protects your account, license history, and project inquiries with strict encryption and privacy standards. Your AI Script Architect consultations remain completely private and are never shared with third parties.</p>' 'الخصوصية وأمان البيانات' '<p>تحمي كود فولت بيانات حسابك وسجل التراخيص واستفسارات مشاريعك بأعلى معايير الأمان والخصوصية، وتبقى استشاراتك مع المعماري الذكي سرية بالكامل.</p>' $arabicId
    Topic 'ConditionsOfUse' 'terms-of-use' 'Terms & Commercial License' '<p>Purchasing a script on CodeVault grants a commercial license to customize, deploy, and operate the source code for your business or client projects according to the selected license tier.</p>' 'شروط الاستخدام والترخيص' '<p>يمنحك شراء أي سكربت من كود فولت ترخيصًا تجاريًا واضحًا لتخصيص الكود المصدري وتشغيله ونشره لمشروعك أو مشاريع عملائك وفق فئة الترخيص المختارة.</p>' $arabicId
    Topic 'LoginRegistrationInfo' 'login-registration-info' 'Why Create a CodeVault Account?' '<p>With a free CodeVault account you get instant access to all purchased source-code licenses, downloadable PDF tax invoices, lifetime update notifications, and saved wishlists across devices.</p>' 'مزايا حساب كود فولت' '<p>يمنحك حساب كود فولت وصولًا فوريًا ودائمًا لجميع تراخيص السكربتات التي اشتريتها، وفواتير PDF الرسمية، وتنبيهات التحديثات المجانية، وقائمة المفضلة المحفوظة.</p>' $arabicId

    $transaction.Commit()
    Write-Output "SUCCESS: Imported $prodCount ready-made scripts across $($categoryIds.Count) categories, 3 discount vouchers (VAULT15, DEV10, PRO25), EN+AR localization, and CodeVault theme settings."
} catch {
    $transaction.Rollback()
    throw
} finally {
    $connection.Dispose()
}
