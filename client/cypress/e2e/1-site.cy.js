// The public site: content comes from the API and every page works.
describe("Public portfolio site", () => {
  it("loads the home page from the database", () => {
    cy.intercept("GET", "/api/portfolio").as("portfolio");
    cy.intercept("GET", "/api/projects").as("projects");
    cy.visit("/");
    cy.wait(["@portfolio", "@projects"]).each(({ response }) => {
      expect(response.statusCode).to.eq(200);
    });
    cy.contains("h1", "Good software.");
    cy.contains("Selected work");
    cy.contains("a", "Sign in");
    cy.contains("a", "Sign up");
  });

  it("navigates between all pages", () => {
    cy.visit("/");
    const pages = [
      ["About me", "/about"],
      ["Projects", "/projects"],
      ["Education", "/education"],
      ["Services", "/services"],
      ["Contact", "/contact"],
    ];
    pages.forEach(([label, path]) => {
      cy.get("#main-navigation").contains("a", label).click();
      cy.location("pathname").should("eq", path);
      cy.get("main h1").should("be.visible");
    });
  });

  it("opens a project case study", () => {
    cy.visit("/projects");
    cy.contains("a", "Read the case study").first().click();
    cy.location("pathname").should("match", /^\/projects\/[a-z0-9-]+$/);
    cy.get("main h1").should("be.visible");
  });

  it("shows a not-found page for an unknown address", () => {
    cy.visit("/this-page-does-not-exist");
    cy.contains(/not found/i);
  });
});
