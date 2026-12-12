// Welcome emails. Software welcomes use Postwick (see PLATFORM-FACTS.md); the customer rewrites the nouns.
export default [
  {
    id: 'welcome-founder-letter',
    name: 'Founder letter',
    category: 'welcome', mood: 'simple', layout: 'letter', theme: 'alpine-clinic', brand: 'Postwick', signoff: 'Mara',
    tags: ['founder', 'personal', 'plain'],
    subject: 'A quick hello from the founder of Postwick',
    previewText: 'Your invite is active. What to do first, and one question for you.',
    copy: {
      body: [
        'Your Postwick invite went through this morning, so I wanted to say thank you myself. Sign-ups are invite-only right now, which means I can still read every reply.',
        'Postwick is email marketing for startups, built around one line: your AI writes it, you stamp it. You connect an AI app over MCP, such as Claude Code, and it prepares contacts, templates, segments and send plans. Nothing goes out until a person on your team types **SEND**.',
        'You are on the Free plan: 5,000 emails a month and unlimited contacts. When you outgrow it, Starter is $19 a month for 25,000 emails.',
        'One question, if you have a minute: what made you look for something like this? Hit reply and tell me. I read every answer myself.',
      ],
      cta: 'Open your account', url: 'https://example.com/app',
      extra: [
        ['Where I would start', 'Import your list from a CSV or Excel file, then run the free Launch Readiness Check. It looks over your sending setup before your first campaign, so you find problems before 2,000 people do.'],
        ['If you would rather do it by hand', 'Everything works without AI too. The drag-and-drop designer, the template library and the automation builder are all there from day one.'],
      ],
      help: 'Reply to this email: it reaches me, usually within a day.',
      signoff: 'Mara, founder of Postwick',
      ps: 'Before your first send, try the free Subject line checker. [Open it here](https://example.com/subject-check).',
    },
  },
  {
    id: 'welcome-band-bold',
    name: 'Welcome band',
    category: 'welcome', mood: 'bold', layout: 'band-hero', theme: 'bone-signal', brand: 'Postwick',
    tags: ['welcome', 'hero', 'band'],
    subject: 'You are in, {{first_name | there}}',
    previewText: 'Your Postwick account is ready. Here is the one thing to do first.',
    copy: {
      eyebrow: 'Account ready', title: 'Welcome to Postwick', lede: 'Your AI drafts it. You approve it.',
      body: [
        'Your account is live on the Free plan: 5,000 emails a month and as many contacts as you like. Paid plans start at $19 a month for 25,000 emails, whenever you need them.',
        'Here is how it works. Your AI app, connected over MCP, drafts the contacts, templates, segments and send plans. You read the campaign, type **SEND**, and Postwick sends it through Amazon SES in growing batches. If bounces or spam reports rise, the batches pause on their own.',
        'AI agents cannot send, schedule or export your contacts. Those stay with the people on your team.',
      ],
      cta: 'Run the Launch Readiness Check', url: 'https://example.com/readiness',
      extra: [
        ['1. Import your contacts', 'Drop in a CSV or Excel file. You can check the columns before anything is saved.'],
        ['2. Set your brand kit', 'Add your logo, colours and fonts once. Every template picks them up.'],
        ['3. Send to yourself first', 'Build a short campaign, send it to your own address, and read the open and click results for each batch.'],
      ],
      help: 'Stuck on anything? Reply to this email. It reaches our team, usually within a day.',
      finePrint: '**P.S.** Want to test a subject line before your first send? The free Subject line checker is waiting in your account.',
      signoff: 'The Postwick team',
    },
  },
  {
    id: 'welcome-three-steps-playful',
    name: 'Three steps in',
    category: 'welcome', mood: 'playful', layout: 'steps', theme: 'playroom', brand: 'Postwick',
    tags: ['welcome', 'steps', 'getting-started'],
    subject: 'Three small steps, {{first_name | friend}}',
    previewText: 'About ten minutes, and your first campaign is ready for your stamp.',
    copy: {
      eyebrow: 'Welcome to Postwick', title: 'Let us get your first campaign going',
      lede: 'Three steps, about ten minutes. You can skip any of them, and nothing sends until you say so.',
      steps: [
        ['Connect your AI app', 'Add Postwick as a remote MCP server in Claude Code or any app that supports remote MCP. From then on your AI can prepare contacts, templates and segments for you.'],
        ['Bring in your people', 'Ask your AI to prepare your contacts, or drop in a CSV or Excel file yourself. Contacts are unlimited on every plan, so bring them all.'],
        ['Stamp your first send', 'Your AI drafts the campaign and a send plan. You read it, type **SEND**, and it goes out in growing batches through Amazon SES.'],
      ],
      cta: 'Start my first campaign', url: 'https://example.com/campaigns/new',
      extra: [
        ['What your AI cannot do', 'It cannot send, schedule or export contacts. It prepares, you decide. Automations stay off until a person switches them on.'],
        ['Prefer to click around?', 'The drag-and-drop designer and the template library work without any AI at all. Pick a template, add your brand kit, done.'],
      ],
      help: 'Questions? Reply to this email: it reaches our team, usually within a day.',
      finePrint: '**P.S.** Your Free plan covers 5,000 emails a month. That is plenty for a first campaign and a few test sends to yourself.',
      signoff: 'Have fun,\nThe Postwick team',
    },
  },
];
