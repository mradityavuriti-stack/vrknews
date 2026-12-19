const { BasePage } = require('./BasePage');

class UploadNewsPage extends BasePage {
  constructor(page) {
    super(page);
    this.headlineInput = page.getByRole('textbox', { name: 'Headline' });
    this.categorySelect = page.getByRole('combobox', { name: 'Category' });
    this.reporterInput = page.getByRole('textbox', { name: 'Reporter (optional)' });
    this.summaryInput = page.getByRole('textbox', { name: 'Short summary' });
    this.imageInput = page.getByLabel('Image (optional)');
    this.fullStoryInput = page.getByRole('textbox', { name: 'Full story' });
    this.publishButton = page.getByRole('button', { name: 'Publish news', exact: true });
    this.uploadHeading = page.getByRole('heading', { name: 'Upload new news' });
    this.publishedStoriesHeading = page.getByRole('heading', { name: /^Published stories/ });
    this.publishedStoriesPanel = page.locator('.panel').filter({
      has: this.publishedStoriesHeading,
    });
    this.latestPublishedStory = this.publishedStoriesPanel.locator('.item').first();
  }

  async open() {
    await this.goto('/admin');
  }

  async updateHeadline(headline) {
    await this.headlineInput.fill(headline);
  }

  async updateCategory(category) {
    await this.categorySelect.selectOption({ label: category });
  }

  async updateReporter(reporter) {
    await this.reporterInput.fill(reporter);
  }

  async updateSummary(summary) {
    await this.summaryInput.fill(summary);
  }

  async updateImage(imagePath) {
    await this.imageInput.setInputFiles(imagePath);
  }

  async updateFullStory(fullStory) {
    await this.fullStoryInput.fill(fullStory);
  }

  async updateNewsFields(news) {
    await this.updateHeadline(news.headline);
    await this.updateCategory(news.category);
    await this.updateReporter(news.reporter);
    await this.updateSummary(news.summary);
    if (news.imagePath) {
      await this.updateImage(news.imagePath);
    }
    await this.updateFullStory(news.fullStory);
  }

  async publishNews() {
    await this.publishButton.click();
  }
}

module.exports = { UploadNewsPage };
