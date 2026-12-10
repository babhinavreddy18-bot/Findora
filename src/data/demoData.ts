import type {
  AIMatch,
  PlatformActivity,
  ReportedItem,
  VerificationSession,
} from '../types';

export const DEMO_ITEMS: ReportedItem[] = [
  {
    id: 'item-lost-101',
    type: 'lost',
    name: 'Silver MacBook Pro 14" (M3)',
    category: 'Electronics',
    description:
      'Space silver 14-inch MacBook Pro in a charcoal felt sleeve. Has a subtle matte university robotics club sticker on the bottom case.',
    location: 'Main Library — 2nd Floor',
    dateTime: '2026-12-09T14:30',
    imageUrl:
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
    reporterName: 'Aarav Mehta',
    reporterEmail: 'aarav.mehta@iitb.ac.in',
    universityId: 'iitb',
    universityName: 'IIT Bombay',
    status: 'matched',
    createdAt: '2026-12-09T15:10:00Z',
    verificationHint: 'Robotics club sticker on bottom right, wallpaper is a mountain ridge.',
  },
  {
    id: 'item-found-201',
    type: 'found',
    name: 'Apple MacBook Pro 14" in Grey Sleeve',
    category: 'Electronics',
    description:
      'Found unattended at a study carrel near the quiet reading wing. Turned in to the 2nd floor circulation desk.',
    location: 'Main Library — 2nd Floor',
    dateTime: '2026-12-09T15:00',
    imageUrl:
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80',
    reporterName: 'Library Front Desk',
    reporterEmail: 'desk@iitb.ac.in',
    universityId: 'iitb',
    universityName: 'IIT Bombay',
    status: 'matched',
    createdAt: '2026-12-09T15:25:00Z',
    verificationHint: 'Has a small robotics club sticker on the underside.',
  },
  {
    id: 'item-lost-102',
    type: 'lost',
    name: 'Sony WH-1000XM5 Wireless Headphones',
    category: 'Electronics',
    description:
      'Matte black over-ear noise cancelling headphones inside a hard zip case with a braided USB-C cable.',
    location: 'Student Union Cafeteria',
    dateTime: '2026-12-08T18:15',
    imageUrl:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    reporterName: 'Maya Lin',
    reporterEmail: 'maya.lin@iitb.ac.in',
    universityId: 'iitb',
    universityName: 'IIT Bombay',
    status: 'verification_pending',
    createdAt: '2026-12-08T19:00:00Z',
    verificationHint: 'Small silver scratch near the left earcup hinge.',
  },
  {
    id: 'item-found-202',
    type: 'found',
    name: 'Black Over-Ear Headphones in Case',
    category: 'Electronics',
    description:
      'Found on booth table #4 after the evening seminar. Case contains a charging cable.',
    location: 'Student Union Cafeteria',
    dateTime: '2026-12-08T19:10',
    imageUrl:
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80',
    reporterName: 'Campus Security',
    reporterEmail: 'security@iitb.ac.in',
    universityId: 'iitb',
    universityName: 'IIT Bombay',
    status: 'verification_pending',
    createdAt: '2026-12-08T19:45:00Z',
    verificationHint: 'Sony WH-1000XM5 with minor scuff on left hinge.',
  },
  {
    id: 'item-lost-103',
    type: 'lost',
    name: 'Cognac Leather Bifold Wallet',
    category: 'Wallets & Bags',
    description:
      'Slim brown leather wallet containing transit pass and student ID. Lost near the north shuttle bay.',
    location: 'North Shuttle Stop',
    dateTime: '2026-12-07T08:50',
    imageUrl:
      'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80',
    reporterName: 'Daniel Okafor',
    reporterEmail: 'd.okafor@vitstudent.ac.in',
    universityId: 'vit',
    universityName: 'VIT Vellore',
    status: 'open',
    createdAt: '2026-12-07T09:30:00Z',
    verificationHint: 'Embossed initials D.O. inside the billfold.',
  },
  {
    id: 'item-found-203',
    type: 'found',
    name: 'Brown Leather Wallet',
    category: 'Wallets & Bags',
    description:
      'Picked up near the bench at North Shuttle Stop. Held securely at the Student Services office.',
    location: 'North Shuttle Stop',
    dateTime: '2026-12-07T09:15',
    imageUrl:
      'https://images.unsplash.com/photo-1559563458-527698bf5295?auto=format&fit=crop&w=800&q=80',
    reporterName: 'Priya Nair',
    reporterEmail: 'priya.nair@vit.ac.in',
    universityId: 'vit',
    universityName: 'VIT Vellore',
    status: 'open',
    createdAt: '2026-12-07T09:40:00Z',
    verificationHint: 'Initials D.O. stamped inside.',
  },
  {
    id: 'item-lost-104',
    type: 'lost',
    name: 'Seiko Minimalist Wristwatch',
    category: 'Accessories & Watches',
    description:
      'Stainless steel case with navy blue dial and brown leather strap. Left in locker room bench.',
    location: 'Central Sports Complex',
    dateTime: '2026-12-05T17:20',
    imageUrl:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    reporterName: 'Elena Rostova',
    reporterEmail: 'e.rostova@iitb.ac.in',
    universityId: 'iitb',
    universityName: 'IIT Bombay',
    status: 'recovered',
    createdAt: '2026-12-05T18:00:00Z',
    verificationHint: 'Engraved date 2024 on the case back.',
  },
  {
    id: 'item-found-204',
    type: 'found',
    name: 'Navy Dial Analog Watch',
    category: 'Accessories & Watches',
    description:
      'Found on bench #2 in the Central Sports Complex. Verified and returned to owner.',
    location: 'Central Sports Complex',
    dateTime: '2026-12-05T17:45',
    imageUrl:
      'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80',
    reporterName: 'Sports Desk',
    reporterEmail: 'athletics@iitb.ac.in',
    universityId: 'iitb',
    universityName: 'IIT Bombay',
    status: 'recovered',
    createdAt: '2026-12-05T18:10:00Z',
    verificationHint: 'Case back engraved 2024.',
  },
  {
    id: 'item-found-205',
    type: 'found',
    name: 'University Lab Access Keychain (3 Keys)',
    category: 'Keys & Access Cards',
    description:
      'Brass key ring with two silver keys and a blue RFID key fob found outside Engineering Block B.',
    location: 'Engineering Block B',
    dateTime: '2026-12-09T11:20',
    imageUrl:
      'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=800&q=80',
    reporterName: 'Facility Services',
    reporterEmail: 'facilities@iiit.ac.in',
    universityId: 'iiith',
    universityName: 'IIIT Hyderabad',
    status: 'open',
    createdAt: '2026-12-09T11:35:00Z',
    verificationHint: 'Key fob serial ends in 482.',
  },
  {
    id: 'item-lost-105',
    type: 'lost',
    name: 'Hardcover Linear Algebra Textbook & Notes',
    category: 'Books & Stationery',
    description:
      '5th edition textbook with blue sticky tabs and a black Moleskine notebook tucked inside.',
    location: 'Science Auditorium',
    dateTime: '2026-12-09T10:15',
    imageUrl:
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
    reporterName: 'Liam Chen',
    reporterEmail: 'liam.chen@bits-pilani.ac.in',
    universityId: 'bits',
    universityName: 'BITS Pilani',
    status: 'open',
    createdAt: '2026-12-09T12:00:00Z',
    verificationHint: 'Name written on inside cover in pencil.',
  },
];

