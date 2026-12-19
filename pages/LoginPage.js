const { BasePage } = require('./BasePage');

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.userLoginTab = page.getByRole('button', { name: 'User login' });
    this.adminLoginTab = page.getByRole('button', { name: 'Admin login' });
    this.emailInput = page.getByRole('textbox', { name: 'Email' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password' });
    this.userLoginButton = page.getByRole('button', { name: 'Log in', exact: true });
    this.adminLoginButton = page.getByRole('button', { name: 'Log in as admin' });
  }

  async openLoginPage() {
    await this.goto('/login');
  }

  async selectUserLogin() {
    await this.userLoginTab.click();
  }

  async selectAdminLogin() {
    await this.adminLoginTab.click();
  }

  async fillCredentials(email, password) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
  }

  async userLogin(email, password) {
    await this.selectUserLogin();
    await this.fillCredentials(email, password);
    await this.userLoginButton.click();
  }

  async adminLogin(email, password) {
    await this.selectAdminLogin();
    await this.fillCredentials(email, password);
    await this.adminLoginButton.click();
  }
}

module.exports = { LoginPage };
