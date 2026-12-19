const { BasePage } = require('./BasePage');

class HomePage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading');
    this.adminLink = page.getByRole('link', { name: 'Admin', exact: true });
  }

  async clickAdminLink() {
    await this.adminLink.click();
  }

  async navigateToLoginPage(){
    await this.goto('/login');
    expect(this.page.url()).toBe('/login');
  } 

  async loginUser(username, password) {
    
  }
}

module.exports = { HomePage };
