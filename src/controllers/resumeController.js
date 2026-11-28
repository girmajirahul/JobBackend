const puppeteer = require("puppeteer-core");
const chromium = require("@sparticuz/chromium");

const User = require("../models/User");
const generateHTML = require("../utils/resumeTemplate");


exports.generateResume = async (req, res) => {
  let browser;

  try {
    // 1. Fetch user
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // 2. Validate profile
    // if (!user.name || !user.email || !user.skills?.length) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Please complete your profile before generating your resume",
    //     requiredFields: ["name", "email", "skills"]
    //   });
    // }

    // Validate required profile fields
    const requiredFields = {
      name: user.name,
      jobTitle: user.jobTitle,
      email: user.email,
      phone: user.phone,
      location: user.location,
      bio: user.bio,
      skills: user.skills?.length,
      education: user.education?.length,
      projects: user.projects?.length,
    };

    const missingFields = Object.entries(requiredFields)
      .filter(([key, value]) => !value)
      .map(([key]) => key);

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Please complete your profile before generating your resume",
        missingFields,
      });
    }

    // 3. Generate HTML
    const html = generateHTML(user);

    // 4. Detect environment
    const isLocal = process.env.NODE_ENV !== "production";

    // 5. Launch Puppeteer
    browser = await puppeteer.launch(
      isLocal
        ? {
          executablePath:
            "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
          headless: true
        }
        : {
          args: chromium.args,
          executablePath: await chromium.executablePath(),
          headless: true
        }
    );

    // 6. Create page
    const page = await browser.newPage();

    await page.setContent(html, {
      waitUntil: "networkidle0",
      timeout: 30000
    });

    // 7. Generate PDF
    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: false,
      margin: {
        top: "15mm",
        bottom: "15mm",
        left: "15mm",
        right: "15mm"
      }
    });

    // 8. Send PDF
    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${user.name.toLowerCase()}-resume.pdf"`,
      "Content-Length": pdfBuffer.length,
      "Cache-Control": "no-store"
    });
    return res.status(200).send(pdfBuffer);

  } catch (error) {
    console.error("Resume PDF Generation Error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Failed to generate resume",
        error: process.env.NODE_ENV === "development"
          ? error.message
          : undefined
      });
    }

  } finally {
    if (browser) {
      try {
        await browser.close();
      } catch (closeError) {
        console.error("Browser closing error:", closeError);
      }
    }
  }
};
