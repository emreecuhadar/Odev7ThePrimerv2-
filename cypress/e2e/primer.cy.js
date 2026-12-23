const ac = () => {
  cy.visit("/");
  cy.get("[data-cy=basla]", { timeout: 30000 }).should("be.enabled");
};

it("parite: tarayici ve Python ayni olasiligi verir", () => {
  ac();
  cy.readFile("tests/parite.json").then((referanslar) => {
    expect(referanslar).to.have.length(5);
    referanslar.forEach(({ girdi, p }) => {
      cy.window().then((w) => w.primer.tahmin(girdi));
      cy.get("[data-cy=p]").invoke("text").then((t) => {
        expect(Math.abs(Number(t) - p)).to.be.lessThan(1e-4);
      });
    });
  });
});

it("rahat oyuncuya ipucu gelmez, uzun bekleyene gelir", () => {
  ac();
  cy.get("[data-cy=basla]").click();
  cy.window().then((w) => { w.primer.sabit = 4; });
  cy.wait(1500);
  cy.get("[data-cy=ipucu]").should("not.be.visible");
  cy.window().then((w) => { w.primer.sabit = 50; });
  cy.get("[data-cy=ipucu]", { timeout: 5000 }).should("be.visible");
  cy.get("[data-cy=sayac]").should("contain", "Süre yok");
});

it("regresyon: hikaye bastan sona oynanir", () => {
  ac();
  cy.get("[data-cy=basla]").click();
  for (let i = 0; i < 8; i++) {
    cy.get("[data-cy=secenek]").first().click();
    cy.get("[data-cy=onayla]").click();
    cy.get("[data-cy=devam]").click();
  }
  cy.get("[data-cy=son]").should("contain", "Gün bitti");
});

it("veri toplama modu gercek satir yazar, ipucu gostermez", () => {
  ac();
  cy.get("[data-cy=topla]").click();
  cy.get("[data-cy=secenek]").first().click();
  cy.get("[data-cy=onayla]").click();
  cy.get("[data-cy=ipucu]").should("not.be.visible");
  cy.window().then((w) => {
    const kayit = JSON.parse(w.localStorage.getItem("primer_oturumlar"));
    expect(kayit).to.have.length(1);
    expect(kayit[0][8]).to.eq("gercek");
  });
});
