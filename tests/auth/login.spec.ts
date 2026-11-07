// @ts-check
import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/login.page';

test.beforeEach( async ({ page }) => {
  await page.goto('');
});

// * VALID LOGIN
test('VERIFY VALID CREDENTIALS', async ({ page }) => {
  // await page.getByRole("textbox", { name: "username" }).fill("standard_user");
  // await page.getByRole("textbox", { name: "password" }).fill("secret_sauce");
  // await page.getByRole("button", { name: "Login" }).click();
  const loginPage = new LoginPage(page);
  await loginPage.submitLogin("standard_user", "secret_sauce");

  await expect(page).toHaveURL(/.inventory.html/);

});

// *LOGIN USING THE KEYBOARD
test("VERIFY ENTER KEYBOARD LOGIN", async ({ page }) =>{
  const loginPage = new LoginPage(page);
  await loginPage.submitLogin("standard_user", "secret_sauce", true);

  await expect(page).toHaveURL(/inventory.html/);
})


// *LOCKED OUT USER
test("VERIFY LOCKED OUT USER", async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.submitLogin("locked_out_user", "secret_sauce");

  await expect(page.getByText("Epic sadface: Sorry, this user has been locked out.")).toBeVisible();
});

// *CORRECT CREDENTIALS AFTER ENTERING INCORRECT CREDENTIALS
// *TODO: TO BE FIXED UP AS IT DOES NOT CONFORM TO AUTOMATION PRINCIPLES
test("VERIFY CREDENTIALS RETRY", async ({ page }) => {
  const loginPage = new LoginPage(page);

  // Define the sequence of login attempts
  const loginAttempts = [
    { 
      username: "standard_user", 
      password: "wrong_password", 
      expectedError: "Epic sadface: Username and password do not match any user in this service" 
    },
    { 
      username: "standard_user", 
      password: "secret_sauce", 
      expectedError: null // No error expected on success
    }
  ];

  // Loop through each attempt sequentially
  for (const attempt of loginAttempts) {
    await loginPage.submitLogin(attempt.username, attempt.password);

    if (attempt.expectedError) {
      // Assert error message visibility for failed attempts
      await expect(page.getByText(attempt.expectedError)).toBeVisible();
    } else {
      // Assert successful navigation for the correct credentials
      await expect(page).toHaveURL(/inventory.html/);
    }
  }
});

// * CLICKING ON THE 'X' of ERROR MESSAGE DISMISSES THE ERROR
test("DISMISS MESSAGE", async ({ page }) => {
  const loginPage = new LoginPage(page);
  
  // 1. Trigger the error message
  await loginPage.submitLogin("wrong user", "wrong password", true);
  
  // 2. Identify the dismiss button locator
  const dismissButton = page.getByRole("button", { name: "Dismiss error" });
  
  // 3. Assert it is initially visible, then click it
  await expect(dismissButton).toBeVisible();
  await dismissButton.click();
  
  // 4. Corrected syntax to assert the button is now hidden
  await expect(dismissButton).not.toBeVisible();
});
 

// *INVALID USERNAME
test("VERIFY INVALID USERNAME", async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.submitLogin("invalid_user", "secret_sauce");

  await expect(page.getByText("Epic sadface: Username and password do not match any user in this service")).toBeVisible();  
});

// *INVALID PASSWORD
test("VERIFY INVALID PASSWORD", async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.submitLogin("standard_user", "invalid_password");

  await expect(page.getByText("Epic sadface: Username and password do not match any user in this service")).toBeVisible();
});

// *EMPTY USERNAME
test("VERIFY EMPTY USERNAME FIELD LOGIN", async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.submitLogin("", "secret_sauce");

  await expect(page.getByText("Epic sadface: Username is required")).toBeVisible();
});

// *EMPTY PASSWORD
test("VERIFY EMPTY PASSWORD FIELD LOGIN", async ({ page}) => {
  const loginPage = new LoginPage(page);
  await loginPage.submitLogin("standard_user", "");

  await expect(page.getByText("Epic sadface: Password is required")).toBeVisible();
})


