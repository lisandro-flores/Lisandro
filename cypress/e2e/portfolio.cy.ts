describe('Portfolio core interactions and accessibility', () => {
  beforeEach(() => {
    cy.visit('/', {
      onBeforeLoad(win) {
        win.localStorage.setItem('theme', 'dark')
        win.localStorage.setItem('lang', 'es')
      },
    })
  })

  it('switches between ES and EN without resetting Hero KPI numbers and respects ?lang=en', () => {
    cy.get('html').should('have.attr', 'lang', 'es')
    cy.get('.hero-kpi-value:first', { timeout: 6000 }).should('have.text', '19,037')

    cy.contains('.lang-btn', 'EN').click()
    cy.get('html').should('have.attr', 'lang', 'en')
    cy.get('.hero-kpi-value:first').should('have.text', '19,037')
    cy.contains('.nav-link', 'Projects').should('be.visible')

    cy.visit('/?lang=en')
    cy.get('html').should('have.attr', 'lang', 'en')
    cy.get('#skills').scrollIntoView()
    cy.contains('h2', 'Applied').should('be.visible')
  })

  it('filters projects, opens ProjectModal, navigates with keyboard, and supports deep-linking', () => {
    cy.contains('.filter-tab', 'Backend').click()
    cy.get('.proyecto-card').should('have.length', 2)

    cy.get('.proyecto-card').first().find('.btn-editorial-details').click()
    cy.get('.project-modal[role="dialog"]').should('be.visible')
    cy.get('#project-modal-title').should('have.text', 'NgiCaja')
    cy.location('search').should('include', 'project=ngicaja')

    cy.window().trigger('keydown', { key: 'ArrowRight' })
    cy.get('#project-modal-title').should('have.text', 'Realtime Log Analytics')
    cy.location('search').should('include', 'project=realtime-logs')

    cy.window().trigger('keydown', { key: 'Escape' })
    cy.get('.project-modal').should('not.exist')
    cy.location('search').should('not.include', 'project=')

    cy.visit('/?project=ngicaja')
    cy.get('.project-modal[role="dialog"]').should('be.visible')
    cy.get('#project-modal-title').should('have.text', 'NgiCaja')
  })

  it('opens CommandPalette with /, filters by Go, opens case study, and closes with Escape', () => {
    cy.get('.inicio-title').should('be.visible')
    cy.get('.inicio-title').trigger('keydown', { key: '/', bubbles: true })
    cy.get('.cmd-dialog[role="dialog"]').should('be.visible')
    cy.get('.cmd-input').should('be.focused').type('Go{enter}')

    cy.get('.cmd-dialog').should('not.exist')
    cy.get('.project-modal[role="dialog"]').should('be.visible')
    cy.get('#project-modal-title').should('have.text', 'Realtime Log Analytics')

    cy.window().trigger('keydown', { key: 'k', ctrlKey: true })
    cy.get('.cmd-dialog').should('not.exist')

    cy.window().trigger('keydown', { key: 'Escape' })
    cy.get('.project-modal').should('not.exist')
    cy.focused().should('have.class', 'cmd-trigger')
  })

  it('toggles experience accordion items and displays skill evidence panel', () => {
    cy.get('.experiencia .btn-editorial-ghost').click()
    cy.get('.ledger-item.is-open').should('have.length', 3)
    cy.get('.experiencia .btn-editorial-ghost').click()
    cy.get('.ledger-item.is-open').should('have.length', 0)

    cy.contains('.skill-item', 'NestJS').click()
    cy.get('.skill-evidence-panel').should('be.visible').and('contain.text', 'NestJS')
    cy.get('.skill-evidence-card').first().click()
    cy.get('.project-modal[role="dialog"]').should('be.visible')
  })

  it('keeps mobile drawer inert when closed and restores focus on Escape when closed', () => {
    cy.viewport(375, 812)
    cy.get('#primary-menu').should('have.attr', 'aria-hidden', 'true').and('have.attr', 'inert')

    cy.get('.nav-toggle').click()
    cy.get('#primary-menu').should('have.class', 'open').and('not.have.attr', 'inert')
    cy.focused().should('have.class', 'nav-link')

    cy.window().trigger('keydown', { key: 'Escape' })
    cy.get('#primary-menu').should('not.have.class', 'open').and('have.attr', 'inert')
    cy.focused().should('have.class', 'nav-toggle')
  })
})
