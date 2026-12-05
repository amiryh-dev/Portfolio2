// Shared commands for the end-to-end tests.

// Signs in through the sign-in form.
Cypress.Commands.add("signIn", (email, password) => {
  cy.visit("/signin");
  cy.findField("Email address").type(email);
  cy.findField("Password").type(password, { log: false });
  cy.contains("button", "Sign in").click();
  cy.location("pathname").should("eq", "/dashboard");
});

Cypress.Commands.add("signInAsAdmin", () => {
  cy.signIn(Cypress.env("ADMIN_EMAIL"), Cypress.env("ADMIN_PASSWORD"));
  cy.contains(".admin-role", "Admin");
});

// Finds an input or textarea by the text of its <label>.
Cypress.Commands.add("findField", (label) =>
  cy
    .contains("label", new RegExp(`^${label}\\b`))
    .invoke("attr", "for")
    .then((id) => cy.get(`[id="${id}"]`)),
);

// Opens a dashboard section from the side menu.
Cypress.Commands.add("openSection", (name) => {
  cy.get('nav[aria-label="Dashboard sections"]').contains("button", name).click();
  cy.contains(".admin-section-head h1", name);
});