export const DEMO_MATCHES: AIMatch[] = [
  {
    id: 'match-301',
    lostItemId: 'item-lost-101',
    foundItemId: 'item-found-201',
    confidence: 92,
    reasons: [
      'Exact category match: Electronics',
      'Same campus location: Main Library — 2nd Floor',
      'Reported within 30 minutes of each other',
      'Shared keywords: MacBook, 14", sleeve',
    ],
    verificationStatus: 'unverified',
    engineMode: 'demo_heuristic',
    createdAt: '2026-12-09T15:26:00Z',
  },
  {
    id: 'match-302',
    lostItemId: 'item-lost-102',
    foundItemId: 'item-found-202',
    confidence: 86,
    reasons: [
      'Exact category match: Electronics',
      'Same location: Student Union Cafeteria',
      'Reported within 55 minutes',
      'Shared keywords: black, headphones, case, cable',
    ],
    verificationStatus: 'pending_admin_review',
    engineMode: 'demo_heuristic',
    createdAt: '2026-12-08T19:46:00Z',
  },
  {
    id: 'match-303',
    lostItemId: 'item-lost-103',
    foundItemId: 'item-found-203',
    confidence: 81,
    reasons: [
      'Exact category match: Wallets & Bags',
      'Same location: North Shuttle Stop',
      'Reported within 25 minutes',
      'Shared keywords: leather, wallet, brown',
    ],
    verificationStatus: 'in_progress',
    engineMode: 'demo_heuristic',
    createdAt: '2026-12-07T09:42:00Z',
  },
  {
    id: 'match-304',
    lostItemId: 'item-lost-104',
    foundItemId: 'item-found-204',
    confidence: 94,
    reasons: [
      'Exact category match: Accessories & Watches',
      'Same location: Central Sports Complex',
      'Reported within 25 minutes',
      'Shared keywords: watch, navy dial',
    ],
    verificationStatus: 'verified',
    engineMode: 'demo_heuristic',
    createdAt: '2026-12-05T18:12:00Z',
  },
];

