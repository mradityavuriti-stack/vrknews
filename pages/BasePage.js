class BasePage {
  constructor(page) {
    this.page = page;
    this.logoutButton = page.getByRole('button', { name: 'Log out', exact: true });
  }

  async goto(url = '/') {
    await this.page.goto(url);
  }

  async setContent(html) {
    await this.page.setContent(html);
  }

  async logout() {
    await this.logoutButton.click();
  }
}

module.exports = { BasePage };
