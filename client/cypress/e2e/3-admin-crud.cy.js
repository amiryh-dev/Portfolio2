// An admin creates, reads, updates and deletes a project and a qualification.
describe("Admin CRUD", () => {
  const stamp = Date.now();
  const project = { title: `E2E Project ${stamp}`, slug: `e2e-project-${stamp}` };
  const qualification = { title: `E2E Certificate ${stamp}` };

  beforeEach(() => cy.signInAsAdmin());

  it("projects: create, show on the site, update and delete", () => {
    cy.openSection("Projects");
    cy.contains("button", "Add project").click();
    cy.findField("Title").type(project.title);
    cy.findField("Slug").type(project.slug);
    cy.findField("Category").type("E2E test");
    cy.findField("Description").type("Created by the Cypress end-to-end test.");
    cy.findField("Tags").type("Cypress, Testing");
    cy.get("form.admin-form").contains("button", "Add project").click();
    cy.contains(`“${project.title}” was added.`);

    // Read: the public page shows it.
    cy.visit(`/projects/${project.slug}`);
    cy.contains("main h1", project.title);

    // Update
    cy.visit("/dashboard");
    cy.openSection("Projects");
    cy.contains("li", project.title).contains("button", "Edit").click();
    cy.findField("Subtitle").type("Updated by Cypress.");
    cy.contains("button", "Save changes").click();
    cy.contains(`“${project.title}” was updated.`);

    // Delete, with the confirmation dialog
    cy.contains("li", project.title).contains("button", "Delete").click();
    cy.get('[role="alertdialog"]').should("contain", "Delete this project?");
    cy.get('[role="alertdialog"]').contains("button", "Delete").click();
    cy.contains(`“${project.title}” was deleted.`);
    cy.contains("li", project.title).should("not.exist");
  });

  it("education: create, show on the site, update and delete", () => {
    cy.openSection("Education");
    cy.contains("button", "Add qualification").click();
    cy.findField("Title").type(qualification.title);
    cy.findField("Institution").type("Cypress Academy");
    cy.findField("Subjects").type("Unit testing{enter}End-to-end testing");
    cy.get("form.admin-form").contains("button", "Add qualification").click();
    cy.contains(`“${qualification.title}” was added.`);

    cy.visit("/education");
    cy.contains("h3, h2", qualification.title);
    cy.contains("End-to-end testing");

    cy.visit("/dashboard");
    cy.openSection("Education");
    cy.contains("li", qualification.title).contains("button", "Edit").click();
    cy.findField("Status").clear().type("Completed");
    cy.contains("button", "Save changes").click();
    cy.contains(`“${qualification.title}” was updated.`);

    cy.contains("li", qualification.title).contains("button", "Delete").click();
    cy.get('[role="alertdialog"]').contains("button", "Delete").click();
    cy.contains(`“${qualification.title}” was deleted.`);
  });
});
