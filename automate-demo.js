const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await context.newPage();

  const filePath = 'file:///D:/QuotationMaker/index.html';
  await page.goto(filePath);
  await page.waitForTimeout(800);

  // Fill company info
  await page.fill('#companyName', 'Zaini Tech Solutions Sdn Bhd');
  await page.fill('#companyAddress', 'No. 45, Jalan Teknologi 5');
  await page.press('#companyAddress', 'Enter');
  await page.fill('#companyAddress', 'Taman Industri, 47100 Puchong, Selangor');
  await page.fill('#companyPhone', '+60 3-8060 1234');
  await page.fill('#companyEmail', 'sales@zainitech.my');
  await page.fill('#companyRegNo', '202301234567');

  // Fill customer info
  await page.fill('#customerName', 'Azizah Catering Enterprise');
  await page.fill('#customerAddress', 'Lot 12, Jalan Besar');
  await page.press('#customerAddress', 'Enter');
  await page.fill('#customerAddress', '45000 Kuala Selangor');
  await page.fill('#customerPhone', '+60 12-345 6789');

  // Set payment terms
  await page.selectOption('#paymentTerms', '14 Hari');

  // Add items
  await page.fill('.item-desc', 'Laptop HP ProBook 440 G9 (i5, 16GB, 512GB SSD)');
  await page.fill('.item-qty', '3');
  await page.fill('.item-price', '2899');

  // Click add item
  await page.click('text=Tambah Item');
  await page.waitForTimeout(200);

  // Fill second item
  const rows = await page.locator('#itemsBody tr');
  const lastRow = rows.last();
  await lastRow.locator('.item-desc').fill('Microsoft Office 365 Business (1 Tahun)');
  await lastRow.locator('.item-qty').fill('3');
  await lastRow.locator('.item-price').fill('299');

  // Add discount
  await page.fill('#discountPercent', '5');
  await page.evaluate(() => app.calculateTotals());

  // Click Preview
  await page.click('text=Pratonton');
  await page.waitForTimeout(600);

  await page.screenshot({ path: 'quotation-filled-preview.png', fullPage: false });

  // Close preview, scroll to signature and draw
  await page.click('.close-btn');
  await page.waitForTimeout(200);

  // Scroll to signature section
  await page.evaluate(() => document.getElementById('signatureSection').scrollIntoView());
  await page.waitForTimeout(300);

  // Draw company signature
  const companyCanvas = page.locator('#companySignature');
  const box = await companyCanvas.boundingBox();
  if (box) {
    await page.mouse.move(box.x + 20, box.y + 70);
    await page.mouse.down();
    await page.mouse.move(box.x + 100, box.y + 60);
    await page.mouse.move(box.x + 200, box.y + 80);
    await page.mouse.move(box.x + 300, box.y + 50);
    await page.mouse.up();
  }

  await page.screenshot({ path: 'quotation-signature.png', fullPage: false });

  // Scroll to top and take full page
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'quotation-fullpage.png', fullPage: true });

  await browser.close();
  console.log('Automation complete: quotation-filled-preview.png, quotation-signature.png, quotation-fullpage.png');
})();
