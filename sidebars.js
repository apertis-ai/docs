/**
 * Creating a sidebar enables you to:
 * - create an ordered group of docs
 * - render a sidebar for each doc of that group
 * - provide next/previous navigation
 *
 * The sidebars can be generated from the filesystem, or explicitly defined here.
 *
 * Create as many sidebars as you want.
 */

// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  tutorialSidebar: [
    // Getting Started
    {
      type: 'category',
      label: 'Getting Started',
      className: 'sidebar-category--getting-started',
      collapsed: false,
      items: [
        'intro',
        'getting-started/quick-start',
        'installation/models',
        'principles',
        'usage',
      ],
    },

    // Account & Access
    {
      type: 'category',
      label: 'Account & Access',
      className: 'sidebar-category--account',
      collapsed: false,
      items: [
        'authentication/organizations',
        'authentication/api-keys',
        'billing/subscription-plans',
        'billing/quota-management',
        'billing/payg',
        'billing/balance-alerts-and-webhooks',
        'billing/payment-methods',
        'billing/rate-limits',
        'billing/per-key-limits',
      ],
    },

    // Integrations
    {
      type: 'category',
      label: 'Integrations',
      className: 'sidebar-category--integrations',
      collapsed: false,
      items: [
        {
          type: 'category',
          label: 'AI Coding Assistants',
          collapsed: false,
          items: [
            'installation/claude-code',
            'installation/opencode',
            'installation/codex',
            'installation/pi',
            'installation/hermes-agent',
            'installation/crush',
            'installation/goose',
            'installation/cline',
            'installation/cursor',
            'installation/antigravity',
            'installation/continue',
            'installation/roocode',
            'installation/kilo-code',
            'installation/kilo-cli',
          ],
        },
        {
          type: 'category',
          label: 'Client Applications',
          collapsed: false,
          items: [
            'installation/chatbox',
            'installation/translate',
            'installation/bolt_diy',
          ],
        },
        {
          type: 'category',
          label: 'Frameworks',
          collapsed: false,
          items: [
            'frameworks/fastapi',
            'frameworks/django',
            'frameworks/flask',
            'frameworks/nextjs',
            'frameworks/nodejs',
          ],
        },
      ],
    },

    // Configuration
    {
      type: 'category',
      label: 'Configuration',
      className: 'sidebar-category--config',
      collapsed: false,
      items: ['installation/connection', 'installation/scripts'],
    },

    // Help & Security
    {
      type: 'category',
      label: 'Help & Security',
      className: 'sidebar-category--help',
      collapsed: false,
      items: [
        'security/best-practices',
        'help/faq',
        'help/troubleshooting',
        'help/error-codes',
        'help/migration-guides',
      ],
    },

    // Resources
    {
      type: 'category',
      label: 'Resources',
      className: 'sidebar-category--resources',
      collapsed: false,
      items: ['opensource', 'stimachat'],
    },
  ],
};

export default sidebars;