export const DEMO_VERIFICATION_SESSIONS: VerificationSession[] = [
  {
    id: 'ver-401',
    matchId: 'match-301',
    claimantName: 'Aarav Mehta',
    claimantEmail: 'aarav.mehta@northgate.edu',
    status: 'unverified',
    progress: 0,
    questions: [
      {
        id: 'q-1',
        prompt: 'What sticker or distinctive mark is on the bottom case or sleeve of the laptop?',
        answered: false,
      },
      {
        id: 'q-2',
        prompt: 'Describe the lock screen wallpaper or any accessory inside the sleeve pocket.',
        answered: false,
      },
      {
        id: 'q-3',
        prompt: 'Provide the last 4 characters of the device serial number (or purchase receipt note).',
        answered: false,
      },
    ],
    messages: [
      {
        id: 'msg-1',
        sender: 'assistant',
        content:
          'Hello Aarav. A potential match was found for your Silver MacBook Pro 14" at Main Library — 2nd Floor. Please answer the 3 ownership verification questions below. Note: Responses are reviewed before any collection is authorized.',
        timestamp: '2026-12-09T15:28:00Z',
      },
    ],
    updatedAt: '2026-12-09T15:28:00Z',
  },
  {
    id: 'ver-402',
    matchId: 'match-302',
    claimantName: 'Maya Lin',
    claimantEmail: 'maya.lin@northgate.edu',
    status: 'pending_admin_review',
    progress: 100,
    questions: [
      {
        id: 'q-201',
        prompt: 'What colour and type of cable was stored inside the headphone case?',
        answered: true,
        answer: 'A short braided black USB-C charging cable.',
      },
      {
        id: 'q-202',
        prompt: 'Describe any cosmetic mark or scuff on the headphones.',
        answered: true,
        answer: 'There is a small silver scratch near the left earcup hinge.',
      },
    ],
    messages: [
      {
        id: 'msg-201',
        sender: 'assistant',
        content:
          'Welcome Maya. Let us verify your ownership of the Sony WH-1000XM5 Wireless Headphones.',
        timestamp: '2026-12-08T19:50:00Z',
      },
      {
        id: 'msg-202',
        sender: 'claimant',
        content: 'A short braided black USB-C charging cable.',
        timestamp: '2026-12-08T19:52:00Z',
      },
      {
        id: 'msg-203',
        sender: 'claimant',
        content: 'There is a small silver scratch near the left earcup hinge.',
        timestamp: '2026-12-08T19:53:00Z',
      },
      {
        id: 'msg-204',
        sender: 'system',
        content:
          'All verification questions answered. This claim is now queued for staff/admin review—it is not yet verified.',
        timestamp: '2026-12-08T19:53:05Z',
      },
    ],
    updatedAt: '2026-12-08T19:53:05Z',
  },
  {
    id: 'ver-403',
    matchId: 'match-303',
    claimantName: 'Daniel Okafor',
    claimantEmail: 'd.okafor@northgate.edu',
    status: 'in_progress',
    progress: 50,
    questions: [
      {
        id: 'q-301',
        prompt: 'Are there any initials or markings inside the wallet?',
        answered: true,
        answer: 'Yes, embossed initials D.O. inside the billfold.',
      },
      {
        id: 'q-302',
        prompt: 'List at least two cards or passes inside the wallet (do not share full card numbers).',
        answered: false,
      },
    ],
    messages: [
      {
        id: 'msg-301',
        sender: 'assistant',
        content:
          'Hello Daniel. Please complete the remaining ownership question for the Cognac Leather Wallet.',
        timestamp: '2026-12-07T09:50:00Z',
      },
      {
        id: 'msg-302',
        sender: 'claimant',
        content: 'Yes, embossed initials D.O. inside the billfold.',
        timestamp: '2026-12-07T09:51:00Z',
      },
    ],
    updatedAt: '2026-12-07T09:51:00Z',
  },
];

export const DEMO_ACTIVITIES: PlatformActivity[] = [
  {
    id: 'act-1',
    action: 'match_detected',
    title: 'Potential match flagged (92%)',
    description: 'Silver MacBook Pro 14" matched with found report at Main Library — 2nd Floor.',
    timestamp: '2026-12-09T15:26:00Z',
  },
  {
    id: 'act-2',
    action: 'report_created',
    title: 'New found item logged',
    description: 'University Lab Access Keychain (3 Keys) logged at Engineering Block B.',
    timestamp: '2026-12-09T11:35:00Z',
  },
  {
    id: 'act-3',
    action: 'verification_submitted',
    title: 'Verification submitted for review',
    description: 'Maya Lin completed ownership questions for Sony WH-1000XM5 Headphones.',
    timestamp: '2026-12-08T19:53:05Z',
  },
  {
    id: 'act-4',
    action: 'item_recovered',
    title: 'Item successfully recovered',
    description: 'Seiko Minimalist Wristwatch returned to Elena Rostova at Central Sports Complex.',
    timestamp: '2026-12-05T19:15:00Z',
  },
];
