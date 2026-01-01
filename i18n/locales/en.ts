import { Translations } from '../types';

export const en: Translations = {
  title: 'Liffury',
  subtitle: 'Walking towards that encounter together.',
  nav: {
    home: 'Home',
    story: 'Worldview',
    news: 'News',
    tickets: 'Tickets',
    profile: 'Profile',
    login: 'Login'
  },
  hero: {
    location: '2025 Encounter Season · Shanghai',
    date: 'May 1 - May 4',
    tagline: 'Board the mossy train'
  },
  home: {
    storyTitle: 'About Liffury',
    storyDesc: 'Liffury is a city that exists only in impressions. Few in the human world know of its existence. Built on Wish Power, it started as a floating island in the void, gradually becoming clearer as dreams converge.',
    readMore: 'Read More',
    ticketTitle: 'Access Pass',
    ticketDesc: 'Tickets for May Encounter Season now on sale.',
    buyNow: 'Get Tickets',
    newsTitle: 'City News',
    newsMore: 'View All'
  },
  story: {
    intro: {
      title: 'Impression City',
      content: 'Liffury is a city that exists only in impressions, filled with fantastical creatures, interesting stories, and mysterious unknowns. Few in the human world know of its existence, and even fewer have actually been there.'
    },
    origin: {
      title: 'Origin: Island of Wish Power',
      content: 'Liffury is a city built on Wish Power. Initially just a floating island in the void, everything was merely scattered fantasies. But as more dreamers appeared in the human world, their Wish Power grew stronger, and Liffury gradually became visible.'
    },
    entry: {
      title: 'Entry: Chasing Comet Dust',
      content: 'Every time Halley\'s Comet approaches the sun, it releases vast amounts of dust and debris, forming a wide dust belt along its orbit. When Earth crosses this region in May and October each year, these tiny particles enter the atmosphere and burn, creating spectacular meteor showers.\n\nTo enter Liffury, humans must seize the window when Wish Power is most concentrated each year. Residents with electronic or paper invitations can go to gathering points and board a moss-covered train into the world of Liffury.',
      archives: [
        {
          id: 'aquariids',
          title: 'Eta Aquariids',
          date: 'MAY (05)',
          tag: 'ARRIVAL',
          content: '【Astronomical Data】\nParent Body: 1P/Halley\nActive: April 19 - May 28\nPeak: Around May 5\nZHR: 40-85\n\n【Observation Features】\nEta Aquariids are extremely fast meteors (66km/s), often accompanied by bright persistent trains. Since the radiant is near Eta Aquarii, in the Northern Hemisphere it typically rises 1-2 hours before dawn, making it a meteor shower that streaks across the pre-dawn sky.\n\n【Liffury Archive】\nIt symbolizes Awakening and Departure. When the first Eta meteor cuts through dawn, the old theater projector begins to run, and the moss-covered train emits a low hum, marking the official start of Encounter Season.'
        },
        {
          id: 'orionids',
          title: 'Orionids',
          date: 'OCT (10)',
          tag: 'CELEBRATION',
          content: '【Astronomical Data】\nParent Body: 1P/Halley\nActive: October 2 - November 7\nPeak: Around October 21\nZHR: 20-25\n\n【Observation Features】\nAlso from Halley\'s Comet debris, Orionids are known for their stability, speed, and many bright meteors. Orion, the winter sky\'s dominant constellation, rises in late October nights, heralding the cold season with clear and stunning visual effects.\n\n【Liffury Archive】\nIt symbolizes Celebration and Resonance. This is when Wish Power is most concentrated, and all cloud creatures become corporeal. Residents light pumpkin lanterns and hold grand parades under the stars, celebrating the annual festival season.'
        }
      ]
    },
    residents: {
      title: 'Liffury Character Archive',
      content: 'Liffury\'s operation depends on two core forces: Cloud connecting the outside world and Mist building internal order.',
      profiles: [
        {
          name: 'Yun Li',
          role: 'Diplomat',
          desc: 'As Liffury\'s outward face, Yun Li is always full of energy and curiosity. Wearing a vintage aviator jacket with goggles around their neck, they guard the moss train platform year-round.\n\nThey are responsible for distributing invitations to the human world during meteor shower windows and guiding lost souls through the clouds. They symbolize Connection and Departure, being the first friend all new residents meet.',
          tag: 'PROJECT_CLOUD'
        },
        {
          name: 'Wu Li',
          role: 'Architect',
          desc: 'Unlike Yun Li\'s active nature, Wu Li is more of a silent observer. They usually appear in the city\'s mechanical core or backstage of the old theater, always holding complex architectural blueprints.\n\nWu Li is responsible for city planning, scene materialization, and behind-the-scenes festival coordination. They use collected Wish Power to repair ancient stone walls and gears, ensuring this floating city\'s stability. They symbolize Construction and Protection.',
          tag: 'PROJECT_MIST'
        }
      ]
    },
    art: {
      title: 'Art Style: Symbiosis of Steam and Nature',
      content: 'This is a retro-futuristic world forgotten by time. On massive floating islands, Victorian red-brick buildings mesh with huge brass gears, all gently wrapped by wildly growing ivy and glowing moss.\n\nThere\'s no cold cyberpunk technology—instead, there\'s warm handcrafted mechanical feeling: rivets, glass vacuum tubes, wooden propeller aircraft. Wind is the power here, clouds are the ocean. This visual language of civilization slowly breathing within nature forms Liffury\'s unique aesthetic foundation.'
    },
    events: {
      title: 'Festivals and Gatherings',
      list: [
        {
          id: 'encounter',
          month: '05',
          monthLabel: 'MAY',
          title: 'Liffury Encounter Season',
          subtitle: 'Exchange and Co-creation',
          meta: { theme: 'May 1 is Contact Day', scale: '500 - 2000 people', feature: 'Sharing, Interaction, Participation' },
          desc: 'Every May, as the Eta Aquariids arrive, Liffury briefly opens its doors to the human world. May 1 is considered the official contact day between Liffury and the human world, with activities centered on exchange and co-creation.\n\nThe event typically hosts 500-2000 people, emphasizing sharing, interaction, and participation, encouraging real connections between creators, setting authors, and audiences. The venue feels like a world-building experiment in progress, where humans and Liffury residents dialogue, collaborate, and exchange inspiration in the same space.'
        },
        {
          id: 'celebration',
          month: '10',
          monthLabel: 'OCT',
          title: 'Liffury Celebration Season',
          subtitle: 'Viewing and Resonance',
          meta: { theme: 'October 1 is Celebration Day', scale: '1000 - 3000 people', feature: 'Grand Scale, Phenomenal, Heritage' },
          desc: 'Every October, with the arrival of Orionids, Liffury welcomes its grandest celebration. October 1 is tentatively set as Liffury\'s Celebration Day, with larger scale and more participants, typically hosting 1000-3000 people.\n\nCelebration Season emphasizes viewing and resonance, featuring large stage content, concentrated displays, and overall atmosphere creation, presenting strong festival and ritual feelings. The relatively accessible participation threshold and pricing make it a phenomenal event representing furry culture heritage and spread, and Liffury\'s most complete and impactful external presentation of the year.'
        },
        {
          id: 'gathering',
          month: '???',
          monthLabel: 'UNKNOWN',
          title: 'Liffury Gathering (Emergency Recall)',
          subtitle: 'Deep House Party',
          meta: { theme: 'Emergency Event Recall', scale: '100 - 200 people', feature: 'Small and Refined, Private Social' },
          desc: 'During winter and summer breaks, Liffury occasionally issues Emergency Recalls to some residents for special events or temporary topics. These activities are called Liffury Gatherings, limited to 100-200 people, leaning toward private, loose house party formats.\n\nGatherings aim for deep exchange, emphasizing acquaintance socializing, setting discussions, and trial runs of non-public content, often seen as important buffer zones and experimental grounds within Liffury.'
        }
      ]
    }
  },
  news: {
    title: 'City News',
    subtitle: 'Latest news from Liffury Press'
  },
  profile: {
    title: 'Resident File',
    tabs: {
      id: 'ID Card',
      tickets: 'Wallet',
      apps: 'Apply'
    },
    card: {
      nameLabel: 'Name',
      raceLabel: 'Race',
      bioLabel: 'Bio',
      upload: 'Change Avatar',
      edit: 'Edit',
      save: 'Save'
    },
    tickets: {
      empty: 'No active pass',
      history: 'History'
    },
    apps: {
      market: { title: 'Market Vendor', desc: 'Own your own small stall in Liffury' },
      kol: { title: 'KOL Ambassador', desc: 'Apply if you are a KOL to unlock special benefits!' },
      volunteer: { title: 'Volunteer Application', desc: 'Become a staff member and build the dream with us' },
      creator: { title: 'Creator Application', desc: 'Become a creator at Liffury and prepare exclusive activities with us (dance, stories, product launches, seminars, etc.)' },
      apply: 'Apply',
      applied: 'Pending'
    },
    notice: {
      pre: 'If you plan to attend ',
      link: 'Liffury 2025 Encounter Season',
      post: ', please complete your profile by March 20. We will create a custom exclusive card based on your avatar, name, and bio.'
    }
  },
  tickets: {
    title: 'Ticket Hall',
    subtitle: '2025 Encounter Season Pass',
    eventInfo: {
      season: 'LIFURRY 2025',
      title: 'Liffury Encounter Season',
      quote: '"Walking towards that encounter together in the old theater swallowed by greenery"',
      date: 'May 1 - May 4, 2025',
      duration: '4 Days 3 Nights',
      location: 'Shanghai Zhonggeng Julong Hotel',
      address: '80 Minhong Road, Minhang District, Shanghai'
    },
    tiers: [
      {
        name: 'Standard',
        originalPrice: '¥338',
        price: '¥298',
        priceLabel: '(Special)',
        desc: 'Basic admission with full merchandise package',
        benefits: [
          'Entry Ticket', 'Limited Poster', 'Event Guide', 'Premium Badge',
          'Custom Standee', 'Memorial Ticket Stub', 'Exclusive Gift Box', 'Custom Acrylic Pen'
        ]
      },
      {
        name: 'Sponsor',
        price: '¥688',
        desc: 'Includes all Standard benefits plus advanced exclusive gear',
        benefits: [
          'Entry Ticket', 'Limited Poster', 'Custom Physical ID Card', 'Theme Shoulder Bag',
          'Engraved Badge', 'Collectible Acrylic Block', 'Photo Front Row Rights', 'Exclusive Gift Box'
        ]
      },
      {
        name: 'Elite',
        price: '¥998',
        desc: 'Supreme honor with all previous benefits plus Elite exclusive gifts',
        benefits: [
          'Entry Ticket', 'Elite Custom Full ID Card', 'Group Photo Front Row Rights', 'Elite Mystery Package',
          'All Standard Items', 'All Sponsor Items', 'Full Venue Priority Access', 'VIP Lounge Access'
        ]
      }
    ],
    buy: 'Apply for Entry',
    purchasing: 'Syncing Wish Power...',
    purchased: 'Welcome Home'
  },
  footer: {
    author: 'Liffury Committee · Art Department',
    demo: 'Demo Site: No actual transactions',
    specialThanksTitle: 'Special Thanks',
    thanksList: [
      'StarChaser', 'CloudWalker', 'MossGuardian', 'WindWhisperer',
      'NightOwl', 'SunSeeker', 'RiverFlow', 'StoneHeart',
      'SkyDancer', 'DreamWeaver', 'EchoFinder', 'LightKeeper',
      'ForestSpirit', 'MistTraveler', 'TimeWanderer', 'VoidExplorer'
    ]
  },
  auth: {
    title: 'Dimension Sync',
    desc: 'Scan with Dimension Box APP, or login via the following methods.',
    username: 'Phone',
    code: 'Code',
    sendCode: 'Send Code',
    submit: 'Start Journey',
    or: 'Or login with',
    wechat: 'WeChat',
    qq: 'QQ',
    scanHint: 'Scan with Dimension Box',
    powered: 'Powered by Dimension Box'
  }
};

