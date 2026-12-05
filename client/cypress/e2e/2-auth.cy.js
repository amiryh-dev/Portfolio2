// Sign up, sign in, sign out, and what each role can do.
describe("Authentication and user roles", () => {
  const email = `e2e-user-${Date.now()}@portfolio.test`;
  const password = "E2eUser123";
  let token;

  after(() => {
    // Remove the account this test created (a user may delete their own account).
    if (!token) return;
    cy.request("POST", "/auth/signin", { email, password }).then(({ body }) => {
      cy.request({
        method: "DELETE",
        url: `/api/users/${body.user._id}`,
        headers: { Authorization: `Bearer ${body.token}` },
      });
    });
  });

  it("a new user signs up and gets a read-only dashboard", () => {
    cy.visit("/signup");
    cy.findField("Name").type("E2E User");
    cy.findField("Email address").type(email);
    cy.findField("Password").type(password);
    cy.findField("Confirm password").type(password);
    cy.contains("button", "Sign up").click();

    cy.location("pathname").should("eq", "/dashboard");
    cy.contains(".admin-role", "User");
    cy.contains("You can view the content. Only admins can make changes.");
    cy.get('nav[aria-label="Dashboard sections"]').should("not.contain", "Messages");

    cy.openSection("Projects");
    cy.contains("button", "Add project").should("not.exist");
    cy.contains("button", "View").first().click();
    cy.findField("Title").should("have.attr", "readonly");
    cy.window().then((win) => {
      token = JSON.parse(win.localStorage.getItem("portfolio-auth")).token;
    });
  });

  it("the API refuses changes from a regular user (403)", () => {
    cy.request("POST", "/auth/signin", { email, password }).then(({ body }) => {
      expect(body.user.role).to.eq("user");
      cy.request({
        method: "POST",
        url: "/api/projects",
        headers: { Authorization: `Bearer ${body.token}` },
        body: { title: "Not allowed", slug: "not-allowed", description: "x" },
        failOnStatusCode: false,
      })
        .its("status")
        .should("eq", 403);
    });
  });

  it("shows an error for a wrong password", () => {
    cy.visit("/signin");
    cy.findField("Email address").type(email);
    cy.findField("Password").type("wrong-password");
    cy.contains("button", "Sign in").click();
    cy.get('[role="alert"]').should("contain", "don't match");
    cy.location("pathname").should("eq", "/signin");
  });

  it("an admin signs in, sees every section, and signs out", () => {
    cy.signInAsAdmin();
    cy.get('nav[aria-label="Dashboard sections"]').should("contain", "Messages");
    cy.contains("button", "Sign out").click();
    cy.location("pathname").should("eq", "/signin");
    cy.visit("/dashboard");
    cy.location("pathname").should("eq", "/signin");
  });
});
