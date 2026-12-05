// A visitor sends a message; the admin reads, edits and deletes it.
describe("Contact form and messages", () => {
  const name = { first: "Cypress", last: `Visitor${Date.now()}` };

  it("validates the form before sending", () => {
    cy.intercept("POST", "/api/contacts", cy.spy().as("send"));
    cy.visit("/contact");
    cy.contains("button", "Send message").click();
    // Required fields are checked by the browser, so nothing is sent.
    cy.findField("First name").then(($input) => {
      expect($input[0].validity.valueMissing).to.eq(true);
    });
    cy.get("@send").should("not.have.been.called");
  });

  it("a visitor sends a message", () => {
    cy.intercept("POST", "/api/contacts").as("send");
    cy.visit("/contact");
    cy.findField("First name").type(name.first);
    cy.findField("Last name").type(name.last);
    cy.findField("Email address").type("visitor@portfolio.test");
    cy.findField("Your message").type("Hello! This message was sent by the Cypress test.");
    cy.contains("button", "Send message").click();
    cy.wait("@send").its("response.statusCode").should("eq", 200);
    cy.contains("Your message was saved. Thank you for getting in touch.");
  });

  it("the admin reads, edits and deletes the message", () => {
    cy.signInAsAdmin();
    cy.openSection("Messages");
    cy.contains("li", name.last).contains("button", "Edit").click();
    cy.findField("Phone").type("416-555-0100");
    cy.get(".admin-message-form").contains("button", /^Save$/).click();
    cy.contains("li", name.last).should("contain", "416-555-0100");

    cy.contains("li", name.last).contains("button", "Delete").click();
    cy.get('[role="alertdialog"]').contains("button", "Delete").click();
    cy.contains("li", name.last).should("not.exist");
  });
});
