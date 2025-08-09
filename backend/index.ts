import express from "express";
import cors from "cors";
import { JSDOM } from "jsdom";
import puppeteer from "puppeteer";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());


const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Function to fetch data from Amazon using Puppeteer, with retries in case of failure
async function fetchAmazonData(url: string, retries: number = 3): Promise<any> {
  try {
    // Launch a new headless browser instance with Puppeteer
    const browser = await puppeteer.launch({
      headless: true, // Run the browser in headless mode (without a UI)
      args: ["--no-sandbox", "--disable-setuid-sandbox"], // Necessary flags for certain environments (e.g., Docker)
    });

    // Create a new page (tab) in the browser
    const page = await browser.newPage();

    // Set a custom user agent to mimic a real browser
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36"
    );

    // Set additional HTTP headers to mimic a real browser request
    await page.setExtraHTTPHeaders({
      "Accept-Language": "en-US,en;q=0.9", // Preferred language
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8", // Accepted response types
      "Connection": "keep-alive", // Keep the connection open
      "Upgrade-Insecure-Requests": "1", // Allow upgrading to secure connections if needed
      "Cache-Control": "no-cache", // Prevent the cache from being used
      "Accept-Encoding": "gzip, deflate, br", // Accepted compression types
    });

    console.log(`Accessing: ${url}`); // Log the URL being accessed

    // Navigate to the URL and wait until the page is fully loaded (network idle)
    await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });

    // Wait for a specific selector (product items) to be present on the page, otherwise log a message
    await page.waitForSelector('div.s-result-item', { timeout: 10000 }).catch(() => {
      console.log("Selector not found. Check the HTML structure.");
    });

    // Check if CAPTCHA is detected by looking for the CAPTCHA form on the page
    const captcha = await page.$('form[action="/errors/validateCaptcha"]');
    if (captcha) {
      console.error("CAPTCHA detected. Ending attempt.");
      await browser.close(); // Close the browser if CAPTCHA is detected
      throw new Error("CAPTCHA detected by Amazon.");
    }

    // Scroll to the bottom of the page to ensure dynamic content loads
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    // Wait for 2 seconds to ensure content is fully loaded after scrolling
    await delay(2000);

    // Get the HTML content of the page after it has fully loaded
    const content = await page.content();

    // Close the browser and return the page content
    await browser.close();
    return content;
  } catch (error: any) {
    // Retry logic if an error occurs (up to 'retries' times)
    if (retries > 0) {
      console.log(`Error accessing the page - Retrying (${retries} retries remaining)`);
      await delay(15000); // Wait 15 seconds before retrying
      return fetchAmazonData(url, retries - 1); // Retry the function with decreased retries
    }
    // Log the error and throw it if no retries are left
    console.error("Failed to perform scraping:", error.message);
    throw new Error(`Error fetching data: ${error.message}`);
  }
}


app.get("/api/scrape", async (req, res) => {
  const keyword = req.query.keyword as string;

  if (!keyword) {
    return res.status(400).json({ error: "Parâmetro 'keyword' é obrigatório." });
  }

  try {
    const url = `https://www.amazon.com/s?k=${encodeURIComponent(keyword)}`;
    console.log(`Scraping URL: ${url}`);

    const responseData = await fetchAmazonData(url);

    const dom = new JSDOM(responseData);
    const document = dom.window.document;

    const products = [];
    const items = document.querySelectorAll('div.s-result-item, div[data-component-type="s-search-result"]');

    if (items.length === 0) {
      console.log("Nenhum produto encontrado. HTML retornado:");
      return res.status(404).json({ error: "Nenhum produto encontrado. Verifique a palavra-chave ou tente novamente mais tarde." });
    }

    items.forEach((item, index) => {

      const titleElement = item.querySelector("h2.a-size-medium.a-text-normal span");
      const ratingElement = item.querySelector("span.a-icon-alt");
      const reviewsElement = item.querySelector("span.a-size-base.s-underline-text, span.a-size-base");
      const imageElement = item.querySelector("img.s-image");

      const title = titleElement?.textContent?.trim() || `Título não encontrado (${index + 1})`;
      const rating = ratingElement?.textContent?.split(" ")[0]?.trim() || "N/A";
      const reviews = reviewsElement?.textContent?.trim() || "0";
      const image = imageElement?.getAttribute("src") || "";

      products.push({ title, rating, reviews, image });
    });

    res.json({ products });
  } catch (error: any) {
    console.error("Erro durante o scraping:", error.message);
    res.status(500).json({ error: "Erro ao fazer scraping da Amazon. Veja o log para detalhes." });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});