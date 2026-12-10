describe('Theme consistency', () => {
  beforeEach(() => {
    cy.visit('/', {
      onBeforeLoad(win) {
        win.localStorage.setItem('theme', 'dark')
      },
    })
  })

  it('toggles between dark and light themes with matching page colors and persistence', () => {
    cy.get('html').should('have.attr', 'data-theme', 'dark')
    cy.get('.contacto-poster').should('have.attr', 'data-surface', 'inverted')

    cy.get('body').then(($body) => {
      const darkBackground = getComputedStyle($body[0]).backgroundColor

      cy.get('.theme-toggle').click()
      cy.get('html').should('have.attr', 'data-theme', 'light')
      cy.get('body').then(($lightBody) => {
        const lightBackground = getComputedStyle($lightBody[0]).backgroundColor
        expect(lightBackground).not.to.eq(darkBackground)
      })

      cy.get('.inicio-title-accent').should('be.visible')
      cy.get('.proyecto-card').first().should('have.css', 'border-top-style', 'solid')

      cy.reload()
      cy.get('html').should('have.attr', 'data-theme', 'light')

      cy.get('.theme-toggle').click()
      cy.get('html').should('have.attr', 'data-theme', 'dark')
    })
  })
})
