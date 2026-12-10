export interface CertifiedUniversity {
  id: string;
  name: string;
  shortName: string;
  city: string;
  accreditation: string;
  domains: string[];
}

export const INDIAN_UNIVERSITIES: CertifiedUniversity[] = [
  {
    id: 'iitb',
    name: 'Indian Institute of Technology Bombay',
    shortName: 'IIT Bombay',
    city: 'Mumbai, Maharashtra',
    accreditation: 'Institute of National Importance (MoE)',
    domains: ['iitb.ac.in'],
  },
  {
    id: 'iitd',
    name: 'Indian Institute of Technology Delhi',
    shortName: 'IIT Delhi',
    city: 'New Delhi',
    accreditation: 'Institute of National Importance (MoE)',
    domains: ['iitd.ac.in'],
  },
  {
    id: 'iitm',
    name: 'Indian Institute of Technology Madras',
    shortName: 'IIT Madras',
    city: 'Chennai, Tamil Nadu',
    accreditation: 'Institute of National Importance (MoE)',
    domains: ['iitm.ac.in', 'smail.iitm.ac.in'],
  },
  {
    id: 'iitkgp',
    name: 'Indian Institute of Technology Kharagpur',
    shortName: 'IIT Kharagpur',
    city: 'Kharagpur, West Bengal',
    accreditation: 'Institute of National Importance (MoE)',
    domains: ['iitkgp.ac.in', 'kgpian.iitkgp.ac.in'],
  },
  {
    id: 'iitk',
    name: 'Indian Institute of Technology Kanpur',
    shortName: 'IIT Kanpur',
    city: 'Kanpur, Uttar Pradesh',
    accreditation: 'Institute of National Importance (MoE)',
    domains: ['iitk.ac.in'],
  },
  {
    id: 'iith',
    name: 'Indian Institute of Technology Hyderabad',
    shortName: 'IIT Hyderabad',
    city: 'Sangareddy, Telangana',
    accreditation: 'Institute of National Importance (MoE)',
    domains: ['iith.ac.in'],
  },
  {
    id: 'iisc',
    name: 'Indian Institute of Science Bengaluru',
    shortName: 'IISc Bengaluru',
    city: 'Bengaluru, Karnataka',
    accreditation: 'Institute of Eminence (UGC)',
    domains: ['iisc.ac.in'],
  },
  {
    id: 'nitt',
    name: 'National Institute of Technology Tiruchirappalli',
    shortName: 'NIT Trichy',
    city: 'Tiruchirappalli, Tamil Nadu',
    accreditation: 'Institute of National Importance (NITSER)',
    domains: ['nitt.edu'],
  },
  {
    id: 'nitw',
    name: 'National Institute of Technology Warangal',
    shortName: 'NIT Warangal',
    city: 'Warangal, Telangana',
    accreditation: 'Institute of National Importance (NITSER)',
    domains: ['nitw.ac.in', 'student.nitw.ac.in'],
  },
  {
    id: 'nitk',
    name: 'National Institute of Technology Karnataka',
    shortName: 'NIT Surathkal',
    city: 'Mangaluru, Karnataka',
    accreditation: 'Institute of National Importance (NITSER)',
    domains: ['nitk.edu.in'],
  },
  {
    id: 'bits',
    name: 'Birla Institute of Technology and Science, Pilani',
    shortName: 'BITS Pilani',
    city: 'Pilani / Goa / Hyderabad',
    accreditation: 'Institute of Eminence (UGC)',
    domains: [
      'bits-pilani.ac.in',
      'pilani.bits-pilani.ac.in',
      'hyderabad.bits-pilani.ac.in',
      'goa.bits-pilani.ac.in',
    ],
  },
  {
    id: 'iiith',
    name: 'International Institute of Information Technology Hyderabad',
    shortName: 'IIIT Hyderabad',
    city: 'Hyderabad, Telangana',
    accreditation: 'UGC Deemed University (NAAC A+)',
    domains: ['iiit.ac.in', 'students.iiit.ac.in', 'research.iiit.ac.in'],
  },
  {
    id: 'du',
    name: 'University of Delhi',
    shortName: 'Delhi University',
    city: 'New Delhi',
    accreditation: 'Central University (UGC / NAAC A+)',
    domains: ['du.ac.in'],
  },
  {
    id: 'jnu',
    name: 'Jawaharlal Nehru University',
    shortName: 'JNU New Delhi',
    city: 'New Delhi',
    accreditation: 'Central University (UGC / NAAC A++)',
    domains: ['jnu.ac.in'],
  },
  {
    id: 'anna',
    name: 'Anna University',
    shortName: 'Anna University',
    city: 'Chennai, Tamil Nadu',
    accreditation: 'State Public University (UGC / NAAC A++)',
    domains: ['annauniv.edu', 'student.annauniv.edu'],
  },
  {
    id: 'vit',
    name: 'Vellore Institute of Technology',
    shortName: 'VIT Vellore',
    city: 'Vellore, Tamil Nadu',
    accreditation: 'Institute of Eminence / UGC Deemed',
    domains: ['vit.ac.in', 'vitstudent.ac.in'],
  },
  {
    id: 'srm',
    name: 'SRM Institute of Science and Technology',
    shortName: 'SRMIST Chennai',
    city: 'Kattankulathur, Tamil Nadu',
    accreditation: 'UGC Deemed University (NAAC A++)',
    domains: ['srmist.edu.in'],
  },
  {
    id: 'manipal',
    name: 'Manipal Academy of Higher Education',
    shortName: 'MAHE Manipal',
    city: 'Manipal, Karnataka',
    accreditation: 'Institute of Eminence (UGC)',
    domains: ['manipal.edu', 'learner.manipal.edu'],
  },
  {
    id: 'amrita',
    name: 'Amrita Vishwa Vidyapeetham',
    shortName: 'Amrita University',
    city: 'Coimbatore, Tamil Nadu',
    accreditation: 'UGC Deemed University (NAAC A++)',
    domains: ['amrita.edu', 'cb.students.amrita.edu'],
  },
  {
    id: 'jadavpur',
    name: 'Jadavpur University',
    shortName: 'Jadavpur University',
    city: 'Kolkata, West Bengal',
    accreditation: 'State Public University (UGC / NAAC A+)',
    domains: ['jadavpuruniversity.in'],
  },
];

export function getUniversityById(id?: string): CertifiedUniversity {
  return (
    INDIAN_UNIVERSITIES.find((u) => u.id === id) ?? INDIAN_UNIVERSITIES[0]
  );
}

export function isEmailAllowedForUniversity(
  email: string,
  universityId: string
): boolean {
  const uni = INDIAN_UNIVERSITIES.find((u) => u.id === universityId);
  if (!uni) return false;
  const domainPart = email.trim().toLowerCase().split('@')[1];
  if (!domainPart) return false;
  return uni.domains.some(
    (allowed) => domainPart === allowed || domainPart.endsWith(`.${allowed}`)
  );
}
