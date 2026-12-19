import { Builder, Browser, By, until, WebDriver } from 'selenium-webdriver';

async function runTest(): Promise<void> {
  // Initialize Chrome WebDriver (Selenium Manager handles the driver binary)
  const driver: WebDriver = await new Builder()
    .forBrowser(Browser.CHROME)
    .build();

  try {
    // Navigate to URL
    await driver.get('https://selenium.dev');

    // Locate elements and interact
    const aboutNav = await driver.findElement(By.xpath('//a[@id="navbarDropdown"]'));
    await aboutNav.click();

    const aboutButton = await driver.findElement(By.xpath('//a[@class="dropdown-item" and text()="About Selenium"]'));
    await aboutButton.click();

    // Explicit wait for confirmation message
    await driver.wait(
      until.elementLocated(By.xpath('//h2[text()="History of Selenium"]')),
      5000
    );
    const message = await driver.wait(
      until.elementLocated(By.xpath('//h2[text()="History of Selenium"]/parent::div/p')),
      5000
    );
    const text = await message.getText();
    console.log('Desc:', text);

    // Store the original tab's window handle
    const originalWindow: string = await driver.getWindowHandle();

    // Click the link that opens a new tab (target="_blank") :: open X
    const xLink = await driver.wait(
      until.elementLocated(By.xpath('(//footer//ul)[1]/li[1]/a')),
      5000
    );

    // Scroll the footer link into the center of the viewport :: behavior: "instant" (IMP)
    await driver.executeScript(
      'arguments[0].scrollIntoView({ behavior: "instant", block: "center" });',
      xLink
    );

    // Wait until it is visible and enabled, then click
    await driver.wait(until.elementIsVisible(xLink), 5000);
    await xLink.click();

    // Wait until a second tab/window is available
    await driver.wait(
      async () => (await driver.getAllWindowHandles()).length === 2,
      5000
    );

    // Find the new window handle and switch to it
    const allWindows: string[] = await driver.getAllWindowHandles();
    const newWindow = allWindows.find((handle) => handle !== originalWindow);

    if (newWindow) {
      await driver.switchTo().window(newWindow);
      console.log(await driver.getTitle());
    }

    // Switch focus back to the original tab
    await driver.switchTo().window(originalWindow);
    console.log('Back on Original Tab Title:', await driver.getTitle());

  } finally {
    // Always close the browser session
    await driver.quit();
  }
}

runTest();
